import { getSqlite } from "../lib/db/client";
import { migrateDatabase } from "../lib/db/migrate";

migrateDatabase(getSqlite());
console.log("SQLite schema is ready.");
