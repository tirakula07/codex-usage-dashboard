# Codex Usage Dashboard

A private, local-first usage dashboard for OpenAI Codex local sessions.

It scans Codex-like local JSON, JSONL, and JSON-line log files, extracts metadata, stores aggregates in SQLite, and renders a dark technical dashboard with cards, charts, tables, diagnostics, project/model/tool breakdowns, and local cost estimates.

This repo is designed so cloned users do not receive the original developer's local Codex data. Real SQLite databases, backups, `.env` files, logs, and Codex folders are gitignored and blocked by a Git preflight check.

## What You Get

- Local scanner for Codex session/history/log files.
- Metadata-only parsing by default.
- SQLite storage with Drizzle schema.
- Dashboard charts for sessions, messages, tokens, cost estimates, models, tools, projects, heatmap, diagnostics, and recent sessions.
- Fixture import for a safe demo with fake data.
- Local password auth and generic OIDC mode for self-hosted local production.
- Docker Compose for self-hosted local use.
- GitHub Actions CI that verifies privacy preflight, tests, typecheck, lint, and build.

## Privacy Model

- Local-first only.
- SQLite only.
- No paid external APIs.
- No OpenAI API calls during Phases 1-4.
- No remote analytics, hosted database, image generation, cloud logging, or hosted deployment automation.
- Raw prompt and assistant text is not stored by default.
- Raw log lines are never returned by API responses.
- Raw event lines are hashed for dedupe metadata.
- Content indexing defaults to off. If enabled later, snippets must be redacted.
- Real Codex logs, local databases, backups, `.env` files, and secrets must stay local-only.

## Quick Start

```bash
corepack prepare pnpm@10.14.0 --activate
pnpm install
pnpm db:migrate
pnpm import:fixtures
pnpm dev
```

Open `http://localhost:3000`.

The fixture import uses fake Codex-like logs. It is the safest way to inspect the dashboard before scanning your own machine.

## Sync Your Local Codex Logs

```bash
pnpm sync:local
```

The scanner checks:

- `CODEX_HOME`
- `~/.codex`
- `~/.codex/sessions`
- `~/.codex/history`
- `~/.config/codex`
- `~/Library/Application Support/Codex`
- `%APPDATA%/Codex`
- Custom paths saved on `/settings`

It scans `.jsonl`, `.json`, and `.log` files that contain JSON lines. It ignores dependency, build, cache, coverage, vendor, Git, and local database folders.

If your Codex data lives elsewhere, add an absolute custom path on `/settings`.

## Committed vs Local-Only Files

| Type | Committed? | Notes |
| --- | --- | --- |
| App source under `app/`, `components/`, `lib/`, `scripts/`, `tests/` | Yes | Required for the dashboard. |
| Fake fixtures under `fixtures/` | Yes | Safe demo data only. |
| `config/pricing.json` | Yes | Local estimate config, not official billing. |
| Drizzle schema/migrations | Yes | Required to create a fresh local SQLite database. |
| `.env.example` | Yes | Empty placeholders only. |
| `data/` | No | Local SQLite database lives here. |
| `backups/` | No | Local SQLite backups live here. |
| `.env`, `.env.local`, `.env.*` | No | Local secrets only. |
| Real Codex logs or `.codex/` | No | Must never be committed. |
| `.next/`, `node_modules/`, build/cache output | No | Recreated locally. |

## Settings

The `/settings` page supports:

- Detected Codex paths
- Manual custom paths
- Content indexing toggle, default off
- Pricing config viewer
- Disabled OpenAI API connector status
- Clear local database
- Rebuild local index
- Export JSON
- Export CSV
- Local auth mode status

## Pricing

Local cost estimation reads `config/pricing.json`. The calculator does not hardcode prices. Unknown model pricing returns `null` and the UI displays `Unknown pricing`.

Local Codex usage estimates are not official billing.

## Environment

Copy `.env.example` if needed:

```bash
OPENAI_ADMIN_KEY=
AUTH_MODE=password
DASHBOARD_PASSWORD=
SESSION_SECRET=
OIDC_ISSUER=
OIDC_CLIENT_ID=
OIDC_CLIENT_SECRET=
OIDC_REDIRECT_URI=
OIDC_ALLOWED_EMAILS=
OIDC_ALLOWED_DOMAINS=
CODEX_HOME=
CODEX_USAGE_DB=
CODEX_HOST_PATH=
```

`OPENAI_ADMIN_KEY` is unused in Phases 1-4. Do not expose it to browser code.

## Local Production

Password auth is the default:

```bash
pnpm build
AUTH_MODE=password DASHBOARD_PASSWORD='choose-a-local-password' SESSION_SECRET='choose-a-long-random-session-secret' pnpm start
```

If `DASHBOARD_PASSWORD` is empty, the app stays unlocked for private local development. For local production, set `DASHBOARD_PASSWORD` and `SESSION_SECRET`.

Generic OIDC can be enabled for self-hosted local use:

```bash
AUTH_MODE=oidc
SESSION_SECRET='choose-a-long-random-session-secret'
OIDC_ISSUER='https://issuer.example'
OIDC_CLIENT_ID='client-id'
OIDC_CLIENT_SECRET='client-secret'
OIDC_REDIRECT_URI='http://localhost:3000/api/auth/oidc/callback'
OIDC_ALLOWED_EMAILS='you@example.com'
OIDC_ALLOWED_DOMAINS=''
pnpm start
```

OIDC is provider-neutral and uses authorization-code + PKCE. Provider-specific SDKs, Clerk/Auth0 integrations, and IdP logout are outside this local-first scope.

## Docker

Self-hosted Docker runs locally and persists SQLite/backups to gitignored folders:

```bash
CODEX_HOST_PATH="$HOME/.codex" DASHBOARD_PASSWORD='choose-a-local-password' SESSION_SECRET='choose-a-long-random-session-secret' docker compose up --build
```

The compose service maps:

- `./data` to `/app/data`
- `./backups` to `/app/backups`
- `${CODEX_HOST_PATH:-./fixtures}` to `/host-codex` as read-only

## Scripts

```bash
pnpm dev
pnpm start
pnpm build
pnpm lint
pnpm typecheck
pnpm test
pnpm check:git-ready
pnpm sync:local
pnpm db:generate
pnpm db:migrate
pnpm db:backup
pnpm db:reset -- --confirm
pnpm import:fixtures
```

## Backups

```bash
pnpm db:backup
```

Backups are written to gitignored `backups/`. To restore manually, stop the server, copy a backup over `data/codex-usage.sqlite`, and restart the app.

## Phase 5 Skeleton

The OpenAI Usage/Cost API connector exists only as disabled skeleton code:

- `lib/openai-costs/client.ts`
- `lib/openai-costs/types.ts`
- `lib/openai-costs/sync.ts`
- `app/api/sync/openai-costs/route.ts`

If `OPENAI_ADMIN_KEY` is missing, it returns:

```json
{
  "status": "not_configured",
  "message": "OpenAI API cost connector is not configured."
}
```

No network calls are made.

## Hosted Deployment Policy

Third-party hosted deployment automation is intentionally disabled for this local-first release.

No Vercel, Netlify, Fly, Render, hosted database, remote analytics, or remote logging workflow is configured. See `docs/HOSTED_DEPLOYMENT_POLICY.md` for the exact policy and future requirements.

## Publishing This Repo Safely

Before committing or pushing, run:

```bash
pnpm check:git-ready
git status --short --ignored
git ls-files --cached --others --exclude-standard
```

Confirm the candidate file list does not contain:

- `data/`
- `backups/`
- `.env` or `.env.local`
- real Codex logs
- `.codex/`
- SQLite files
- private keys or certificates

Commit and push only after the preflight passes:

```bash
git status
git add .
git commit -m "Build local Codex usage dashboard"
git remote add origin <your-github-repo-url>
git push -u origin codex/codex-usage-dashboard
```

No Git remote is currently configured in this workspace. The included GitHub Actions workflow does not deploy; it runs the Git privacy preflight, tests, typecheck, lint, and build.

## Troubleshooting

- If the dashboard is empty, run `pnpm import:fixtures` for demo data or `pnpm sync:local` for your own Codex logs.
- If Codex logs live elsewhere, add an absolute path on `/settings`.
- If diagnostics look noisy, re-run `pnpm sync:local`; repeated parser notices are grouped by file/message.
- If costs show unknown pricing, add the model to `config/pricing.json`.
- If `pnpm` is unavailable, enable it through Corepack.
- If malformed log lines are found, check `/diagnostics`; raw lines are intentionally not shown.
