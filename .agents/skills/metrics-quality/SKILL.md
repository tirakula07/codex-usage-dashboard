---
name: metrics-quality
description: Use when implementing or modifying usage aggregation, streak calculations, project/model/tool breakdowns, pricing estimates, daily buckets, or analytics tests.
---

Metrics must be deterministic and testable. Use pure functions where possible. Unknown model pricing must not produce fake cost. Local Codex subscription usage must be clearly labeled as estimated rather than official billing.
