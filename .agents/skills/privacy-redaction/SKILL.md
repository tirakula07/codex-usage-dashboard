---
name: privacy-redaction
description: Use when implementing or modifying local privacy rules, message content indexing, secret redaction, safe API responses, or diagnostics output for the Codex Usage Dashboard.
---

Default to metadata-only storage. Never persist raw prompts or assistant responses unless content indexing is explicitly enabled. Redact API keys, bearer tokens, private keys, passwords, and emails where possible. Never expose secrets to client components or API responses.
