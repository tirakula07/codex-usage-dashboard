import { syncLocalCodexLogs } from "../lib/scanner/sync-local";

async function main() {
  const summary = await syncLocalCodexLogs();

  console.log(
    JSON.stringify(
      {
        status: "ok",
        filesScanned: summary.filesScanned,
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
  console.error(error instanceof Error ? error.message : "Local sync failed.");
  process.exit(1);
});
