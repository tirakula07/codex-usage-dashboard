import type { ParsedEvent } from "@/lib/parser";

export type SessionAggregate = {
  id?: string;
  externalSessionId: string;
  sourceId?: string;
  projectPath: string | null;
  projectName: string | null;
  repoName: string | null;
  startedAt: string | null;
  endedAt: string | null;
  model: string | null;
  provider: string | null;
  userMessageCount: number;
  assistantMessageCount: number;
  toolCallCount: number;
  inputTokens: number;
  cachedInputTokens: number;
  outputTokens: number;
  reasoningTokens: number;
  totalTokens: number;
  estimatedCostUsd: number | null;
};

export type DailyMetric = {
  day: string;
  sessionsCount: number;
  projectsCount: number;
  userMessages: number;
  assistantMessages: number;
  toolCalls: number;
  inputTokens: number;
  cachedInputTokens: number;
  outputTokens: number;
  reasoningTokens: number;
  totalTokens: number;
  estimatedCostUsd: number | null;
};

export type Streaks = {
  currentStreak: number;
  longestStreak: number;
};

export type EventLike = ParsedEvent;
