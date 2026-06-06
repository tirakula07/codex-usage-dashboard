export type RangeKey = "7d" | "30d" | "90d" | "all";

export type SummaryMetrics = {
  totalSessions: number;
  totalProjects: number;
  activeDays: number;
  currentStreak: number;
  longestStreak: number;
  totalUserMessages: number;
  totalAssistantMessages: number;
  totalToolCalls: number;
  totalInputTokens: number;
  totalCachedInputTokens: number;
  totalOutputTokens: number;
  totalReasoningTokens: number;
  totalTokens: number;
  estimatedCostUsd: number | null;
  unknownPricingSessions: number;
  lastSyncedAt: string | null;
  diagnosticsCount: number;
  range: RangeKey;
};

export type DailyMetricRow = {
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

export type ProjectRow = {
  projectName: string;
  projectPath: string;
  sessions: number;
  activeDays: number;
  totalTokens: number;
  assistantMessages: number;
  toolCalls: number;
  estimatedCostUsd: number | null;
  lastActive: string | null;
  sparkline: Array<{ day: string; value: number }>;
};

export type ModelRow = {
  model: string;
  sessions: number;
  totalTokens: number;
  estimatedCostUsd: number | null;
};

export type ToolRow = {
  toolName: string;
  calls: number;
};

export type SessionRow = {
  id: string;
  project: string;
  startedAt: string | null;
  endedAt: string | null;
  model: string | null;
  userMessages: number;
  assistantMessages: number;
  toolCalls: number;
  totalTokens: number;
  estimatedCostUsd: number | null;
};

export type DiagnosticRow = {
  id: string;
  sourceId: string | null;
  filePath: string | null;
  severity: "info" | "warning" | "error";
  message: string;
  count: number;
  firstLine: number | null;
  lastLine: number | null;
  createdAt: string;
  lastSeenAt: string;
};

export type DashboardData = {
  summary: SummaryMetrics;
  daily: DailyMetricRow[];
  projects: ProjectRow[];
  models: ModelRow[];
  tools: ToolRow[];
  sessions: SessionRow[];
  diagnostics: DiagnosticRow[];
};
