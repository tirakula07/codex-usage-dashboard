import type { Dirent } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { parseJsonDocument, parseJsonLine } from "@/lib/parser";
import { detectCodexRoots } from "./paths";
import type { ScanOptions, ScanResult, ScannedFile, ScannerDiagnostic } from "./types";

const IGNORE_DIRS = new Set(["node_modules", ".git", "dist", "build", ".next", "coverage", ".turbo", "vendor"]);
const PRIORITY_TERMS = ["session", "sessions", "history", "transcript", "rollout", "trace", "logs", "codex"];

function isCandidateFile(filePath: string) {
  const ext = path.extname(filePath).toLowerCase();
  return ext === ".jsonl" || ext === ".json" || ext === ".log";
}

function priorityScore(filePath: string) {
  const lower = filePath.toLowerCase();
  return PRIORITY_TERMS.reduce((score, term) => score + (lower.includes(term) ? 1 : 0), 0);
}

async function safeStat(filePath: string) {
  try {
    return await fs.stat(filePath);
  } catch {
    return null;
  }
}

async function walkDirectory(root: string, diagnostics: ScannerDiagnostic[]) {
  const files: string[] = [];
  const stat = await safeStat(root);
  if (!stat) {
    diagnostics.push({
      severity: "info",
      filePath: root,
      message: "Codex data path was not found.",
    });
    return files;
  }

  if (stat.isFile()) {
    return isCandidateFile(root) ? [root] : [];
  }

  if (!stat.isDirectory()) {
    return files;
  }

  async function visit(directory: string) {
    let entries: Dirent[];
    try {
      entries = await fs.readdir(directory, { withFileTypes: true });
    } catch {
      diagnostics.push({
        severity: "warning",
        filePath: directory,
        message: "Could not read directory.",
      });
      return;
    }

    for (const entry of entries) {
      if (entry.isDirectory()) {
        const entryName = String(entry.name);
        if (!IGNORE_DIRS.has(entryName)) {
          await visit(path.join(directory, entryName));
        }
      } else if (entry.isFile()) {
        const filePath = path.join(directory, String(entry.name));
        if (isCandidateFile(filePath)) {
          files.push(filePath);
        }
      }
    }
  }

  await visit(root);
  return files.sort((a, b) => priorityScore(b) - priorityScore(a) || a.localeCompare(b));
}

function containsJsonLine(content: string) {
  let inspected = 0;
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) {
      continue;
    }
    inspected += 1;
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed === "object") {
        return true;
      }
    } catch {
      // Keep inspecting a few lines before rejecting log files.
    }
    if (inspected >= 25) {
      return false;
    }
  }
  return false;
}

export async function scanFile(filePath: string, maxFileBytes = 8_000_000): Promise<ScannedFile> {
  const diagnostics: ScannerDiagnostic[] = [];
  const stat = await safeStat(filePath);
  if (!stat) {
    return {
      filePath,
      events: [],
      diagnostics: [{ severity: "warning", filePath, message: "Skipped missing file." }],
    };
  }

  if (stat.size > maxFileBytes) {
    return {
      filePath,
      events: [],
      diagnostics: [{ severity: "warning", filePath, message: "Skipped file larger than local scanner limit." }],
    };
  }

  let content = "";
  try {
    content = await fs.readFile(filePath, "utf8");
  } catch {
    return {
      filePath,
      events: [],
      diagnostics: [{ severity: "warning", filePath, message: "Could not read file." }],
    };
  }

  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".json") {
    const parsed = parseJsonDocument(content, filePath);
    return { filePath, events: parsed.events, diagnostics: parsed.diagnostics };
  }

  if (ext === ".log" && !containsJsonLine(content)) {
    return {
      filePath,
      events: [],
      diagnostics: [{ severity: "info", filePath, message: "Skipped log file without JSON lines." }],
    };
  }

  const events = [];
  for (const [index, line] of content.split(/\r?\n/).entries()) {
    const parsed = parseJsonLine(line, filePath, index + 1);
    events.push(...parsed.events);
    diagnostics.push(...parsed.diagnostics);
  }

  return { filePath, events, diagnostics };
}

export async function scanCodexLogs(options: ScanOptions = {}): Promise<ScanResult> {
  const diagnostics: ScannerDiagnostic[] = [];
  const roots = detectCodexRoots(options.customPaths);
  const candidateFiles = new Set<string>();

  for (const root of roots) {
    const files = await walkDirectory(root, diagnostics);
    for (const filePath of files) {
      candidateFiles.add(filePath);
    }
  }

  const files: ScannedFile[] = [];
  for (const filePath of [...candidateFiles].sort((a, b) => priorityScore(b) - priorityScore(a) || a.localeCompare(b))) {
    const scanned = await scanFile(filePath, options.maxFileBytes);
    files.push(scanned);
    diagnostics.push(...scanned.diagnostics);
  }

  return { roots, files, diagnostics };
}
