import { getSqlite } from "../lib/db/client";
import { migrateDatabase } from "../lib/db/migrate";

if (!process.argv.includes("--confirm")) {
  console.error("Refusing to reset the local database without --confirm.");
  process.exit(1);
}

const sqlite = getSqlite();
migrateDatabase(sqlite);
sqlite.exec(`
  DELETE FROM session_events;
  DELETE FROM sessions;
  DELETE FROM daily_metrics;
  DELETE FROM diagnostics;
  DELETE FROM sync_sources;
  DELETE FROM api_cost_buckets;
  DELETE FROM settings;
`);

console.log("Local SQLite database reset.");
