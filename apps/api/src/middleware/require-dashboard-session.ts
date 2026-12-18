import type { NextFunction, Request, Response } from "express";

export async function requireDashboardSession(req: Request, res: Response, next: NextFunction) {
  const cookie = req.get("cookie");
  if (!cookie) {
    return res.status(401).json({ error: { code: "AUTH_REQUIRED", message: "Sign in to access this operation." } });
  }

  const webUrl = process.env.WEB_URL ?? "http://localhost:3000";
  try {
    const sessionUrl = new URL("/api/auth/get-session", webUrl);
    const response = await fetch(sessionUrl, {
      headers: { cookie },
      cache: "no-store",
      signal: AbortSignal.timeout(5_000),
    });
    if (!response.ok) {
      return res.status(503).json({ error: { code: "AUTH_UNAVAILABLE", message: "Could not verify the administrator session." } });
    }
    const session: unknown = await response.json();
    if (!session || typeof session !== "object" || !("user" in session) || !session.user) {
      return res.status(401).json({ error: { code: "AUTH_REQUIRED", message: "Sign in to access this operation." } });
    }
    return next();
  } catch {
    return res.status(503).json({ error: { code: "AUTH_UNAVAILABLE", message: "Could not verify the administrator session." } });
  }
}
