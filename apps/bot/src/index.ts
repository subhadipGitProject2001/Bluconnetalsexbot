import { Bot, Context } from "grammy";
import pino from "pino";

const logger = pino({ redact: ["token"] });
const token = process.env.TELEGRAM_BOT_TOKEN;
const botUsername = process.env.TELEGRAM_BOT_USERNAME ?? "BluConnetAlexBot";
const adminIds = new Set((process.env.TELEGRAM_ADMIN_IDS ?? "").split(",").map((id) => id.trim()).filter(Boolean));
const internalChatIds = new Set((process.env.TELEGRAM_INTERNAL_CHAT_IDS ?? "").split(",").map((id) => id.trim()).filter(Boolean));
const automationEnabled = process.env.AI_AUTOMATION_ENABLED === "true";

if (!token) throw new Error("TELEGRAM_BOT_TOKEN is required to start the bot process.");
const bot = new Bot(token);
const isAdmin = (ctx: Context) => Boolean(ctx.from && adminIds.has(String(ctx.from.id)));
const isInternalChat = (ctx: Context) => Boolean(ctx.chat && internalChatIds.has(String(ctx.chat.id)));
const employeeOnly = async (ctx: Context, action: () => Promise<unknown>) => {
  if (!isAdmin(ctx)) {
    await ctx.reply("This command is restricted to verified BluConnet employees.");
    return;
  }
  await action();
};

bot.command("start", async (ctx) => ctx.reply(`Hello. I’m Alex, BluConnet Media’s virtual Advertiser Relations Assistant. I can help route partnership inquiries to our team. Use /help to see available commands.`));
bot.command("about", async (ctx) => ctx.reply("BluConnet Media works in affiliate and performance marketing. I can share configured information or help route an advertiser partnership inquiry to our team."));
bot.command("traffic", async (ctx) => ctx.reply("Our configured traffic sources are Email, Display, Social, Native, and Push. Campaign suitability requires review by a BluConnet employee."));
bot.command("geo", async (ctx) => ctx.reply("BluConnet focuses on Tier 1 and Tier 2 markets. Please share the specific GEOs for a partnership review."));
bot.command("verticals", async (ctx) => ctx.reply("Areas of interest include Insurance, Finance, Home Improvement, Solar, Sweepstakes, E-commerce, Utilities, Software, and selected iGaming campaigns. Availability is subject to review."));
bot.command("partnership", async (ctx) => ctx.reply("Please share your company, campaign vertical, target GEOs, conversion model, traffic permissions, and offer details. A BluConnet team member will review your inquiry."));
bot.command("support", async (ctx) => ctx.reply("Understood. Please mention the BluConnet team or contact your account manager for human assistance. Automated handling is disabled unless explicitly enabled by an administrator."));
bot.command("help", async (ctx) => ctx.reply("Available: /start, /about, /traffic, /geo, /verticals, /partnership, /support, /help, /myid. Internal employee commands: /takeover, /release, /status, /report."));
bot.command("myid", async (ctx) => ctx.reply(`Your Telegram numeric user ID is ${ctx.from?.id ?? "unavailable"}.`));
bot.command("takeover", async (ctx) => employeeOnly(ctx, async () => ctx.reply("Employee identity verified. Conversation control actions are not enabled in this Phase 1 build; no ownership was changed.")));
bot.command("release", async (ctx) => employeeOnly(ctx, async () => ctx.reply("Employee identity verified. Conversation release actions are not enabled in this Phase 1 build; no ownership was changed.")));
bot.command("status", async (ctx) => employeeOnly(ctx, async () => ctx.reply(`Bot process is active. AI automation is ${automationEnabled ? "enabled by administrator configuration" : "disabled"}.`)));
bot.command("report", async (ctx) => employeeOnly(ctx, async () => {
  if (!isInternalChat(ctx)) {
    await ctx.reply("Confidential reports can only be requested from an authorized internal chat.");
    return;
  }
  await ctx.reply("No report generator is configured in Phase 1; no report was created or sent.");
}));

bot.catch((error) => logger.error({ err: error.error, updateId: error.ctx.update.update_id }, "Telegram update handler failed"));

async function main() {
  const me = await bot.api.getMe();
  await bot.api.setMyCommands([
    { command: "start", description: "Introduction and partnership help" },
    { command: "about", description: "About BluConnet Media" },
    { command: "traffic", description: "Configured traffic sources" },
    { command: "geo", description: "Target market information" },
    { command: "verticals", description: "Preferred campaign verticals" },
    { command: "partnership", description: "Share a partnership inquiry" },
    { command: "support", description: "Request human assistance" },
    { command: "help", description: "Show available commands" },
    { command: "myid", description: "Show your Telegram numeric ID" },
  ]);
  logger.info({ botId: me.id, username: me.username, mode: process.env.TELEGRAM_MODE ?? "polling" }, "Telegram bot authenticated; starting long polling");
  await bot.start({ onStart: (info) => logger.info({ username: info.username }, "Long polling process is running") });
}

process.once("SIGINT", () => bot.stop());
process.once("SIGTERM", () => bot.stop());
void main().catch((error) => {
  logger.error({ err: error }, "Bot startup failed");
  process.exitCode = 1;
});
