import { describe, expect, it, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { loadConfig } from "./config.js";
import { createApp } from "./app.js";
import { CatalogService } from "./catalog/service.js";

describe("API demo mode", () => {
  const config = loadConfig({
    AUTH_MODE: "demo",
    CATALOG_MODE: "demo",
    SESSION_SECRET: "test-session-secret-32chars!!",
    CSRF_ENABLED: "true",
    CORS_ORIGIN: "http://localhost:5173",
    DEMO_USER: "demo",
    DEMO_PASSWORD: "demo",
  });
  const catalog = new CatalogService(config);
  const app = createApp({ config, catalog });

  beforeAll(() => {
    catalog.start();
  });

  afterAll(() => {
    catalog.stop();
  });

  it("reports health", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.authMode).toBe("demo");
  });

  it("rejects catalog without auth", async () => {
    const res = await request(app).get("/api/catalog");
    expect(res.status).toBe(401);
  });

  it("logs in and returns catalog", async () => {
    const agent = request.agent(app);
    const login = await agent
      .post("/api/auth/login")
      .send({ username: "demo", password: "demo" });
    expect(login.status).toBe(200);
    expect(login.body.authenticated).toBe(true);
    expect(login.body.csrfToken).toBeTruthy();

    const catalogRes = await agent.get("/api/catalog");
    expect(catalogRes.status).toBe(200);
    expect(catalogRes.body.source).toBe("demo");
    expect(catalogRes.body.apps.length).toBeGreaterThan(0);
  });

  it("rejects bad credentials", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ username: "demo", password: "nope" });
    expect(res.status).toBe(401);
  });
});
