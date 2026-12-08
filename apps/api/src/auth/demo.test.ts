import { describe, expect, it } from "vitest";
import { loadConfig } from "../config.js";
import { authenticateDemo } from "./demo.js";

describe("authenticateDemo", () => {
  const config = loadConfig({
    AUTH_MODE: "demo",
    DEMO_USER: "demo",
    DEMO_PASSWORD: "demo",
    DEMO_DISPLAY_NAME: "Demo User",
    DEMO_GROUPS: "workplace-users,sim-viewers",
  });

  it("accepts valid demo credentials", async () => {
    const user = await authenticateDemo(config, "demo", "demo");
    expect(user?.username).toBe("demo");
    expect(user?.groups).toContain("workplace-users");
  });

  it("rejects invalid password", async () => {
    const user = await authenticateDemo(config, "demo", "wrong");
    expect(user).toBeNull();
  });
});
