import cors from "cors";
import express from "express";
import pino from "pino";
import { z } from "zod";
import { requireDashboardSession } from "./middleware/require-dashboard-session.js";

const logger = pino({ redact: ["req.headers.authorization", "telegramToken", "token"] });
const app = express();
const port = Number(process.env.PORT ?? 4000);
const startedAt = Date.now();
let lastTelegramCheck: string | null = null;
let lastTelegramOkAt: string | null = null;
let telegramFailures = 0;

app.disable("x-powered-by");
app.use(cors({ origin: process.env.WEB_URL ?? "http://localhost:3000", credentials: true }));
app.use(express.json({ limit: "32kb" }));
app.use("/api/v1/telegram", requireDashboardSession);

app.get("/api/v1/system/health", (_req, res) => {
  res.json({
    api: { status: "online", uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000) },
    telegram: {
      tokenConfigured: Boolean(process.env.TELEGRAM_BOT_TOKEN),
      botProcess: "not_reported",
      automationEnabled: process.env.AI_AUTOMATION_ENABLED === "true",
      mode: process.env.TELEGRAM_MODE ?? "polling",
      lastCheckedAt: lastTelegramCheck,
      lastSuccessfulRequestAt: lastTelegramOkAt,
      recentFailures: telegramFailures,
    },
    dependencies: {
      postgres: process.env.DATABASE_URL ? "configured_not_probed" : "not_configured",
      ollama: process.env.OLLAMA_BASE_URL ? "configured_not_probed" : "not_configured",
      valkey: process.env.REDIS_URL ? "configured_not_probed" : "not_configured",
    },
  });
});

app.post("/api/v1/telegram/test-connection", async (_req, res) => {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  lastTelegramCheck = new Date().toISOString();
  if (!token) {
    return res.status(503).json({ error: { code: "TELEGRAM_TOKEN_MISSING", message: "Set TELEGRAM_BOT_TOKEN in the server environment, then retry." } });
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/getMe`, { signal: controller.signal });
    const payload: unknown = await response.json();
    const parsed = z.object({ ok: z.boolean(), result: z.object({ id: z.number(), is_bot: z.boolean(), first_name: z.string(), username: z.string().optional(), can_join_groups: z.boolean().optional(), can_read_all_group_messages: z.boolean().optional() }).optional(), description: z.string().optional() }).safeParse(payload);
    if (!response.ok || !parsed.success || !parsed.data.ok || !parsed.data.result) {
      telegramFailures += 1;
      logger.warn({ status: response.status }, "Telegram getMe verification failed");
      return res.status(502).json({ error: { code: "TELEGRAM_VERIFICATION_FAILED", message: parsed.success ? parsed.data.description ?? "Telegram rejected the request." : "Telegram returned an unexpected response." } });
    }
    lastTelegramOkAt = new Date().toISOString();
    logger.info({ botId: parsed.data.result.id }, "Telegram token verified");
    return res.json({ verified: true, bot: parsed.data.result, checkedAt: lastTelegramCheck, process: "not_verified_by_getMe" });
  } catch (error) {
    telegramFailures += 1;
    logger.error({ err: error }, "Telegram API request failed");
    return res.status(502).json({ error: { code: "TELEGRAM_UNAVAILABLE", message: "Could not reach the Telegram Bot API." } });
  } finally {
    clearTimeout(timer);
  }
});

app.use((_req, res) => res.status(404).json({ error: { code: "NOT_FOUND", message: "Route not found." } }));
app.listen(port, "0.0.0.0", () => logger.info({ port }, "BluConnet API listening"));
