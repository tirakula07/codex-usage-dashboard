import path from "node:path";
import { getSqlite } from "../lib/db/client";
import { persistEvents } from "../lib/db/sync";
import { scanFile } from "../lib/scanner";

const fixtureFiles = [
  "codex-like-session-a.jsonl",
  "codex-like-session-b.jsonl",
  "malformed-events.jsonl",
].map((file) => path.join(process.cwd(), "fixtures", file));

async function main() {
  const scanned = await Promise.all(fixtureFiles.map((file) => scanFile(file)));
  const summary = persistEvents(getSqlite(), {
    label: "sample-fixtures",
    type: "codex_local",
    events: scanned.flatMap((file) => file.events),
    diagnostics: scanned.flatMap((file) => file.diagnostics),
  });

  console.log(
    JSON.stringify(
      {
        status: "ok",
        filesScanned: scanned.length,
        eventsParsed: summary.eventsParsed,
        sessionsUpserted: summary.sessionsUpserted,
        diagnosticsCreated: summary.diagnosticsCreated,
      },
      null,
      2,
    ),
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Fixture import failed.");
  process.exit(1);
});
