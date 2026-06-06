import { integer, real, sqliteTable, text, index, uniqueIndex } from "drizzle-orm/sqlite-core";

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const syncSources = sqliteTable("sync_sources", {
  id: text("id").primaryKey(),
  type: text("type", { enum: ["codex_local", "openai_api"] }).notNull(),
  pathOrLabel: text("path_or_label").notNull(),
  lastSyncedAt: text("last_synced_at"),
  status: text("status").notNull(),
  errorMessage: text("error_message"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const sessions = sqliteTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    sourceId: text("source_id").references(() => syncSources.id),
    externalSessionId: text("external_session_id").notNull(),
    projectPath: text("project_path"),
    projectName: text("project_name"),
    repoName: text("repo_name"),
    startedAt: text("started_at"),
    endedAt: text("ended_at"),
    model: text("model"),
    provider: text("provider"),
    userMessageCount: integer("user_message_count").notNull().default(0),
    assistantMessageCount: integer("assistant_message_count").notNull().default(0),
    toolCallCount: integer("tool_call_count").notNull().default(0),
    inputTokens: integer("input_tokens").notNull().default(0),
    cachedInputTokens: integer("cached_input_tokens").notNull().default(0),
    outputTokens: integer("output_tokens").notNull().default(0),
    reasoningTokens: integer("reasoning_tokens").notNull().default(0),
    totalTokens: integer("total_tokens").notNull().default(0),
    estimatedCostUsd: real("estimated_cost_usd"),
    hasContentIndex: integer("has_content_index", { mode: "boolean" }).notNull().default(false),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
  },
  (table) => ({
    externalSourceIdx: uniqueIndex("sessions_source_external_idx").on(table.sourceId, table.externalSessionId),
    startedAtIdx: index("sessions_started_at_idx").on(table.startedAt),
    projectIdx: index("sessions_project_idx").on(table.projectName),
    modelIdx: index("sessions_model_idx").on(table.model),
  }),
);

export const sessionEvents = sqliteTable(
  "session_events",
  {
    id: text("id").primaryKey(),
    sessionId: text("session_id").notNull().references(() => sessions.id),
    eventType: text("event_type").notNull(),
    timestamp: text("timestamp"),
    model: text("model"),
    role: text("role"),
    toolName: text("tool_name"),
    inputTokens: integer("input_tokens").notNull().default(0),
    cachedInputTokens: integer("cached_input_tokens").notNull().default(0),
    outputTokens: integer("output_tokens").notNull().default(0),
    reasoningTokens: integer("reasoning_tokens").notNull().default(0),
    totalTokens: integer("total_tokens").notNull().default(0),
    rawEventHash: text("raw_event_hash").notNull(),
    createdAt: text("created_at").notNull(),
  },
  (table) => ({
    hashIdx: uniqueIndex("session_events_hash_idx").on(table.rawEventHash),
    sessionIdx: index("session_events_session_idx").on(table.sessionId),
    timestampIdx: index("session_events_timestamp_idx").on(table.timestamp),
  }),
);

export const dailyMetrics = sqliteTable("daily_metrics", {
  day: text("day").primaryKey(),
  sessionsCount: integer("sessions_count").notNull().default(0),
  projectsCount: integer("projects_count").notNull().default(0),
  userMessages: integer("user_messages").notNull().default(0),
  assistantMessages: integer("assistant_messages").notNull().default(0),
  toolCalls: integer("tool_calls").notNull().default(0),
  inputTokens: integer("input_tokens").notNull().default(0),
  cachedInputTokens: integer("cached_input_tokens").notNull().default(0),
  outputTokens: integer("output_tokens").notNull().default(0),
  reasoningTokens: integer("reasoning_tokens").notNull().default(0),
  totalTokens: integer("total_tokens").notNull().default(0),
  estimatedCostUsd: real("estimated_cost_usd"),
});

export const apiCostBuckets = sqliteTable(
  "api_cost_buckets",
  {
    id: text("id").primaryKey(),
    sourceId: text("source_id").references(() => syncSources.id),
    startTime: text("start_time").notNull(),
    endTime: text("end_time").notNull(),
    projectId: text("project_id"),
    apiKeyId: text("api_key_id"),
    lineItem: text("line_item"),
    amountValue: real("amount_value"),
    amountCurrency: text("amount_currency"),
    quantity: real("quantity"),
    rawHash: text("raw_hash").notNull(),
    createdAt: text("created_at").notNull(),
  },
  (table) => ({
    rawHashIdx: uniqueIndex("api_cost_buckets_raw_hash_idx").on(table.rawHash),
  }),
);

export const diagnostics = sqliteTable(
  "diagnostics",
  {
    id: text("id").primaryKey(),
    sourceId: text("source_id").references(() => syncSources.id),
    filePath: text("file_path"),
    severity: text("severity", { enum: ["info", "warning", "error"] }).notNull(),
    message: text("message").notNull(),
    occurrenceCount: integer("occurrence_count").notNull().default(1),
    firstLine: integer("first_line"),
    lastLine: integer("last_line"),
    lastSeenAt: text("last_seen_at"),
    createdAt: text("created_at").notNull(),
  },
  (table) => ({
    sourceIdx: index("diagnostics_source_idx").on(table.sourceId),
    severityIdx: index("diagnostics_severity_idx").on(table.severity),
  }),
);
