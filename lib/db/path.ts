import fs from "node:fs";
import path from "node:path";

export function getDatabasePath() {
  return process.env.CODEX_USAGE_DB ?? path.join(process.cwd(), "data", "codex-usage.sqlite");
}

export function ensureDatabaseDirectory() {
  fs.mkdirSync(path.dirname(getDatabasePath()), { recursive: true });
}
