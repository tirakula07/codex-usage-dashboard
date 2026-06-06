import { formatISO } from "date-fns";
import { calculateStreaks } from "@/lib/metrics";
import { readDiagnosticGroups } from "./diagnostics";
import { migrateDatabase } from "./migrate";
import type { MetricsRange } from "./range";
import { getRangeStart } from "./range";
import type Database from "better-sqlite3";

type CountRow = { count: number };

function whereStarted(range: MetricsRange) {
  const start = getRangeStart(range);
  return {
    clause: start ? "WHERE started_at >= @start" : "",
    params: start ? { start } : {},
  };
}

function nullableCost(sum: unknown, count: number) {
  if (count === 0 || sum === null || sum === undefined) {
    return null;
  }
  return Number(Number(sum).toFixed(6));
}

export function getSummary(sqlite: Database.Database, range: MetricsRange) {
  migrateDatabase(sqlite);
  const filter = whereStarted(range);
  const totals = sqlite
    .prepare(
      `SELECT
        COUNT(*) AS totalSessions,
        COUNT(DISTINCT COALESCE(project_name, 'Unknown')) AS totalProjects,
        COUNT(DISTINCT substr(started_at, 1, 10)) AS activeDays,
        SUM(user_message_count) AS totalUserMessages,
        SUM(assistant_message_count) AS totalAssistantMessages,
        SUM(tool_call_count) AS totalToolCalls,
        SUM(input_tokens) AS totalInputTokens,
        SUM(cached_input_tokens) AS totalCachedInputTokens,
        SUM(output_tokens) AS totalOutputTokens,
        SUM(reasoning_tokens) AS totalReasoningTokens,
        SUM(total_tokens) AS totalTokens,
        SUM(estimated_cost_usd) AS estimatedCostUsd,
        SUM(CASE WHEN estimated_cost_usd IS NULL THEN 1 ELSE 0 END) AS unknownPricingSessions
       FROM sessions ${filter.clause}`,
    )
    .get(filter.params) as Record<string, number | null>;

  const activeRows = sqlite
    .prepare("SELECT day FROM daily_metrics WHERE sessions_count > 0 ORDER BY day ASC")
    .all() as Array<{ day: string }>;
  const streaks = calculateStreaks(activeRows.map((row) => row.day));
  const lastSync = sqlite
    .prepare("SELECT MAX(last_synced_at) AS lastSyncedAt FROM sync_sources")
    .get() as { lastSyncedAt: string | null };
  const diagnosticsCount = readDiagnosticGroups(sqlite).filter((row) => row.severity === "warning" || row.severity === "error").length;

  return {
    totalSessions: totals.totalSessions ?? 0,
    totalProjects: totals.totalProjects ?? 0,
    activeDays: totals.activeDays ?? 0,
    currentStreak: streaks.currentStreak,
    longestStreak: streaks.longestStreak,
    totalUserMessages: totals.totalUserMessages ?? 0,
    totalAssistantMessages: totals.totalAssistantMessages ?? 0,
    totalToolCalls: totals.totalToolCalls ?? 0,
    totalInputTokens: totals.totalInputTokens ?? 0,
    totalCachedInputTokens: totals.totalCachedInputTokens ?? 0,
    totalOutputTokens: totals.totalOutputTokens ?? 0,
    totalReasoningTokens: totals.totalReasoningTokens ?? 0,
    totalTokens: totals.totalTokens ?? 0,
    estimatedCostUsd: nullableCost(totals.estimatedCostUsd, totals.totalSessions ?? 0),
    unknownPricingSessions: totals.unknownPricingSessions ?? 0,
    lastSyncedAt: lastSync.lastSyncedAt,
    diagnosticsCount,
    range,
  };
}

export function getDaily(sqlite: Database.Database, range: MetricsRange) {
  migrateDatabase(sqlite);
  const start = getRangeStart(range);
  return sqlite
    .prepare(
      `SELECT
        day,
        sessions_count AS sessionsCount,
        projects_count AS projectsCount,
        user_messages AS userMessages,
        assistant_messages AS assistantMessages,
        tool_calls AS toolCalls,
        input_tokens AS inputTokens,
        cached_input_tokens AS cachedInputTokens,
        output_tokens AS outputTokens,
        reasoning_tokens AS reasoningTokens,
        total_tokens AS totalTokens,
        estimated_cost_usd AS estimatedCostUsd
       FROM daily_metrics
       ${start ? "WHERE day >= @day" : ""}
       ORDER BY day ASC`,
    )
    .all(start ? { day: start.slice(0, 10) } : {}) as Array<Record<string, number | string | null>>;
}

export function getProjects(sqlite: Database.Database, range: MetricsRange) {
  migrateDatabase(sqlite);
  const filter = whereStarted(range);
  const rows = sqlite
    .prepare(
      `SELECT
        COALESCE(project_name, 'Unknown') AS projectName,
        COALESCE(project_path, '') AS projectPath,
        COUNT(*) AS sessions,
        COUNT(DISTINCT substr(started_at, 1, 10)) AS activeDays,
        SUM(total_tokens) AS totalTokens,
        SUM(assistant_message_count) AS assistantMessages,
        SUM(tool_call_count) AS toolCalls,
        SUM(estimated_cost_usd) AS estimatedCostUsd,
        MAX(started_at) AS lastActive
       FROM sessions
       ${filter.clause}
       GROUP BY COALESCE(project_name, 'Unknown'), COALESCE(project_path, '')
       ORDER BY totalTokens DESC`,
    )
    .all(filter.params) as Array<Record<string, string | number | null>>;

  return rows.map((row) => ({
    ...row,
    estimatedCostUsd: row.estimatedCostUsd === null ? null : Number(Number(row.estimatedCostUsd).toFixed(6)),
    sparkline: getProjectSparkline(sqlite, String(row.projectName), range),
  }));
}

function getProjectSparkline(sqlite: Database.Database, projectName: string, range: MetricsRange) {
  const filter = whereStarted(range);
  return sqlite
    .prepare(
      `SELECT substr(started_at, 1, 10) AS day, SUM(total_tokens) AS value
       FROM sessions
       ${filter.clause ? `${filter.clause} AND` : "WHERE"} COALESCE(project_name, 'Unknown') = @projectName
       GROUP BY substr(started_at, 1, 10)
       ORDER BY day ASC`,
    )
    .all({ ...filter.params, projectName }) as Array<{ day: string; value: number }>;
}

export function getModels(sqlite: Database.Database, range: MetricsRange) {
  migrateDatabase(sqlite);
  const filter = whereStarted(range);
  return sqlite
    .prepare(
      `SELECT
        COALESCE(model, 'Unknown') AS model,
        COUNT(*) AS sessions,
        SUM(total_tokens) AS totalTokens,
        SUM(estimated_cost_usd) AS estimatedCostUsd
       FROM sessions
       ${filter.clause}
       GROUP BY COALESCE(model, 'Unknown')
       ORDER BY totalTokens DESC`,
    )
    .all(filter.params) as Array<Record<string, string | number | null>>;
}

export function getTools(sqlite: Database.Database, range: MetricsRange) {
  migrateDatabase(sqlite);
  const start = getRangeStart(range);
  return sqlite
    .prepare(
      `SELECT
        COALESCE(e.tool_name, 'Unknown') AS toolName,
        COUNT(*) AS calls
       FROM session_events e
       INNER JOIN sessions s ON s.id = e.session_id
       WHERE e.tool_name IS NOT NULL ${start ? "AND s.started_at >= @start" : ""}
       GROUP BY COALESCE(e.tool_name, 'Unknown')
       ORDER BY calls DESC
       LIMIT 12`,
    )
    .all(start ? { start } : {}) as Array<{ toolName: string; calls: number }>;
}

export function getRecentSessions(sqlite: Database.Database, range: MetricsRange) {
  migrateDatabase(sqlite);
  const filter = whereStarted(range);
  return sqlite
    .prepare(
      `SELECT
        id,
        COALESCE(project_name, 'Unknown') AS project,
        started_at AS startedAt,
        ended_at AS endedAt,
        model,
        user_message_count AS userMessages,
        assistant_message_count AS assistantMessages,
        tool_call_count AS toolCalls,
        total_tokens AS totalTokens,
        estimated_cost_usd AS estimatedCostUsd
       FROM sessions
       ${filter.clause}
       ORDER BY started_at DESC
       LIMIT 25`,
    )
    .all(filter.params) as Array<Record<string, string | number | null>>;
}

export function getDiagnostics(sqlite: Database.Database) {
  migrateDatabase(sqlite);
  return readDiagnosticGroups(sqlite, 200);
}

export function getHealth(sqlite: Database.Database) {
  migrateDatabase(sqlite);
  const sessions = sqlite.prepare("SELECT COUNT(*) AS count FROM sessions").get() as CountRow;
  return {
    status: "ok",
    sqlite: true,
    sessions: sessions.count,
    checkedAt: formatISO(new Date()),
  };
}
