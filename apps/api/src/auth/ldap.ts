import { Client } from "ldapts";
import type { AuthUser } from "@airbus-workplace/shared";
import type { AppConfig } from "../config.js";

function requireLdapConfig(config: AppConfig): void {
  const required = [
    "LDAP_URL",
    "LDAP_BASE_DN",
    "LDAP_BIND_DN",
    "LDAP_BIND_PASSWORD",
    "LDAP_USER_SEARCH_BASE",
    "LDAP_GROUP_SEARCH_BASE",
  ] as const;
  for (const key of required) {
    if (!config[key]) {
      throw new Error(`Missing LDAP configuration: ${key}`);
    }
  }
}

function buildFilter(template: string, vars: Record<string, string>): string {
  return Object.entries(vars).reduce(
    (acc, [key, value]) =>
      acc.replaceAll(`{{${key}}}`, value.replace(/[\\*()]/g, "\\$&")),
    template,
  );
}

export async function authenticateLdap(
  config: AppConfig,
  username: string,
  password: string,
): Promise<AuthUser | null> {
  requireLdapConfig(config);

  const client = new Client({
    url: config.LDAP_URL!,
    tlsOptions: {
      rejectUnauthorized: config.LDAP_TLS_REJECT_UNAUTHORIZED,
    },
  });

  try {
    await client.bind(config.LDAP_BIND_DN!, config.LDAP_BIND_PASSWORD!);

    const userFilter = buildFilter(config.LDAP_USER_SEARCH_FILTER, {
      username,
    });
    const { searchEntries } = await client.search(
      config.LDAP_USER_SEARCH_BASE!,
      {
        scope: "sub",
        filter: userFilter,
        attributes: ["dn", "cn", "mail", "uid", "displayName"],
        sizeLimit: 1,
      },
    );

    const entry = searchEntries[0];
    if (!entry?.dn) return null;

    const userDn = String(entry.dn);
    try {
      await client.bind(userDn, password);
    } catch {
      return null;
    }

    // Re-bind as service account to read groups
    await client.bind(config.LDAP_BIND_DN!, config.LDAP_BIND_PASSWORD!);
    const groupFilter = buildFilter(config.LDAP_GROUP_SEARCH_FILTER, {
      dn: userDn,
      username,
    });
    const groupsResult = await client.search(config.LDAP_GROUP_SEARCH_BASE!, {
      scope: "sub",
      filter: groupFilter,
      attributes: ["cn"],
    });

    const groups = groupsResult.searchEntries
      .map((g) => {
        const cn = g.cn;
        if (Array.isArray(cn)) return String(cn[0] ?? "");
        return String(cn ?? "");
      })
      .filter(Boolean);

    const displayName =
      String(entry.displayName ?? entry.cn ?? username) || username;
    const emailRaw = entry.mail;
    const email = emailRaw
      ? String(Array.isArray(emailRaw) ? emailRaw[0] : emailRaw)
      : undefined;

    return {
      username,
      displayName,
      email,
      groups,
    };
  } finally {
    await client.unbind().catch(() => undefined);
  }
}
