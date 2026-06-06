export type OpenAICostConnectorStatus = {
  status: "not_configured" | "disabled";
  message: string;
};

export type OpenAICostSyncResult = OpenAICostConnectorStatus;
