# Security Notes

This dashboard is local-first and private by default.

- Local Codex logs are scanned server-side or through CLI scripts.
- Raw prompt and assistant text is not stored by default.
- Raw log lines are not returned by API responses.
- Secrets must remain server-only.
- Content indexing is off by default. If enabled later, only redacted snippets should be stored.
- The OpenAI API cost connector is disabled skeleton code until Phase 5 is explicitly implemented.
- If local auth is configured, dashboard pages and API routes require a signed local session cookie.
- Mutating browser API routes require a CSRF cookie and `X-Codex-CSRF` header.
- Local production security headers are configured in `next.config.ts`.
- Generic OIDC mode uses authorization-code + PKCE and never sends provider secrets to browser code.
- `pnpm check:git-ready` blocks local DBs, backups, `.env` files, raw logs, keys, and obvious secrets from Git candidates.

Local access control:

- Use `AUTH_MODE=password` with `DASHBOARD_PASSWORD`, or `AUTH_MODE=oidc` with the required OIDC env vars.
- Set `SESSION_SECRET` before running local production mode.
- Leave `DASHBOARD_PASSWORD` empty only for private local development.
- Session cookies are signed using `SESSION_SECRET`, falling back to `DASHBOARD_PASSWORD` in password mode.
- `DASHBOARD_PASSWORD`, `SESSION_SECRET`, `OIDC_CLIENT_SECRET`, and `OPENAI_ADMIN_KEY` must stay server-only.
- Logout clears the local session cookie.

OIDC:

- Required env vars are `OIDC_ISSUER`, `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET`, and `OIDC_REDIRECT_URI`.
- Optional allow lists are `OIDC_ALLOWED_EMAILS` and `OIDC_ALLOWED_DOMAINS`.
- If allow lists are empty, any user accepted by the configured provider can sign in.
- Provider logout and provider-specific SDK integrations are out of scope.

CSRF:

- `POST /api/settings`, `POST /api/sync/local`, and `POST /api/sync/openai-costs` reject requests without a valid double-submit CSRF token.
- CLI scripts do not call browser API routes and are unaffected.

Before Phase 5:

- Review `lib/openai-costs/*`.
- Confirm admin keys are never exposed in client components or API responses.
- Keep cost data local and stored only in SQLite.

Before publishing:

- Run `pnpm check:git-ready`.
- Confirm `git status --short --ignored` shows `data/`, `backups/`, `.next/`, and `node_modules/` as ignored.
- Confirm Git candidates contain only fake fixtures, not real Codex logs.
