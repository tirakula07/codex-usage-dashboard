import type Database from "better-sqlite3";
import { migrateDatabase } from "./migrate";

export type DashboardSettings = {
  customPaths: string[];
  contentIndexingEnabled: boolean;
};

const DEFAULT_SETTINGS: DashboardSettings = {
  customPaths: [],
  contentIndexingEnabled: false,
};

function nowIso() {
  return new Date().toISOString();
}

function safeJson<T>(value: string | undefined, fallback: T): T {
  if (!value) {
    return fallback;
  }
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function getSettings(sqlite: Database.Database): DashboardSettings {
  migrateDatabase(sqlite);
  const rows = sqlite.prepare("SELECT key, value FROM settings").all() as Array<{ key: string; value: string }>;
  const values = new Map(rows.map((row) => [row.key, row.value]));
  return {
    customPaths: safeJson(values.get("custom_paths"), DEFAULT_SETTINGS.customPaths),
    contentIndexingEnabled: values.get("content_indexing_enabled") === "true",
  };
}

export function saveSettings(sqlite: Database.Database, settings: Partial<DashboardSettings>) {
  migrateDatabase(sqlite);
  const current = getSettings(sqlite);
  const merged = { ...current, ...settings };
  const now = nowIso();
  const upsert = sqlite.prepare(
    `INSERT INTO settings (key, value, updated_at)
     VALUES (@key, @value, @updatedAt)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
  );
  upsert.run({ key: "custom_paths", value: JSON.stringify(merged.customPaths), updatedAt: now });
  upsert.run({ key: "content_indexing_enabled", value: String(merged.contentIndexingEnabled), updatedAt: now });
  return merged;
}
