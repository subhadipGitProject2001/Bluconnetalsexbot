import type { NextFunction, Request, Response } from "express";

export async function requireDashboardSession(req: Request, res: Response, next: NextFunction) {
  const cookie = req.get("cookie");
  if (!cookie) {
    return res.status(401).json({ error: { code: "AUTH_REQUIRED", message: "Sign in to access this operation." } });
  }

  const webUrl = process.env.WEB_URL ?? "http://localhost:3000";
  try {
    const adminSessionUrl = new URL("/api/internal/admin-session", webUrl);
    const response = await fetch(adminSessionUrl, {
      headers: { cookie },
      cache: "no-store",
      signal: AbortSignal.timeout(5_000),
    });
    if (response.status === 401) {
      return res.status(401).json({ error: { code: "AUTH_REQUIRED", message: "Sign in to access this operation." } });
    }
    if (response.status === 403) {
      return res.status(403).json({ error: { code: "ADMIN_REQUIRED", message: "Administrator access is required." } });
    }
    if (response.status !== 204) {
      return res.status(503).json({ error: { code: "AUTH_UNAVAILABLE", message: "Could not verify the administrator session." } });
    }
    return next();
  } catch {
    return res.status(503).json({ error: { code: "AUTH_UNAVAILABLE", message: "Could not verify the administrator session." } });
  }
}
