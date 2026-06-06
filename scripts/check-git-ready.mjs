import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const allowedFiles = new Set([".env.example"]);
const allowedJsonlRoots = ["fixtures/"];
const allowedSecretExampleFiles = new Set(["tests/privacy.test.ts"]);

const forbiddenPathRules = [
  { pattern: /(^|\/)(data|backups|\.next|node_modules|dist|build|coverage|\.turbo|out|\.codex)(\/|$)/, reason: "local-only directory" },
  { pattern: /\.(sqlite|db)(-(shm|wal))?$/i, reason: "SQLite database artifact" },
  { pattern: /(^|\/)\.env($|\.)/, reason: "environment file", allow: (file) => allowedFiles.has(file) },
  { pattern: /\.(pem|key|p12|pfx|crt|cer)$/i, reason: "private key or certificate material" },
  { pattern: /(^|\/)id_(rsa|ed25519)/i, reason: "SSH private key material" },
  { pattern: /\.log$/i, reason: "raw log file" },
  {
    pattern: /\.jsonl$/i,
    reason: "JSONL logs are only allowed in fixtures/",
    allow: (file) => allowedJsonlRoots.some((root) => file.startsWith(root)),
  },
  { pattern: /(^|\/)(screenshots?|previews?)(\/|$)/i, reason: "local screenshot or preview artifact" },
  { pattern: /\.(screenshot|preview)\.(png|jpe?g|webp|gif)$/i, reason: "local screenshot or preview artifact" },
];

const secretContentRules = [
  { pattern: /\bsk-[A-Za-z0-9_-]{20,}\b/, reason: "OpenAI-like API key" },
  { pattern: /\bBearer\s+[A-Za-z0-9._~+/=-]{20,}\b/i, reason: "Bearer token" },
  { pattern: /-----BEGIN (RSA |EC |OPENSSH |)?PRIVATE KEY-----/, reason: "private key block" },
  { pattern: /\b(OPENAI_ADMIN_KEY|DASHBOARD_PASSWORD|SESSION_SECRET|OIDC_CLIENT_SECRET)=([^\s'"]{8,})/i, reason: "non-placeholder secret env assignment" },
];

function gitCandidateFiles() {
  const output = execSync("git ls-files --cached --others --exclude-standard", {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  return output.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
}

function isProbablyBinary(filePath) {
  const handle = fs.openSync(filePath, "r");
  try {
    const buffer = Buffer.alloc(1024);
    const bytesRead = fs.readSync(handle, buffer, 0, buffer.length, 0);
    return buffer.subarray(0, bytesRead).includes(0);
  } finally {
    fs.closeSync(handle);
  }
}

function scanPath(file) {
  const findings = [];
  for (const rule of forbiddenPathRules) {
    if (rule.pattern.test(file) && !rule.allow?.(file)) {
      findings.push({ file, reason: rule.reason });
    }
  }
  return findings;
}

function scanContent(file) {
  const absolutePath = path.join(process.cwd(), file);
  if (
    allowedSecretExampleFiles.has(file) ||
    !fs.existsSync(absolutePath) ||
    fs.statSync(absolutePath).size > 1_000_000 ||
    isProbablyBinary(absolutePath)
  ) {
    return [];
  }

  const content = fs.readFileSync(absolutePath, "utf8");
  const findings = [];
  for (const rule of secretContentRules) {
    if (rule.pattern.test(content)) {
      findings.push({ file, reason: rule.reason });
    }
  }
  return findings;
}

const files = gitCandidateFiles();
const findings = files.flatMap((file) => [...scanPath(file), ...scanContent(file)]);

if (findings.length > 0) {
  console.error("Git readiness check failed. These commit candidates look private or unsafe:");
  for (const finding of findings) {
    console.error(`- ${finding.file}: ${finding.reason}`);
  }
  console.error("\nFix .gitignore or remove the file from Git candidates before committing.");
  process.exit(1);
}

console.log(
  JSON.stringify(
    {
      status: "ok",
      checkedFiles: files.length,
      message: "No local DBs, backups, env files, raw logs, keys, or obvious secrets found in Git candidates.",
    },
    null,
    2,
  ),
);
