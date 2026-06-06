import { SettingsPanel } from "@/components/settings/settings-panel";
import { getSqlite } from "@/lib/db/client";
import { getSettings } from "@/lib/db/settings";
import { detectCodexRoots } from "@/lib/scanner";
import { getPricingConfig } from "@/lib/pricing";
import { getOpenAICostConnectorStatus } from "@/lib/openai-costs";
import { getAuthMode } from "@/lib/auth/mode";
import { getOidcConfig } from "@/lib/auth/oidc-config";
import { getSessionSecret, isDashboardPasswordConfigured } from "@/lib/auth/password";
import fs from "node:fs/promises";

export const dynamic = "force-dynamic";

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

export default async function SettingsPage() {
  const settings = getSettings(getSqlite());
  return (
    <SettingsPanel
      initial={{
        settings,
        detectedPaths: await detectedPaths(settings.customPaths),
        pricing: getPricingConfig(),
        openaiCostConnector: getOpenAICostConnectorStatus(),
        auth: {
          mode: getAuthMode(),
          passwordConfigured: isDashboardPasswordConfigured(),
          oidcConfigured: getOidcConfig() !== null && getSessionSecret() !== null,
        },
      }}
    />
  );
}
