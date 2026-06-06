import { describe, expect, it } from "vitest";
import { aggregateDailyMetrics, aggregateSessions, calculateStreaks } from "../lib/metrics";
import type { ParsedEvent } from "../lib/parser";

const event = (overrides: Partial<ParsedEvent>): ParsedEvent => ({
  externalSessionId: "s1",
  timestamp: "2026-05-01T10:00:00.000Z",
  model: "gpt-5-codex",
  provider: "openai",
  role: "assistant",
  eventType: "assistant_message",
  toolName: null,
  toolCallCount: 0,
  projectPath: "/tmp/project-a",
  projectName: "project-a",
  inputTokens: 10,
  cachedInputTokens: 5,
  outputTokens: 20,
  reasoningTokens: 2,
  totalTokens: 37,
  rawEventHash: Math.random().toString(),
  ...overrides,
});

describe("metrics", () => {
  it("aggregates sessions and daily buckets", () => {
    const sessions = aggregateSessions([
      event({ role: "user", outputTokens: 0, totalTokens: 15 }),
      event({ role: "assistant" }),
      event({ externalSessionId: "s2", timestamp: "2026-05-02T10:00:00.000Z", toolName: "exec", toolCallCount: 1 }),
    ]);
    expect(sessions).toHaveLength(2);
    expect(sessions[0]?.userMessageCount).toBe(1);
    expect(sessions[0]?.assistantMessageCount).toBe(1);

    const daily = aggregateDailyMetrics(sessions);
    expect(daily).toHaveLength(2);
    expect(daily[0]?.sessionsCount).toBe(1);
    expect(daily[1]?.toolCalls).toBe(1);
  });

  it("calculates current and longest streaks", () => {
    const streaks = calculateStreaks(["2026-05-01", "2026-05-02", "2026-05-04", "2026-05-05"], new Date("2026-05-06T12:00:00Z"));
    expect(streaks.currentStreak).toBe(2);
    expect(streaks.longestStreak).toBe(2);
  });
});
