import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export const AUTH_COOKIE = "hv_session";
const DEFAULT_SECRET = "dev-only-change-me-in-production";

function getSecret(): string {
  return process.env["AUTH_SECRET"] || DEFAULT_SECRET;
}

export type AuthPayload = {
  userId: number;
  email: string;
  name: string;
  role: "user" | "admin";
};

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

export function signSession(payload: AuthPayload): string {
  return jwt.sign(payload, getSecret(), { expiresIn: "30d" });
}

export function setSessionCookie(res: Response, token: string): void {
  res.cookie(AUTH_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    path: "/",
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(AUTH_COOKIE, { path: "/" });
}

export function readSession(req: Request): AuthPayload | null {
  const raw =
    (req.cookies as Record<string, string> | undefined)?.[AUTH_COOKIE];
  if (!raw) return null;
  try {
    const decoded = jwt.verify(raw, getSecret()) as AuthPayload;
    if (
      typeof decoded?.userId === "number" &&
      typeof decoded?.email === "string" &&
      (decoded.role === "user" || decoded.role === "admin")
    ) {
      return decoded;
    }
    return null;
  } catch {
    return null;
  }
}

export function attachUser(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const session = readSession(req);
  if (session) req.user = session;
  next();
}

export function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (!req.user) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  next();
}

export function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (!req.user) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  if (req.user.role !== "admin") {
    res.status(403).json({ error: "Admin access required" });
    return;
  }
  next();
}
