import express, { type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import type { AppConfig } from "./config.js";
import { CatalogService } from "./catalog/service.js";
import { createWebhookHandler } from "./catalog/webhook.js";
import { createAuthRouter } from "./routes/auth.js";
import { createCatalogRouter } from "./routes/catalog.js";
import { readSession } from "./auth/index.js";

export interface AppServices {
  config: AppConfig;
  catalog: CatalogService;
}

function csrfGuard(config: AppConfig) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!config.CSRF_ENABLED) {
      next();
      return;
    }
    if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") {
      next();
      return;
    }
    // Webhook uses HMAC signature instead of CSRF
    if (req.path.startsWith("/api/webhooks/")) {
      next();
      return;
    }
    // Login establishes the session; no CSRF yet
    if (req.path === "/api/auth/login") {
      next();
      return;
    }

    const session = readSession(req, config);
    const token = req.header("x-csrf-token");
    if (!session || !token || token !== session.csrfToken) {
      res.status(403).json({ error: "Invalid CSRF token" });
      return;
    }
    next();
  };
}

export function createApp(services: AppServices) {
  const { config, catalog } = services;
  const app = express();

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: "cross-origin" },
    }),
  );

  app.use(
    cors({
      origin: config.CORS_ORIGIN,
      credentials: true,
    }),
  );

  app.use(
    express.json({
      verify: (req, _res, buf) => {
        (req as Request & { rawBody?: Buffer }).rawBody = buf;
      },
    }),
  );
  app.use(cookieParser());
  app.use(csrfGuard(config));

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      authMode: config.AUTH_MODE,
      catalogMode: config.CATALOG_MODE,
    });
  });

  app.use("/api/auth", createAuthRouter(config));
  app.use("/api/catalog", createCatalogRouter(config, catalog));
  app.post("/api/webhooks/github", createWebhookHandler(config, catalog));

  app.use(
    (
      err: Error,
      _req: Request,
      res: Response,
      _next: NextFunction,
    ): void => {
      console.error("[api]", err);
      res.status(500).json({ error: "Internal server error" });
    },
  );

  return app;
}
