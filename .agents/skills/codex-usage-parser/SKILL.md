---
name: codex-usage-parser
description: Use when implementing or modifying Codex local log scanning, tolerant JSONL parsing, token extraction, session aggregation, diagnostics, or local privacy-safe metadata extraction.
---

Follow robust parser design. Do not assume one fixed Codex schema. Handle malformed JSONL safely. Extract usage, model, role, tool call, project, and timestamp fields through adapters and heuristics. Never store raw message text by default. Always add parser tests and fixtures.
