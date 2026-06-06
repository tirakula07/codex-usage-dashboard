import fs from "node:fs";
import path from "node:path";
import { getSqlite } from "../lib/db/client";
import { migrateDatabase } from "../lib/db/migrate";

const sqlite = getSqlite();
migrateDatabase(sqlite);

const backupDirectory = path.join(process.cwd(), "backups");
fs.mkdirSync(backupDirectory, { recursive: true });

const timestamp = new Date().toISOString().replaceAll(":", "-").replaceAll(".", "-");
const backupPath = path.join(backupDirectory, `codex-usage-${timestamp}.sqlite`);

async function main() {
  await sqlite.backup(backupPath);

  console.log(
    JSON.stringify(
      {
        status: "ok",
        backupPath,
      },
      null,
      2,
    ),
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Database backup failed.");
  process.exit(1);
});
