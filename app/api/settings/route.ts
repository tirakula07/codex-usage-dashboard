import fs from "node:fs/promises";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { csrfFailureResponse, validateCsrfRequest } from "@/lib/auth/request";
import { getAuthMode } from "@/lib/auth/mode";
import { getOidcConfig } from "@/lib/auth/oidc-config";
import { getSessionSecret, isDashboardPasswordConfigured } from "@/lib/auth/password";
import { getSqlite } from "@/lib/db/client";
import { getSettings, saveSettings } from "@/lib/db/settings";
import { detectCodexRoots } from "@/lib/scanner";
import { getPricingConfig } from "@/lib/pricing";
import { getOpenAICostConnectorStatus } from "@/lib/openai-costs/sync";

const settingsSchema = z.object({
  customPaths: z.array(z.string().min(1)).optional(),
  contentIndexingEnabled: z.boolean().optional(),
  action: z.enum(["clear-db", "rebuild-index"]).optional(),
});

async function detectedPaths(customPaths: string[]) {
  const paths = detectCodexRoots(customPaths);
  return Promise.all(
    paths.map(async (path) => {
      try {
        const stat = await fs.stat(path);
        return { path, exists: true, type: stat.isDirectory() ? "directory" : "file" };
      } catch {
        return { path, exists: false, type: "missing" };
      }
    }),
  );
}

export async function GET() {
  const sqlite = getSqlite();
  const settings = getSettings(sqlite);
  return NextResponse.json({
    settings,
    detectedPaths: await detectedPaths(settings.customPaths),
    pricing: getPricingConfig(),
    openaiCostConnector: getOpenAICostConnectorStatus(),
    auth: {
      mode: getAuthMode(),
      passwordConfigured: isDashboardPasswordConfigured(),
      oidcConfigured: getOidcConfig() !== null && getSessionSecret() !== null,
    },
  });
}

export async function POST(request: NextRequest) {
  if (!validateCsrfRequest(request)) {
    return csrfFailureResponse();
  }
  const body = settingsSchema.parse(await request.json());
  const sqlite = getSqlite();
  if (body.action === "clear-db") {
    sqlite.exec(`
      DELETE FROM session_events;
      DELETE FROM sessions;
      DELETE FROM daily_metrics;
      DELETE FROM diagnostics;
      DELETE FROM sync_sources;
      DELETE FROM api_cost_buckets;
    `);
    return NextResponse.json({ status: "ok", action: "clear-db" });
  }

  if (body.action === "rebuild-index") {
    const { syncLocalCodexLogs } = await import("@/lib/scanner/sync-local");
    return NextResponse.json({ status: "ok", action: "rebuild-index", summary: await syncLocalCodexLogs() });
  }

  const settings = saveSettings(sqlite, body);
  return NextResponse.json({
    status: "ok",
    settings,
    detectedPaths: await detectedPaths(settings.customPaths),
    pricing: getPricingConfig(),
    openaiCostConnector: getOpenAICostConnectorStatus(),
    auth: {
      mode: getAuthMode(),
      passwordConfigured: isDashboardPasswordConfigured(),
      oidcConfigured: getOidcConfig() !== null && getSessionSecret() !== null,
    },
  });
}
