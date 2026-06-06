import os from "node:os";
import path from "node:path";

function compact(values: Array<string | undefined | null>) {
  return [...new Set(values.filter((value): value is string => Boolean(value)))];
}

export function detectCodexRoots(customPaths: string[] = []) {
  const home = os.homedir();
  return compact([
    process.env.CODEX_HOME,
    ...customPaths,
    path.join(home, ".codex"),
    path.join(home, ".codex", "sessions"),
    path.join(home, ".codex", "history"),
    path.join(home, ".config", "codex"),
    path.join(home, "Library", "Application Support", "Codex"),
    process.env.APPDATA ? path.join(process.env.APPDATA, "Codex") : undefined,
  ]);
}
