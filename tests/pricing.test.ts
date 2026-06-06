import { describe, expect, it } from "vitest";
import { estimateCostUsd } from "../lib/pricing";

describe("pricing", () => {
  it("estimates known model pricing from config", () => {
    const cost = estimateCostUsd({
      model: "gpt-5-codex",
      inputTokens: 1_000_000,
      cachedInputTokens: 1_000_000,
      outputTokens: 1_000_000,
      reasoningTokens: 0,
    });
    expect(cost).toBeGreaterThan(0);
  });

  it("returns null for unknown model pricing", () => {
    expect(
      estimateCostUsd({
        model: "unknown",
        inputTokens: 1_000_000,
        cachedInputTokens: 0,
        outputTokens: 0,
        reasoningTokens: 0,
      }),
    ).toBeNull();
  });
});
