import { describe, expect, it } from "vitest";
import { basenameFromPath } from "../lib/parser/extractors";
import { parseJsonLine } from "../lib/parser/parser";

describe("parser", () => {
  it("handles malformed JSONL without crashing", () => {
    const result = parseJsonLine("not-json", "sample.jsonl", 1);
    expect(result.events).toHaveLength(0);
    expect(result.diagnostics[0]?.message).toContain("malformed");
  });

  it("extracts session id, timestamp, model, role, and token usage", () => {
    const result = parseJsonLine(
      JSON.stringify({
        conversation_id: "abc",
        created_at: "2026-05-01T10:00:00Z",
        response: {
          model: "gpt-5-codex",
          usage: {
            input_tokens: 100,
            output_tokens: 40,
            prompt_tokens_details: { cached_tokens: 20 },
            completion_tokens_details: { reasoning_tokens: 10 },
          },
        },
        message: { role: "assistant" },
      }),
    );
    expect(result.events[0]).toMatchObject({
      externalSessionId: "abc",
      model: "gpt-5-codex",
      role: "assistant",
      inputTokens: 100,
      cachedInputTokens: 20,
      outputTokens: 40,
      reasoningTokens: 10,
      totalTokens: 170,
    });
    expect(result.events[0]?.timestamp).toBe("2026-05-01T10:00:00.000Z");
  });

  it("extracts tool calls", () => {
    const result = parseJsonLine(
      JSON.stringify({
        session_id: "tool-session",
        timestamp: "2026-05-01T10:00:00Z",
        tool_calls: [{ function: { name: "exec_command" } }, { name: "apply_patch" }],
      }),
    );
    expect(result.events[0]?.toolName).toBe("exec_command");
    expect(result.events[0]?.toolCallCount).toBe(2);
  });

  it("extracts project names from paths", () => {
    expect(basenameFromPath("/Users/example/projects/codex-dashboard")).toBe("codex-dashboard");
    expect(basenameFromPath("C:\\Users\\example\\repo")).toBe("repo");
  });
});
