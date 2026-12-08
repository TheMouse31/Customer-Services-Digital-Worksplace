import { createHmac } from "node:crypto";
import { describe, expect, it, beforeAll, afterAll, vi } from "vitest";
import request from "supertest";
import { loadConfig } from "../config.js";
import { createApp } from "../app.js";
import { CatalogService } from "./service.js";

describe("GitHub webhook signature", () => {
  const secret = "whsec-test";
  const config = loadConfig({
    AUTH_MODE: "demo",
    CATALOG_MODE: "demo",
    SESSION_SECRET: "test-session-secret-32chars!!",
    GITHUB_WEBHOOK_SECRET: secret,
  });
  const catalog = new CatalogService(config);
  const app = createApp({ config, catalog });

  beforeAll(() => catalog.start());
  afterAll(() => catalog.stop());

  it("rejects invalid signature", async () => {
    const res = await request(app)
      .post("/api/webhooks/github")
      .set("x-github-event", "ping")
      .set("x-hub-signature-256", "sha256=deadbeef")
      .send({ zen: "test" });
    expect(res.status).toBe(401);
  });

  it("accepts valid ping", async () => {
    const body = JSON.stringify({ zen: "test" });
    const sig =
      "sha256=" + createHmac("sha256", secret).update(body).digest("hex");
    const res = await request(app)
      .post("/api/webhooks/github")
      .set("Content-Type", "application/json")
      .set("x-github-event", "ping")
      .set("x-hub-signature-256", sig)
      .send(body);
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
  });

  it("removes archived repository from cache", async () => {
    const spy = vi.spyOn(catalog, "removeRepo");
    const payload = {
      action: "archived",
      repository: { full_name: "airbus-demo/fleet-pulse" },
    };
    const body = JSON.stringify(payload);
    const sig =
      "sha256=" + createHmac("sha256", secret).update(body).digest("hex");
    const res = await request(app)
      .post("/api/webhooks/github")
      .set("Content-Type", "application/json")
      .set("x-github-event", "repository")
      .set("x-hub-signature-256", sig)
      .send(body);
    expect(res.status).toBe(200);
    expect(spy).toHaveBeenCalledWith("airbus-demo/fleet-pulse");
    spy.mockRestore();
  });
});
