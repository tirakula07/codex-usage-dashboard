import type Database from "better-sqlite3";
import type { ParseDiagnostic } from "@/lib/parser";

export type DiagnosticGroup = {
  id: string;
  sourceId: string | null;
  filePath: string | null;
  severity: "info" | "warning" | "error";
  message: string;
  count: number;
  firstLine: number | null;
  lastLine: number | null;
  createdAt: string;
  lastSeenAt: string;
};

type StoredDiagnosticRow = {
  id: string;
  sourceId: string | null;
  filePath: string | null;
  severity: "info" | "warning" | "error";
  message: string;
  occurrenceCount: number | null;
  firstLine: number | null;
  lastLine: number | null;
  createdAt: string;
  lastSeenAt: string | null;
};

const LINE_SUFFIX = /\s+\(line (\d+)\)$/;

function normalizeMessage(message: string) {
  return message.replace(LINE_SUFFIX, "");
}

function lineFromMessage(message: string) {
  const match = message.match(LINE_SUFFIX);
  return match?.[1] ? Number(match[1]) : null;
}

function groupKey(sourceId: string | null, filePath: string | null, severity: string, message: string) {
  return [sourceId ?? "", filePath ?? "", severity, normalizeMessage(message)].join("\u001f");
}

function minLine(current: number | null, next: number | null) {
  if (next === null || !Number.isFinite(next)) return current;
  if (current === null) return next;
  return Math.min(current, next);
}

function maxLine(current: number | null, next: number | null) {
  if (next === null || !Number.isFinite(next)) return current;
  if (current === null) return next;
  return Math.max(current, next);
}

export function aggregateParseDiagnostics(diagnostics: ParseDiagnostic[], sourceId: string, createdAt: string) {
  const groups = new Map<string, DiagnosticGroup>();

  for (const diagnostic of diagnostics) {
    const filePath = diagnostic.filePath ?? null;
    const key = groupKey(sourceId, filePath, diagnostic.severity, diagnostic.message);
    const lineNumber = diagnostic.lineNumber ?? null;
    const existing = groups.get(key);

    if (existing) {
      existing.count += 1;
      existing.firstLine = minLine(existing.firstLine, lineNumber);
      existing.lastLine = maxLine(existing.lastLine, lineNumber);
      existing.lastSeenAt = createdAt;
      continue;
    }

    groups.set(key, {
      id: "",
      sourceId,
      filePath,
      severity: diagnostic.severity,
      message: diagnostic.message,
      count: 1,
      firstLine: lineNumber,
      lastLine: lineNumber,
      createdAt,
      lastSeenAt: createdAt,
    });
  }

  return [...groups.values()];
}

export function groupStoredDiagnostics(rows: StoredDiagnosticRow[]) {
  const groups = new Map<string, DiagnosticGroup>();

  for (const row of rows) {
    const parsedLine = lineFromMessage(row.message);
    const firstLine = row.firstLine ?? parsedLine;
    const lastLine = row.lastLine ?? parsedLine;
    const message = normalizeMessage(row.message);
    const key = groupKey(row.sourceId, row.filePath, row.severity, message);
    const count = row.occurrenceCount ?? 1;
    const lastSeenAt = row.lastSeenAt ?? row.createdAt;
    const existing = groups.get(key);

    if (existing) {
      existing.count += count;
      existing.firstLine = minLine(existing.firstLine, firstLine);
      existing.lastLine = maxLine(existing.lastLine, lastLine);
      existing.lastSeenAt = existing.lastSeenAt > lastSeenAt ? existing.lastSeenAt : lastSeenAt;
      existing.createdAt = existing.createdAt < row.createdAt ? existing.createdAt : row.createdAt;
      continue;
    }

    groups.set(key, {
      id: row.id,
      sourceId: row.sourceId,
      filePath: row.filePath,
      severity: row.severity,
      message,
      count,
      firstLine,
      lastLine,
      createdAt: row.createdAt,
      lastSeenAt,
    });
  }

  return [...groups.values()].sort((left, right) => right.lastSeenAt.localeCompare(left.lastSeenAt));
}

export function readDiagnosticGroups(sqlite: Database.Database, limit?: number) {
  const rows = sqlite
    .prepare(
      `SELECT
        id,
        source_id AS sourceId,
        file_path AS filePath,
        severity,
        message,
        occurrence_count AS occurrenceCount,
        first_line AS firstLine,
        last_line AS lastLine,
        created_at AS createdAt,
        last_seen_at AS lastSeenAt
       FROM diagnostics
       ORDER BY COALESCE(last_seen_at, created_at) DESC`,
    )
    .all() as StoredDiagnosticRow[];

  const groups = groupStoredDiagnostics(rows);
  return typeof limit === "number" ? groups.slice(0, limit) : groups;
}
