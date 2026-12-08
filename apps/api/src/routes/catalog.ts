import { Router } from "express";
import type { AppConfig } from "../config.js";
import { requireAuth } from "../auth/index.js";
import type { CatalogService } from "../catalog/service.js";

export function createCatalogRouter(
  config: AppConfig,
  catalog: CatalogService,
): Router {
  const router = Router();

  router.get("/", async (req, res) => {
    const session = requireAuth(req, res, config);
    if (!session) return;

    try {
      const data = await catalog.getCatalog();
      res.json(data);
    } catch (err) {
      console.error("[catalog]", err);
      res.status(500).json({ error: "Failed to load catalog" });
    }
  });

  router.post("/refresh", async (req, res) => {
    const session = requireAuth(req, res, config);
    if (!session) return;

    if (config.CSRF_ENABLED) {
      const token = req.header("x-csrf-token");
      if (!token || token !== session.csrfToken) {
        res.status(403).json({ error: "Invalid CSRF token" });
        return;
      }
    }

    try {
      await catalog.refresh("manual");
      const data = await catalog.getCatalog();
      res.json(data);
    } catch (err) {
      console.error("[catalog] refresh", err);
      res.status(500).json({ error: "Failed to refresh catalog" });
    }
  });

  return router;
}
