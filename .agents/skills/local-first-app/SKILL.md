---
name: local-first-app
description: Use when implementing local-first storage, SQLite/Drizzle persistence, CLI sync scripts, file system scanning, and no-cloud app behavior.
---

Prefer SQLite and local files. Do not add hosted databases, analytics, or external runtime services. Keep sync idempotent. Support empty states and fixture imports. All local filesystem access must happen server-side or in CLI scripts.
