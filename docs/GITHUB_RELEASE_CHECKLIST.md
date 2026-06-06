# GitHub Release Checklist

Use this checklist before creating a commit or pushing the repository.

## Required Checks

```bash
pnpm check:git-ready
pnpm test
pnpm typecheck
pnpm lint
pnpm build
docker build -t codex-usage-dashboard:smoke .
```

## Privacy Checks

```bash
git status --short --ignored
git ls-files --cached --others --exclude-standard
```

The commit candidate list must not include:

- `data/`
- `backups/`
- `.env`, `.env.local`, or other local env files
- `.codex/`
- real Codex logs
- SQLite, WAL, SHM, or DB files
- private keys or certificates
- local screenshots or preview artifacts

Only fake demo data under `fixtures/` should be committed.

## Commit And Push

```bash
git status
git add .
git commit -m "Build local Codex usage dashboard"
git remote add origin <your-github-repo-url>
git push -u origin codex/codex-usage-dashboard
```

This workspace currently has no Git remote configured. Do not push until the remote URL is intentionally chosen.

## What Downloaders Receive

People who clone the repository receive source code, fake fixtures, schema files, tests, docs, and config templates. They do not receive your local SQLite database, backups, `.env` files, or Codex logs.
