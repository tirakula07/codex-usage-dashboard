import pricingConfig from "@/config/pricing.json";
import type { PriceableUsage, PricingConfig } from "./types";

const pricing = pricingConfig as PricingConfig;

export function getModelPricing(model: string | null) {
  if (!model) {
    return null;
  }
  return pricing.models[model] ?? null;
}

export function estimateCostUsd(usage: PriceableUsage) {
  const modelPricing = getModelPricing(usage.model);
  if (!modelPricing) {
    return null;
  }

  const input = (usage.inputTokens / 1_000_000) * modelPricing.input_per_million;
  const cached = (usage.cachedInputTokens / 1_000_000) * modelPricing.cached_input_per_million;
  const output = (usage.outputTokens / 1_000_000) * modelPricing.output_per_million;
  const reasoning = (usage.reasoningTokens / 1_000_000) * (modelPricing.reasoning_per_million ?? modelPricing.output_per_million);
  return Number((input + cached + output + reasoning).toFixed(6));
}

export function getPricingConfig() {
  return pricing;
}
