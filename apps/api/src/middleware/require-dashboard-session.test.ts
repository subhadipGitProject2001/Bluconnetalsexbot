import express from "express";
import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { requireDashboardSession } from "./require-dashboard-session.js";

function createApp() {
  const app = express();
  app.get("/protected", requireDashboardSession, (_req, res) => res.json({ ok: true }));
  return app;
}

afterEach(() => vi.unstubAllGlobals());

describe("requireDashboardSession", () => {
  it("rejects requests without a cookie", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const response = await request(createApp()).get("/protected");

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe("AUTH_REQUIRED");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("allows an administrator verified by the web authorization endpoint", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await request(createApp()).get("/protected").set("Cookie", "better-auth.session_token=opaque");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe("http://localhost:3000/api/internal/admin-session");
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({ headers: { cookie: "better-auth.session_token=opaque" }, cache: "no-store" });
  });

  it("rejects a valid session without administrator access", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 403 })));

    const response = await request(createApp()).get("/protected").set("Cookie", "better-auth.session_token=ordinary-user");

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("ADMIN_REQUIRED");
  });

  it("rejects an expired or invalid session", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 401 })));

    const response = await request(createApp()).get("/protected").set("Cookie", "better-auth.session_token=invalid");

    expect(response.status).toBe(401);
  });

  it("fails closed when the auth service cannot be reached", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("unavailable")));

    const response = await request(createApp()).get("/protected").set("Cookie", "better-auth.session_token=opaque");

    expect(response.status).toBe(503);
    expect(response.body.error.code).toBe("AUTH_UNAVAILABLE");
  });
});
