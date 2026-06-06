import type Database from "better-sqlite3";

export function migrateDatabase(sqlite: Database.Database) {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sync_sources (
      id TEXT PRIMARY KEY NOT NULL,
      type TEXT NOT NULL,
      path_or_label TEXT NOT NULL,
      last_synced_at TEXT,
      status TEXT NOT NULL,
      error_message TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY NOT NULL,
      source_id TEXT REFERENCES sync_sources(id),
      external_session_id TEXT NOT NULL,
      project_path TEXT,
      project_name TEXT,
      repo_name TEXT,
      started_at TEXT,
      ended_at TEXT,
      model TEXT,
      provider TEXT,
      user_message_count INTEGER NOT NULL DEFAULT 0,
      assistant_message_count INTEGER NOT NULL DEFAULT 0,
      tool_call_count INTEGER NOT NULL DEFAULT 0,
      input_tokens INTEGER NOT NULL DEFAULT 0,
      cached_input_tokens INTEGER NOT NULL DEFAULT 0,
      output_tokens INTEGER NOT NULL DEFAULT 0,
      reasoning_tokens INTEGER NOT NULL DEFAULT 0,
      total_tokens INTEGER NOT NULL DEFAULT 0,
      estimated_cost_usd REAL,
      has_content_index INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(source_id, external_session_id)
    );

    CREATE INDEX IF NOT EXISTS sessions_started_at_idx ON sessions(started_at);
    CREATE INDEX IF NOT EXISTS sessions_project_idx ON sessions(project_name);
    CREATE INDEX IF NOT EXISTS sessions_model_idx ON sessions(model);

    CREATE TABLE IF NOT EXISTS session_events (
      id TEXT PRIMARY KEY NOT NULL,
      session_id TEXT NOT NULL REFERENCES sessions(id),
      event_type TEXT NOT NULL,
      timestamp TEXT,
      model TEXT,
      role TEXT,
      tool_name TEXT,
      input_tokens INTEGER NOT NULL DEFAULT 0,
      cached_input_tokens INTEGER NOT NULL DEFAULT 0,
      output_tokens INTEGER NOT NULL DEFAULT 0,
      reasoning_tokens INTEGER NOT NULL DEFAULT 0,
      total_tokens INTEGER NOT NULL DEFAULT 0,
      raw_event_hash TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS session_events_session_idx ON session_events(session_id);
    CREATE INDEX IF NOT EXISTS session_events_timestamp_idx ON session_events(timestamp);

    CREATE TABLE IF NOT EXISTS daily_metrics (
      day TEXT PRIMARY KEY NOT NULL,
      sessions_count INTEGER NOT NULL DEFAULT 0,
      projects_count INTEGER NOT NULL DEFAULT 0,
      user_messages INTEGER NOT NULL DEFAULT 0,
      assistant_messages INTEGER NOT NULL DEFAULT 0,
      tool_calls INTEGER NOT NULL DEFAULT 0,
      input_tokens INTEGER NOT NULL DEFAULT 0,
      cached_input_tokens INTEGER NOT NULL DEFAULT 0,
      output_tokens INTEGER NOT NULL DEFAULT 0,
      reasoning_tokens INTEGER NOT NULL DEFAULT 0,
      total_tokens INTEGER NOT NULL DEFAULT 0,
      estimated_cost_usd REAL
    );

    CREATE TABLE IF NOT EXISTS api_cost_buckets (
      id TEXT PRIMARY KEY NOT NULL,
      source_id TEXT REFERENCES sync_sources(id),
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      project_id TEXT,
      api_key_id TEXT,
      line_item TEXT,
      amount_value REAL,
      amount_currency TEXT,
      quantity REAL,
      raw_hash TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS diagnostics (
      id TEXT PRIMARY KEY NOT NULL,
      source_id TEXT REFERENCES sync_sources(id),
      file_path TEXT,
      severity TEXT NOT NULL,
      message TEXT NOT NULL,
      occurrence_count INTEGER NOT NULL DEFAULT 1,
      first_line INTEGER,
      last_line INTEGER,
      last_seen_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS diagnostics_source_idx ON diagnostics(source_id);
    CREATE INDEX IF NOT EXISTS diagnostics_severity_idx ON diagnostics(severity);
  `);

  const columns = new Set(
    (sqlite.prepare("PRAGMA table_info(diagnostics)").all() as Array<{ name: string }>).map((column) => column.name),
  );
  const addColumn = (name: string, definition: string) => {
    if (!columns.has(name)) {
      sqlite.exec(`ALTER TABLE diagnostics ADD COLUMN ${definition}`);
    }
  };

  addColumn("occurrence_count", "occurrence_count INTEGER NOT NULL DEFAULT 1");
  addColumn("first_line", "first_line INTEGER");
  addColumn("last_line", "last_line INTEGER");
  addColumn("last_seen_at", "last_seen_at TEXT");
  sqlite.exec("UPDATE diagnostics SET last_seen_at = created_at WHERE last_seen_at IS NULL");
}
