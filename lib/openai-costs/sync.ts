import { getOpenAIAdminKeyConfigured } from "./client";
import type { OpenAICostConnectorStatus, OpenAICostSyncResult } from "./types";

export function getOpenAICostConnectorStatus(): OpenAICostConnectorStatus {
  if (!getOpenAIAdminKeyConfigured()) {
    return {
      status: "not_configured",
      message: "OpenAI API cost connector is not configured.",
    };
  }

  return {
    status: "disabled",
    message: "OpenAI API cost connector skeleton exists but Phase 5 is not implemented.",
  };
}

export async function syncOpenAICosts(): Promise<OpenAICostSyncResult> {
  return getOpenAICostConnectorStatus();
}
