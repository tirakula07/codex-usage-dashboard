import { getSqlite } from "@/lib/db/client";
import { getSettings } from "@/lib/db/settings";
import { persistEvents } from "@/lib/db/sync";
import { scanCodexLogs } from "./scanner";

export async function syncLocalCodexLogs(customPaths?: string[]) {
  const sqlite = getSqlite();
  const settings = getSettings(sqlite);
  const paths = customPaths ?? settings.customPaths;
  const scan = await scanCodexLogs({ customPaths: paths });
  const events = scan.files.flatMap((file) => file.events);
  const summary = persistEvents(sqlite, {
    label: paths.length > 0 ? paths.join(",") : "auto-detected-codex-local",
    type: "codex_local",
    events,
    diagnostics: scan.diagnostics,
  });

  return {
    ...summary,
    roots: scan.roots,
    filesScanned: scan.files.length,
  };
}
