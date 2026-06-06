import path from "node:path";

type JsonObject = Record<string, unknown>;

export function isObject(value: unknown): value is JsonObject {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function getPathValue(source: unknown, pathExpression: string): unknown {
  if (!isObject(source)) {
    return undefined;
  }

  return pathExpression.split(".").reduce<unknown>((current, part) => {
    if (!isObject(current)) {
      return undefined;
    }
    return current[part];
  }, source);
}

export function firstString(source: unknown, paths: string[]) {
  for (const pathExpression of paths) {
    const value = getPathValue(source, pathExpression);
    if (typeof value === "string" && value.trim().length > 0) {
      return value.trim();
    }
    if (typeof value === "number" && Number.isFinite(value)) {
      return String(value);
    }
  }
  return null;
}

export function firstNumber(source: unknown, paths: string[]) {
  for (const pathExpression of paths) {
    const value = getPathValue(source, pathExpression);
    if (typeof value === "number" && Number.isFinite(value)) {
      return Math.max(0, Math.trunc(value));
    }
    if (typeof value === "string") {
      const numeric = Number(value);
      if (Number.isFinite(numeric)) {
        return Math.max(0, Math.trunc(numeric));
      }
    }
  }
  return 0;
}

export function normalizeTimestamp(value: string | number | null) {
  if (value === null) {
    return null;
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    const milliseconds = value < 10_000_000_000 ? value * 1000 : value;
    return new Date(milliseconds).toISOString();
  }

  if (typeof value === "string") {
    const numeric = Number(value);
    if (Number.isFinite(numeric) && value.trim() !== "") {
      return normalizeTimestamp(numeric);
    }
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString();
    }
  }

  return null;
}

export function extractTimestamp(source: unknown) {
  const raw = firstString(source, ["timestamp", "created_at", "time", "ts", "started_at"]);
  if (raw === null) {
    return null;
  }
  const numeric = Number(raw);
  return normalizeTimestamp(Number.isFinite(numeric) && raw.trim() !== "" ? numeric : raw);
}

export function extractRole(source: unknown) {
  const raw = firstString(source, ["role", "message.role", "type", "event_type"]);
  if (!raw) {
    return null;
  }
  const normalized = raw.toLowerCase();
  if (normalized.includes("assistant")) {
    return "assistant";
  }
  if (normalized.includes("user") || normalized.includes("human")) {
    return "user";
  }
  if (normalized.includes("tool") || normalized.includes("function")) {
    return "tool";
  }
  if (normalized.includes("system")) {
    return "system";
  }
  return raw;
}

export function extractToolNames(source: unknown) {
  const names = new Set<string>();
  const direct = firstString(source, [
    "tool_name",
    "function_call.name",
    "mcp_call.name",
    "command",
    "tool_invocation.name",
    "tool_invocation.tool_name",
  ]);
  if (direct) {
    names.add(direct);
  }

  const toolCalls = getPathValue(source, "tool_calls");
  if (Array.isArray(toolCalls)) {
    for (const toolCall of toolCalls) {
      const name = firstString(toolCall, ["name", "tool_name", "function.name", "function_call.name", "command"]);
      if (name) {
        names.add(name);
      }
    }
  }

  return [...names];
}

export function basenameFromPath(value: string | null) {
  if (!value) {
    return null;
  }
  const normalized = value.replace(/\\/g, "/").replace(/\/$/, "");
  const name = path.basename(normalized);
  return name || normalized || null;
}

export function extractEventType(source: unknown, role: string | null, toolCallCount: number) {
  const explicit = firstString(source, ["event_type", "type", "kind"]);
  if (explicit) {
    return explicit;
  }
  if (toolCallCount > 0) {
    return "tool_call";
  }
  if (role) {
    return `${role}_message`;
  }
  return "event";
}
