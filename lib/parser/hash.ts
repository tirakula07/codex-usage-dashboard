import { createHash } from "node:crypto";

export function hashRawEventLine(rawLine: string) {
  return createHash("sha256").update(rawLine).digest("hex");
}
