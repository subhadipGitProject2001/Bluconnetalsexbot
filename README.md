# BluConnet Alex AI

BluConnet Alex AI is a human-first advertiser-relations operations platform. Its Telegram token check, bot polling process, and AI automation state are reported independently. Production automation defaults off.

## Phase 1 local setup

1. Copy `.env.example` to `.env.development.local` and set `TELEGRAM_BOT_TOKEN` only in that server-side file. Never paste the token into the dashboard, source code, or logs.
2. Set `TELEGRAM_ADMIN_IDS` to comma-separated verified employee Telegram numeric IDs. Set `TELEGRAM_INTERNAL_CHAT_IDS` to approved internal Telegram chat IDs. Do not rely on usernames for identity.
3. Install dependencies with `npm install`.
4. Start local PostgreSQL and Valkey with `docker compose up -d postgres valkey`.
5. Set `BETTER_AUTH_SECRET` to a random value of at least 32 characters in `.env.development.local`.
6. Apply the administrator authentication schema with `npm run db:migrate:auth`.
7. Bootstrap the first administrator once: set `BOOTSTRAP_ADMIN_EMAIL`, `BOOTSTRAP_ADMIN_PASSWORD` (12+ characters), and optionally `BOOTSTRAP_ADMIN_NAME` in the process environment, then run `npm run admin:create`. The script refuses to run if an auth user already exists. Public signup is disabled.
8. Start the web dashboard and Express API with `npm run dev`, then sign in with the provisioned account.
9. Use **Test Telegram** to make a real, bounded `getMe` request. This verifies the token only; it does not start the polling process.
10. In an approved test environment, run `npm run dev:bot` to start the independent long-polling bot. Verify polling from its process logs and `/status`.

Do not run two polling instances against one bot token. The bot refuses to start without `TELEGRAM_BOT_TOKEN`. Public informational commands are available, employee-only commands require configured numeric IDs, and `/report` additionally requires an authorized internal chat. `/takeover` and `/release` explicitly report that persistent ownership is not implemented yet.

## Included in this phase

- `apps/web`: Next.js dashboard and API rewrite.
- `apps/api`: Express v1 health and Telegram verification endpoints.
- `apps/bot`: independent grammY long-polling process and real command handlers.
- `packages/database/prisma/schema.prisma`: PostgreSQL core identity, group authorization, update, health, settings, and audit models.
- `docker-compose.yml`: local-only PostgreSQL and Valkey services; neither publishes a host port.
- `DEVELOPMENT_CHECKLIST.md`: implementation status and remaining acceptance work.

## Important scope and safety

The dashboard contains no sample/live-masquerading metrics. Conversation counts remain unavailable until database-backed conversation services exist. The dashboard uses Better Auth sessions and checks them server-side; Telegram API operations also verify the session through the web auth endpoint. Employee role-based access control and enrollment are not implemented yet, so only provision trusted administrator accounts. The Prisma schema is an initial Phase 1 foundation, not the full future data model. The authentication migration is included but must be applied to the self-hosted PostgreSQL instance. Ollama, groups, employee enrollment, polling supervision, and automation controls are not represented as operational until implemented. Use local/company-managed infrastructure for PostgreSQL, Valkey, Ollama, and the bot worker.
