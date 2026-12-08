import { z } from "zod";

const EnvSchema = z.object({
  AUTH_MODE: z.enum(["demo", "ldap"]).default("demo"),
  CATALOG_MODE: z.enum(["demo", "github"]).default("demo"),
  API_PORT: z.coerce.number().default(4000),
  API_HOST: z.string().default("0.0.0.0"),
  CORS_ORIGIN: z.string().default("http://localhost:5173"),
  SESSION_SECRET: z
    .string()
    .min(16)
    .default("dev-only-session-secret-change-me"),
  COOKIE_SECURE: z
    .string()
    .transform((v) => v === "true")
    .default("false"),
  COOKIE_SAME_SITE: z.enum(["lax", "strict", "none"]).default("lax"),
  CSRF_ENABLED: z
    .string()
    .transform((v) => v !== "false")
    .default("true"),
  LOGIN_RATE_LIMIT_WINDOW_MS: z.coerce.number().default(900_000),
  LOGIN_RATE_LIMIT_MAX: z.coerce.number().default(10),
  LDAP_URL: z.string().optional(),
  LDAP_BASE_DN: z.string().optional(),
  LDAP_BIND_DN: z.string().optional(),
  LDAP_BIND_PASSWORD: z.string().optional(),
  LDAP_USER_SEARCH_BASE: z.string().optional(),
  LDAP_USER_SEARCH_FILTER: z.string().default("(uid={{username}})"),
  LDAP_GROUP_SEARCH_BASE: z.string().optional(),
  LDAP_GROUP_SEARCH_FILTER: z.string().default("(member={{dn}})"),
  LDAP_TLS_REJECT_UNAUTHORIZED: z
    .string()
    .transform((v) => v !== "false")
    .default("true"),
  GITHUB_ORG: z.string().optional(),
  GITHUB_TOPIC: z.string().default("airbus-workplace"),
  GITHUB_TOKEN: z.string().optional(),
  GITHUB_APP_ID: z.string().optional(),
  GITHUB_APP_INSTALLATION_ID: z.string().optional(),
  GITHUB_APP_PRIVATE_KEY: z.string().optional(),
  GITHUB_WEBHOOK_SECRET: z.string().optional(),
  CATALOG_SYNC_INTERVAL_MS: z.coerce.number().default(900_000),
  CATALOG_CACHE_TTL_MS: z.coerce.number().default(300_000),
  DEMO_USER: z.string().default("demo"),
  DEMO_PASSWORD: z.string().default("demo"),
  DEMO_DISPLAY_NAME: z.string().default("Demo User"),
  DEMO_GROUPS: z.string().default("workplace-users,sim-viewers"),
});

export type AppConfig = z.infer<typeof EnvSchema>;

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  return EnvSchema.parse(env);
}
