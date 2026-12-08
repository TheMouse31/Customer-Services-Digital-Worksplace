import type { AuthUser } from "@airbus-workplace/shared";
import type { AppConfig } from "../config.js";

export async function authenticateDemo(
  config: AppConfig,
  username: string,
  password: string,
): Promise<AuthUser | null> {
  if (username !== config.DEMO_USER || password !== config.DEMO_PASSWORD) {
    return null;
  }
  return {
    username: config.DEMO_USER,
    displayName: config.DEMO_DISPLAY_NAME,
    email: `${config.DEMO_USER}@demo.airbus.local`,
    groups: config.DEMO_GROUPS.split(",")
      .map((g) => g.trim())
      .filter(Boolean),
  };
}
