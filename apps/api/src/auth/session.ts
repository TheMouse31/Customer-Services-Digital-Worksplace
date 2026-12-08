import type { Request, Response } from "express";
import signature from "cookie-signature";
import type { AuthUser } from "@airbus-workplace/shared";
import type { AppConfig } from "../config.js";

const COOKIE_NAME = "awp_session";

export interface SessionPayload {
  user: AuthUser;
  csrfToken: string;
  issuedAt: number;
}

function encode(payload: SessionPayload, secret: string): string {
  const raw = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  return `s:${signature.sign(raw, secret)}`;
}

function decode(cookieValue: string, secret: string): SessionPayload | null {
  if (!cookieValue.startsWith("s:")) return null;
  const unsigned = signature.unsign(cookieValue.slice(2), secret);
  if (unsigned === false) return null;
  try {
    return JSON.parse(Buffer.from(unsigned, "base64url").toString("utf8")) as SessionPayload;
  } catch {
    return null;
  }
}

export function createCsrfToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Buffer.from(bytes).toString("base64url");
}

export function setSessionCookie(
  res: Response,
  config: AppConfig,
  payload: SessionPayload,
): void {
  res.cookie(COOKIE_NAME, encode(payload, config.SESSION_SECRET), {
    httpOnly: true,
    secure: config.COOKIE_SECURE,
    sameSite: config.COOKIE_SAME_SITE,
    path: "/",
    maxAge: 8 * 60 * 60 * 1000,
  });
}

export function clearSessionCookie(res: Response, config: AppConfig): void {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: config.COOKIE_SECURE,
    sameSite: config.COOKIE_SAME_SITE,
    path: "/",
  });
}

export function readSession(
  req: Request,
  config: AppConfig,
): SessionPayload | null {
  const value = req.cookies?.[COOKIE_NAME];
  if (!value || typeof value !== "string") return null;
  return decode(value, config.SESSION_SECRET);
}

export function requireAuth(
  req: Request,
  res: Response,
  config: AppConfig,
): SessionPayload | null {
  const session = readSession(req, config);
  if (!session) {
    res.status(401).json({ error: "Unauthorized" });
    return null;
  }
  return session;
}
