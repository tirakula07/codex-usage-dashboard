# Local Deployment

External hosted production deployment automation is intentionally disabled for this local-first release. See `docs/HOSTED_DEPLOYMENT_POLICY.md`.

Current supported mode:

- Run locally with `pnpm dev`.
- Store data in local SQLite.
- Do not upload Codex logs.

Local production mode:

```bash
pnpm build
AUTH_MODE=password DASHBOARD_PASSWORD='choose-a-local-password' SESSION_SECRET='choose-a-long-random-session-secret' pnpm start
```

Then open `http://localhost:3000`.

Backups:

```bash
pnpm db:backup
```

Backups are written to `backups/`, which is gitignored. To restore manually, stop the server, copy the chosen backup over `data/codex-usage.sqlite`, then restart the app.

Self-hosted Docker:

```bash
CODEX_HOST_PATH="$HOME/.codex" DASHBOARD_PASSWORD='choose-a-local-password' SESSION_SECRET='choose-a-long-random-session-secret' docker compose up --build
```

Docker Compose is local/self-hosted only. It persists SQLite in `./data`, backups in `./backups`, and mounts `CODEX_HOST_PATH` read-only at `/host-codex`.

Generic OIDC local self-hosted mode:

```bash
AUTH_MODE=oidc
SESSION_SECRET='choose-a-long-random-session-secret'
OIDC_ISSUER='https://issuer.example'
OIDC_CLIENT_ID='client-id'
OIDC_CLIENT_SECRET='client-secret'
OIDC_REDIRECT_URI='http://localhost:3000/api/auth/oidc/callback'
OIDC_ALLOWED_EMAILS='you@example.com'
pnpm start
```

External hosting remains out of scope:

- No Vercel/Netlify/Fly/Render deployment automation.
- No hosted database.
- No cloud analytics.
- No paid monitoring.
- No provider-specific Clerk/Auth0 integration.

Before publishing this repository, run `pnpm check:git-ready` and review `docs/GITHUB_RELEASE_CHECKLIST.md`.
