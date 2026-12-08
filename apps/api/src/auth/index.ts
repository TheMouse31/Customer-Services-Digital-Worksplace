import type { AuthUser } from "@airbus-workplace/shared";
import type { AppConfig } from "../config.js";
import { authenticateDemo } from "./demo.js";
import { authenticateLdap } from "./ldap.js";

export async function authenticate(
  config: AppConfig,
  username: string,
  password: string,
): Promise<AuthUser | null> {
  if (config.AUTH_MODE === "demo") {
    return authenticateDemo(config, username, password);
  }
  return authenticateLdap(config, username, password);
}

export * from "./session.js";
export * from "./demo.js";
export * from "./ldap.js";
