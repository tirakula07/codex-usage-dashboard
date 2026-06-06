import { basenameFromPath, extractEventType, extractRole, extractTimestamp, extractToolNames, firstNumber, firstString, isObject } from "./extractors";
import { hashRawEventLine } from "./hash";
import type { ParsedEvent, ParseDiagnostic, ParseResult } from "./types";

const SESSION_ID_PATHS = ["session_id", "conversation_id", "thread_id", "id", "run_id"];
const MODEL_PATHS = ["model", "model_name", "response.model", "metadata.model"];
const PROVIDER_PATHS = ["provider", "metadata.provider", "response.provider"];
const PROJECT_PATHS = ["cwd", "working_directory", "repo_path", "project_path", "workspace"];

export function parseJsonLine(line: string, filePath?: string, lineNumber?: number): ParseResult {
  const trimmed = line.trim();
  if (!trimmed) {
    return { events: [], diagnostics: [] };
  }

  try {
    return parseUnknownEvent(JSON.parse(trimmed), hashRawEventLine(trimmed), filePath, lineNumber);
  } catch {
    return {
      events: [],
      diagnostics: [
        {
          severity: "warning",
          filePath,
          lineNumber,
          message: "Skipped malformed JSON line.",
        },
      ],
    };
  }
}

export function parseJsonDocument(content: string, filePath?: string): ParseResult {
  try {
    const parsed = JSON.parse(content);
    const values = Array.isArray(parsed) ? parsed : [parsed];
    return values.reduce<ParseResult>(
      (acc, value, index) => {
        const rawHash = hashRawEventLine(JSON.stringify(value));
        const result = parseUnknownEvent(value, rawHash, filePath, index + 1);
        acc.events.push(...result.events);
        acc.diagnostics.push(...result.diagnostics);
        return acc;
      },
      { events: [], diagnostics: [] },
    );
  } catch {
    return {
      events: [],
      diagnostics: [
        {
          severity: "warning",
          filePath,
          message: "Skipped malformed JSON document.",
        },
      ],
    };
  }
}

export function parseUnknownEvent(value: unknown, rawEventHash: string, filePath?: string, lineNumber?: number): ParseResult {
  const diagnostics: ParseDiagnostic[] = [];
  if (!isObject(value)) {
    return {
      events: [],
      diagnostics: [
        {
          severity: "warning",
          filePath,
          lineNumber,
          message: "Skipped non-object event.",
        },
      ],
    };
  }

  const externalSessionId = firstString(value, SESSION_ID_PATHS);
  if (!externalSessionId) {
    diagnostics.push({
      severity: "warning",
      filePath,
      lineNumber,
      message: "Skipped event without a session identifier.",
    });
    return { events: [], diagnostics };
  }

  const timestamp = extractTimestamp(value);
  if (!timestamp) {
    diagnostics.push({
      severity: "info",
      filePath,
      lineNumber,
      message: "Event did not include a parseable timestamp.",
    });
  }

  const role = extractRole(value);
  const toolNames = extractToolNames(value);
  const projectPath = firstString(value, PROJECT_PATHS);
  const inputTokens = firstNumber(value, [
    "input_tokens",
    "prompt_tokens",
    "usage.input_tokens",
    "usage.prompt_tokens",
    "response.usage.input_tokens",
    "response.usage.prompt_tokens",
  ]);
  const cachedInputTokens = firstNumber(value, [
    "cached_input_tokens",
    "input_cached_tokens",
    "prompt_tokens_details.cached_tokens",
    "usage.prompt_tokens_details.cached_tokens",
    "response.usage.prompt_tokens_details.cached_tokens",
  ]);
  const outputTokens = firstNumber(value, [
    "output_tokens",
    "completion_tokens",
    "usage.output_tokens",
    "usage.completion_tokens",
    "response.usage.output_tokens",
    "response.usage.completion_tokens",
  ]);
  const reasoningTokens = firstNumber(value, [
    "reasoning_tokens",
    "output_reasoning_tokens",
    "completion_tokens_details.reasoning_tokens",
    "usage.completion_tokens_details.reasoning_tokens",
    "response.usage.completion_tokens_details.reasoning_tokens",
  ]);
  const explicitTotal = firstNumber(value, [
    "total_tokens",
    "usage.total_tokens",
    "response.usage.total_tokens",
  ]);
  const calculatedTotal = inputTokens + cachedInputTokens + outputTokens + reasoningTokens;

  const event: ParsedEvent = {
    externalSessionId,
    timestamp,
    model: firstString(value, MODEL_PATHS),
    provider: firstString(value, PROVIDER_PATHS),
    role,
    eventType: extractEventType(value, role, toolNames.length),
    toolName: toolNames[0] ?? null,
    toolCallCount: toolNames.length,
    projectPath,
    projectName: basenameFromPath(projectPath),
    inputTokens,
    cachedInputTokens,
    outputTokens,
    reasoningTokens,
    totalTokens: explicitTotal || calculatedTotal,
    rawEventHash,
  };

  return { events: [event], diagnostics };
}
