import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { scanCodexLogs, scanFile } from "../lib/scanner";

describe("scanner", () => {
  it("does not crash on missing directories", async () => {
    const result = await scanCodexLogs({ customPaths: [path.join(os.tmpdir(), "missing-codex-dir-for-test")] });
    expect(result.diagnostics.some((diagnostic) => diagnostic.message.includes("not found"))).toBe(true);
  });

  it("scans JSONL and skips non-json log files", async () => {
    const directory = await fs.mkdtemp(path.join(os.tmpdir(), "codex-scan-"));
    const jsonl = path.join(directory, "session.jsonl");
    const log = path.join(directory, "plain.log");
    await fs.writeFile(jsonl, '{"session_id":"s","timestamp":"2026-05-01T00:00:00Z","role":"user"}\n');
    await fs.writeFile(log, "plain text\n");

    const result = await scanCodexLogs({ customPaths: [directory] });
    expect(result.files.some((file) => file.filePath === jsonl && file.events.length === 1)).toBe(true);
    expect(result.diagnostics.some((diagnostic) => diagnostic.message.includes("without JSON lines"))).toBe(true);
  });

  it("hashes raw lines for dedupe metadata", async () => {
    const directory = await fs.mkdtemp(path.join(os.tmpdir(), "codex-file-"));
    const file = path.join(directory, "history.jsonl");
    await fs.writeFile(file, '{"session_id":"s","timestamp":"2026-05-01T00:00:00Z","role":"user"}\n');
    const scanned = await scanFile(file);
    expect(scanned.events[0]?.rawEventHash).toHaveLength(64);
  });
});
