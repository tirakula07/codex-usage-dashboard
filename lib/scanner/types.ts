import type { ParsedEvent, ParseDiagnostic } from "@/lib/parser";

export type ScannerDiagnostic = ParseDiagnostic;

export type ScanOptions = {
  customPaths?: string[];
  maxFileBytes?: number;
};

export type ScannedFile = {
  filePath: string;
  events: ParsedEvent[];
  diagnostics: ScannerDiagnostic[];
};

export type ScanResult = {
  roots: string[];
  files: ScannedFile[];
  diagnostics: ScannerDiagnostic[];
};
