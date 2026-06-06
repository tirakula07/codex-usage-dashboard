export type ModelPricing = {
  input_per_million: number;
  cached_input_per_million: number;
  output_per_million: number;
  reasoning_per_million?: number;
};

export type PricingConfig = {
  currency: "USD";
  models: Record<string, ModelPricing>;
};

export type PriceableUsage = {
  model: string | null;
  inputTokens: number;
  cachedInputTokens: number;
  outputTokens: number;
  reasoningTokens: number;
};
