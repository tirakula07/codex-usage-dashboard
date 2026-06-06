import { nanoid } from "nanoid";
import type Database from "better-sqlite3";
import { aggregateDailyMetrics, aggregateSessions } from "@/lib/metrics";
import type { ParsedEvent, ParseDiagnostic } from "@/lib/parser";
import { aggregateParseDiagnostics } from "./diagnostics";
import { migrateDatabase } from "./migrate";
import { stableId } from "./ids";

export type PersistInput = {
  label: string;
  type?: "codex_local" | "openai_api";
  events: ParsedEvent[];
  diagnostics: ParseDiagnostic[];
};

export type SyncSummary = {
  sourceId: string;
  filesScanned?: number;
  eventsParsed: number;
  sessionsUpserted: number;
  diagnosticsCreated: number;
};

function nowIso() {
  return new Date().toISOString();
}

function nullish<T>(value: T | undefined) {
  return value ?? null;
}

export function persistEvents(sqlite: Database.Database, input: PersistInput): SyncSummary {
  migrateDatabase(sqlite);
  const sourceId = stableId(input.type ?? "codex_local", input.label);
  const now = nowIso();
  const diagnosticGroups = aggregateParseDiagnostics(input.diagnostics, sourceId, now);

  const tx = sqlite.transaction(() => {
    sqlite
      .prepare(
        `INSERT INTO sync_sources (id, type, path_or_label, last_synced_at, status, error_message, created_at, updated_at)
         VALUES (@id, @type, @pathOrLabel, @lastSyncedAt, @status, @errorMessage, @createdAt, @updatedAt)
         ON CONFLICT(id) DO UPDATE SET
          path_or_label = excluded.path_or_label,
          last_synced_at = excluded.last_synced_at,
          status = excluded.status,
          error_message = excluded.error_message,
          updated_at = excluded.updated_at`,
      )
      .run({
        id: sourceId,
        type: input.type ?? "codex_local",
        pathOrLabel: input.label,
        lastSyncedAt: now,
        status: "ok",
        errorMessage: null,
        createdAt: now,
        updatedAt: now,
      });

    sqlite.prepare("DELETE FROM diagnostics WHERE source_id = ?").run(sourceId);
    const insertDiagnostic = sqlite.prepare(
      `INSERT INTO diagnostics (
        id, source_id, file_path, severity, message, occurrence_count,
        first_line, last_line, last_seen_at, created_at
      )
       VALUES (
        @id, @sourceId, @filePath, @severity, @message, @occurrenceCount,
        @firstLine, @lastLine, @lastSeenAt, @createdAt
      )`,
    );
    for (const diagnostic of diagnosticGroups) {
      insertDiagnostic.run({
        id: nanoid(),
        sourceId,
        filePath: diagnostic.filePath,
        severity: diagnostic.severity,
        message: diagnostic.message,
        occurrenceCount: diagnostic.count,
        firstLine: diagnostic.firstLine,
        lastLine: diagnostic.lastLine,
        lastSeenAt: diagnostic.lastSeenAt,
        createdAt: now,
      });
    }

    const sessionAggregates = aggregateSessions(input.events);
    const insertSession = sqlite.prepare(
      `INSERT INTO sessions (
        id, source_id, external_session_id, project_path, project_name, repo_name,
        started_at, ended_at, model, provider, user_message_count, assistant_message_count,
        tool_call_count, input_tokens, cached_input_tokens, output_tokens, reasoning_tokens,
        total_tokens, estimated_cost_usd, has_content_index, created_at, updated_at
      )
      VALUES (
        @id, @sourceId, @externalSessionId, @projectPath, @projectName, @repoName,
        @startedAt, @endedAt, @model, @provider, @userMessageCount, @assistantMessageCount,
        @toolCallCount, @inputTokens, @cachedInputTokens, @outputTokens, @reasoningTokens,
        @totalTokens, @estimatedCostUsd, 0, @createdAt, @updatedAt
      )
      ON CONFLICT(source_id, external_session_id) DO UPDATE SET
        project_path = excluded.project_path,
        project_name = excluded.project_name,
        repo_name = excluded.repo_name,
        started_at = excluded.started_at,
        ended_at = excluded.ended_at,
        model = excluded.model,
        provider = excluded.provider,
        user_message_count = excluded.user_message_count,
        assistant_message_count = excluded.assistant_message_count,
        tool_call_count = excluded.tool_call_count,
        input_tokens = excluded.input_tokens,
        cached_input_tokens = excluded.cached_input_tokens,
        output_tokens = excluded.output_tokens,
        reasoning_tokens = excluded.reasoning_tokens,
        total_tokens = excluded.total_tokens,
        estimated_cost_usd = excluded.estimated_cost_usd,
        updated_at = excluded.updated_at`,
    );

    for (const session of sessionAggregates) {
      insertSession.run({
        id: stableId("sess", `${sourceId}:${session.externalSessionId}`),
        sourceId,
        externalSessionId: session.externalSessionId,
        projectPath: nullish(session.projectPath),
        projectName: nullish(session.projectName),
        repoName: nullish(session.repoName),
        startedAt: nullish(session.startedAt),
        endedAt: nullish(session.endedAt),
        model: nullish(session.model),
        provider: nullish(session.provider),
        userMessageCount: session.userMessageCount,
        assistantMessageCount: session.assistantMessageCount,
        toolCallCount: session.toolCallCount,
        inputTokens: session.inputTokens,
        cachedInputTokens: session.cachedInputTokens,
        outputTokens: session.outputTokens,
        reasoningTokens: session.reasoningTokens,
        totalTokens: session.totalTokens,
        estimatedCostUsd: session.estimatedCostUsd,
        createdAt: now,
        updatedAt: now,
      });
    }

    const insertEvent = sqlite.prepare(
      `INSERT OR IGNORE INTO session_events (
        id, session_id, event_type, timestamp, model, role, tool_name, input_tokens,
        cached_input_tokens, output_tokens, reasoning_tokens, total_tokens, raw_event_hash, created_at
      )
      VALUES (
        @id, @sessionId, @eventType, @timestamp, @model, @role, @toolName, @inputTokens,
        @cachedInputTokens, @outputTokens, @reasoningTokens, @totalTokens, @rawEventHash, @createdAt
      )`,
    );

    for (const event of input.events) {
      insertEvent.run({
        id: nanoid(),
        sessionId: stableId("sess", `${sourceId}:${event.externalSessionId}`),
        eventType: event.eventType,
        timestamp: nullish(event.timestamp),
        model: nullish(event.model),
        role: nullish(event.role),
        toolName: nullish(event.toolName),
        inputTokens: event.inputTokens,
        cachedInputTokens: event.cachedInputTokens,
        outputTokens: event.outputTokens,
        reasoningTokens: event.reasoningTokens,
        totalTokens: event.totalTokens,
        rawEventHash: event.rawEventHash,
        createdAt: now,
      });
    }

    rebuildDailyMetrics(sqlite);
  });

  tx();
  return {
    sourceId,
    eventsParsed: input.events.length,
    sessionsUpserted: aggregateSessions(input.events).length,
    diagnosticsCreated: diagnosticGroups.length,
  };
}

export function rebuildDailyMetrics(sqlite: Database.Database) {
  const rows = sqlite
    .prepare(
      `SELECT
        external_session_id AS externalSessionId,
        project_path AS projectPath,
        project_name AS projectName,
        repo_name AS repoName,
        started_at AS startedAt,
        ended_at AS endedAt,
        model,
        provider,
        user_message_count AS userMessageCount,
        assistant_message_count AS assistantMessageCount,
        tool_call_count AS toolCallCount,
        input_tokens AS inputTokens,
        cached_input_tokens AS cachedInputTokens,
        output_tokens AS outputTokens,
        reasoning_tokens AS reasoningTokens,
        total_tokens AS totalTokens,
        estimated_cost_usd AS estimatedCostUsd
      FROM sessions`,
    )
    .all() as Array<{
      externalSessionId: string;
      projectPath: string | null;
      projectName: string | null;
      repoName: string | null;
      startedAt: string | null;
      endedAt: string | null;
      model: string | null;
      provider: string | null;
      userMessageCount: number;
      assistantMessageCount: number;
      toolCallCount: number;
      inputTokens: number;
      cachedInputTokens: number;
      outputTokens: number;
      reasoningTokens: number;
      totalTokens: number;
      estimatedCostUsd: number | null;
    }>;

  const daily = aggregateDailyMetrics(rows);
  sqlite.prepare("DELETE FROM daily_metrics").run();
  const insertDaily = sqlite.prepare(
    `INSERT INTO daily_metrics (
      day, sessions_count, projects_count, user_messages, assistant_messages, tool_calls,
      input_tokens, cached_input_tokens, output_tokens, reasoning_tokens, total_tokens, estimated_cost_usd
    )
    VALUES (
      @day, @sessionsCount, @projectsCount, @userMessages, @assistantMessages, @toolCalls,
      @inputTokens, @cachedInputTokens, @outputTokens, @reasoningTokens, @totalTokens, @estimatedCostUsd
    )`,
  );
  for (const day of daily) {
    insertDaily.run(day);
  }
}
