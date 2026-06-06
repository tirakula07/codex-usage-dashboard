import { formatISO, startOfDay, subDays } from "date-fns";

export type MetricsRange = "7d" | "30d" | "90d" | "all";

export function parseRange(value: string | null): MetricsRange {
  if (value === "7d" || value === "30d" || value === "90d" || value === "all") {
    return value;
  }
  return "30d";
}

export function getRangeStart(range: MetricsRange) {
  if (range === "all") {
    return null;
  }
  const days = range === "7d" ? 7 : range === "30d" ? 30 : 90;
  return formatISO(startOfDay(subDays(new Date(), days - 1)));
}
