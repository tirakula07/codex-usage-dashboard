import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { ensureDatabaseDirectory, getDatabasePath } from "./path";
import * as schema from "./schema";

let sqlite: Database.Database | undefined;

export function getSqlite() {
  if (!sqlite) {
    ensureDatabaseDirectory();
    sqlite = new Database(getDatabasePath());
    sqlite.pragma("journal_mode = WAL");
    sqlite.pragma("foreign_keys = ON");
  }
  return sqlite;
}

export function getDb() {
  return drizzle(getSqlite(), { schema });
}

export function closeDb() {
  sqlite?.close();
  sqlite = undefined;
}
