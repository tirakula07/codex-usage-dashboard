# Hosted Deployment Policy

This project is local-first. Third-party hosted deployment automation is intentionally disabled for this release.

## Why Hosted Deploy Is Disabled

- Codex logs can contain private project paths, repo names, tool commands, and usage metadata.
- The dashboard reads local files from server-side scanner code.
- A hosted platform cannot safely access local Codex logs without an explicit upload flow, which this project does not implement.
- The SQLite database is local-only and must not be bundled into a public image or repository.

## Current Supported Deployment

- Local development with `pnpm dev`.
- Local production with `pnpm build` and `pnpm start`.
- Self-hosted Docker or Docker Compose with local volumes.

No Vercel, Netlify, Fly, Render, cloud database, cloud analytics, or remote logging automation is configured.

## Future Hosted Deployment Requirements

Hosted deployment can be considered only after all of these are true:

- The deployed instance starts with an empty database.
- No local Codex logs, SQLite files, backups, or `.env` files are committed or baked into images.
- Authentication is mandatory before any dashboard or API access.
- Secrets are stored only in the host provider's encrypted environment settings.
- Log upload, if ever added, uses explicit user consent and redaction.
- No remote analytics or monitoring receives raw logs, prompts, assistant text, API keys, paths, or commands.
- The OpenAI cost connector remains disabled unless explicitly configured server-side.

Until those requirements are implemented and tested, hosted deployment remains documented as intentionally disabled.
