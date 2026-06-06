export type DiagnosticSeverity = "info" | "warning" | "error";

export type ParseDiagnostic = {
  severity: DiagnosticSeverity;
  filePath?: string;
  lineNumber?: number;
  message: string;
};

export type ParsedEvent = {
  externalSessionId: string;
  timestamp: string | null;
  model: string | null;
  provider: string | null;
  role: string | null;
  eventType: string;
  toolName: string | null;
  toolCallCount: number;
  projectPath: string | null;
  projectName: string | null;
  inputTokens: number;
  cachedInputTokens: number;
  outputTokens: number;
  reasoningTokens: number;
  totalTokens: number;
  rawEventHash: string;
};

export type ParseResult = {
  events: ParsedEvent[];
  diagnostics: ParseDiagnostic[];
};
