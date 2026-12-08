import { Router } from "express";
import rateLimit from "express-rate-limit";
import { LoginRequestSchema } from "@airbus-workplace/shared";
import type { AppConfig } from "../config.js";
import {
  authenticate,
  clearSessionCookie,
  createCsrfToken,
  readSession,
  setSessionCookie,
} from "../auth/index.js";

export function createAuthRouter(config: AppConfig): Router {
  const router = Router();

  const loginLimiter = rateLimit({
    windowMs: config.LOGIN_RATE_LIMIT_WINDOW_MS,
    max: config.LOGIN_RATE_LIMIT_MAX,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many login attempts" },
  });

  router.get("/session", (req, res) => {
    const session = readSession(req, config);
    if (!session) {
      res.json({ authenticated: false });
      return;
    }
    res.json({
      authenticated: true,
      user: session.user,
      csrfToken: session.csrfToken,
    });
  });

  router.post("/login", loginLimiter, async (req, res) => {
    const parsed = LoginRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid credentials payload" });
      return;
    }

    try {
      const user = await authenticate(
        config,
        parsed.data.username,
        parsed.data.password,
      );
      if (!user) {
        res.status(401).json({ error: "Invalid username or password" });
        return;
      }

      const csrfToken = createCsrfToken();
      setSessionCookie(res, config, {
        user,
        csrfToken,
        issuedAt: Date.now(),
      });
      res.json({ authenticated: true, user, csrfToken });
    } catch (err) {
      console.error("[auth] login failed", err);
      res.status(500).json({ error: "Authentication service unavailable" });
    }
  });

  router.post("/logout", (req, res) => {
    if (config.CSRF_ENABLED) {
      const session = readSession(req, config);
      const token = req.header("x-csrf-token");
      if (!session || !token || token !== session.csrfToken) {
        res.status(403).json({ error: "Invalid CSRF token" });
        return;
      }
    }
    clearSessionCookie(res, config);
    res.json({ authenticated: false });
  });

  return router;
}
