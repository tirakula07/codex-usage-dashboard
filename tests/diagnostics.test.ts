import Database from "better-sqlite3";
import { afterEach, describe, expect, it } from "vitest";
import { getDiagnostics, getSummary } from "../lib/db/queries";
import { persistEvents } from "../lib/db/sync";
import { migrateDatabase } from "../lib/db/migrate";

let sqlite: Database.Database | null = null;

function db() {
  sqlite = new Database(":memory:");
  migrateDatabase(sqlite);
  return sqlite;
}

afterEach(() => {
  sqlite?.close();
  sqlite = null;
});

describe("diagnostic grouping", () => {
  it("persists repeated parser diagnostics as one grouped row", () => {
    const database = db();
    persistEvents(database, {
      label: "fixtures",
      events: [],
      diagnostics: [
        { severity: "warning", filePath: "rollout.jsonl", lineNumber: 1, message: "Skipped event without a session identifier." },
        { severity: "warning", filePath: "rollout.jsonl", lineNumber: 2, message: "Skipped event without a session identifier." },
        { severity: "warning", filePath: "rollout.jsonl", lineNumber: 10, message: "Skipped event without a session identifier." },
      ],
    });

    const diagnostics = getDiagnostics(database);
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]).toMatchObject({
      message: "Skipped event without a session identifier.",
      count: 3,
      firstLine: 1,
      lastLine: 10,
    });
    expect(getSummary(database, "all").diagnosticsCount).toBe(1);
  });

  it("groups legacy line-suffixed diagnostics at query time", () => {
    const database = db();
    database
      .prepare("INSERT INTO diagnostics (id, severity, message, created_at) VALUES (@id, @severity, @message, @createdAt)")
      .run({ id: "a", severity: "warning", message: "Skipped malformed JSON line. (line 4)", createdAt: "2026-06-04T00:00:00.000Z" });
    database
      .prepare("INSERT INTO diagnostics (id, severity, message, created_at) VALUES (@id, @severity, @message, @createdAt)")
      .run({ id: "b", severity: "warning", message: "Skipped malformed JSON line. (line 5)", createdAt: "2026-06-04T00:00:01.000Z" });

    const diagnostics = getDiagnostics(database);
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0]).toMatchObject({
      message: "Skipped malformed JSON line.",
      count: 2,
      firstLine: 4,
      lastLine: 5,
    });
  });
});
