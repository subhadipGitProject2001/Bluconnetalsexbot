# BluConnet Alex AI development checklist

This checklist reflects the current implementation. “Implemented” means code exists; external services still require local configuration and a live verification.

## Phase 1 — foundation and Telegram

- [x] Next.js operations dashboard and application metadata
- [x] Express API with structured logs, health endpoint, bounded Telegram getMe request
- [x] Separate grammY long-polling bot process and public command handlers
- [x] Employee-only command checks by numeric Telegram IDs (environment allowlist)
- [x] Internal-chat restriction for confidential report requests
- [x] PostgreSQL Prisma foundation for employees, pending Telegram groups, updates, heartbeats, settings, and audit records
- [x] Local PostgreSQL and Valkey Compose services with private ports and health checks
- [x] Production AI automation defaults to off; Telegram token test does not report polling as running
- [x] Better Auth email/password sign-in, persistent sessions, and server-checked dashboard protection
- [x] Public sign-up blocked; one-time administrator bootstrap utility; Telegram API requires a verified dashboard session
- [ ] Apply the auth SQL migration on the self-hosted PostgreSQL instance; implement employee RBAC and private test-chat authorization
- [ ] Durable update persistence before acknowledgement; idempotent update handling
- [ ] API and bot container images, full Compose stack, reverse proxy, backup and retention policies
- [ ] Live Telegram token verification and approved test-chat end-to-end test

## Later phases

- [ ] Phase 2: authorized group monitoring, persistent conversations, human takeover and delayed-response engine
- [ ] Phase 3: local Ollama, editable/versioned knowledge, approval gates and AI policy validation
- [ ] Phase 4: advertiser CRM, permission-conscious outreach drafts and offer intelligence
- [ ] Phase 5: protected document processing, real-data reports, schedules and real-time dashboard
- [ ] Phase 6: full security/race tests, deployment hardening and operations documentation

No production Telegram polling is started by the web preview. Start the bot only in a controlled local environment with an approved test chat and a securely supplied bot token.
