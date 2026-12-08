import { createHmac, timingSafeEqual } from "node:crypto";
import type { Request, Response } from "express";
import type { AppConfig } from "../config.js";
import type { CatalogService } from "./service.js";

function verifySignature(
  rawBody: Buffer,
  signatureHeader: string | undefined,
  secret: string,
): boolean {
  if (!signatureHeader?.startsWith("sha256=")) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  const received = signatureHeader.slice("sha256=".length);
  try {
    return timingSafeEqual(
      Buffer.from(expected, "utf8"),
      Buffer.from(received, "utf8"),
    );
  } catch {
    return false;
  }
}

function touchedWorkplaceFiles(commits: unknown): boolean {
  if (!Array.isArray(commits)) return false;
  const interesting = new Set(["workplace.yaml", "README.md", "readme.md"]);
  for (const commit of commits) {
    if (!commit || typeof commit !== "object") continue;
    const c = commit as {
      added?: string[];
      modified?: string[];
      removed?: string[];
    };
    for (const list of [c.added, c.modified, c.removed]) {
      if (!list) continue;
      for (const path of list) {
        const base = path.split("/").pop() ?? path;
        if (interesting.has(base) || path === "workplace.yaml") return true;
      }
    }
  }
  return false;
}

export function createWebhookHandler(
  config: AppConfig,
  catalog: CatalogService,
) {
  return async (req: Request, res: Response): Promise<void> => {
    const secret = config.GITHUB_WEBHOOK_SECRET;
    if (!secret) {
      res.status(503).json({ error: "Webhook secret not configured" });
      return;
    }

    const rawBody = (req as Request & { rawBody?: Buffer }).rawBody;
    if (!rawBody) {
      res.status(400).json({ error: "Missing raw body" });
      return;
    }

    const signature = req.header("x-hub-signature-256") ?? undefined;
    if (!verifySignature(rawBody, signature, secret)) {
      res.status(401).json({ error: "Invalid signature" });
      return;
    }

    const event = req.header("x-github-event") ?? "";
    const body = req.body as Record<string, unknown>;

    try {
      if (event === "ping") {
        res.status(200).json({ ok: true, message: "pong" });
        return;
      }

      if (event === "repository") {
        const action = String(body.action ?? "");
        const repo = body.repository as { full_name?: string } | undefined;
        const fullName = repo?.full_name;
        if (!fullName) {
          res.status(200).json({ ok: true, ignored: true });
          return;
        }
        if (
          action === "deleted" ||
          action === "archived" ||
          action === "privatized"
        ) {
          catalog.removeRepo(fullName);
        } else if (
          action === "created" ||
          action === "publicized" ||
          action === "unarchived" ||
          action === "edited"
        ) {
          await catalog.upsertFromRepo(fullName);
        }
        res.status(200).json({ ok: true });
        return;
      }

      if (event === "push") {
        const repo = body.repository as {
          full_name?: string;
          default_branch?: string;
        };
        const ref = String(body.ref ?? "");
        const defaultBranch = repo?.default_branch;
        const fullName = repo?.full_name;
        if (
          fullName &&
          defaultBranch &&
          ref === `refs/heads/${defaultBranch}` &&
          touchedWorkplaceFiles(body.commits)
        ) {
          await catalog.upsertFromRepo(fullName);
        }
        res.status(200).json({ ok: true });
        return;
      }

      // Topics edited arrives as repository event with action=edited in modern
      // GitHub, but also handle dedicated topic payloads defensively.
      if (event === "repository_vulnerability_alert") {
        res.status(200).json({ ok: true, ignored: true });
        return;
      }

      catalog.invalidateAll();
      void catalog.refresh("webhook-fallback");
      res.status(200).json({ ok: true, refreshed: true });
    } catch (err) {
      console.error("[webhook]", err);
      res.status(500).json({ error: "Webhook processing failed" });
    }
  };
}
