import { formatDistanceToNowStrict, intervalToDuration } from "date-fns";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parseDate(value: string | null) {
  if (!value) {
    return null;
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function pad2(value: number) {
  return value.toString().padStart(2, "0");
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value);
}

export function formatCompact(value: number) {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: value >= 1_000_000 ? 2 : 1,
  }).format(value);
}

export function formatUsd(value: number | null) {
  if (value === null) {
    return "Unknown pricing";
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: value > 10 ? 2 : 4,
    maximumFractionDigits: value > 10 ? 2 : 4,
  }).format(value);
}

export function formatDate(value: string | null) {
  const date = parseDate(value);
  if (!date) {
    return "Unknown";
  }
  const month = MONTHS[date.getUTCMonth()] ?? "Unknown";
  const hour24 = date.getUTCHours();
  const hour12 = hour24 % 12 || 12;
  const suffix = hour24 >= 12 ? "PM" : "AM";
  return `${month} ${date.getUTCDate()} at ${pad2(hour12)}:${pad2(date.getUTCMinutes())} ${suffix}`;
}

export function formatRelative(value: string | null) {
  const date = parseDate(value);
  if (!date) {
    return "Never synced";
  }
  return `${formatDistanceToNowStrict(date)} ago`;
}

export function formatDuration(start: string | null, end: string | null) {
  const startDate = parseDate(start);
  const endDate = parseDate(end);
  if (!startDate || !endDate) {
    return "Unknown";
  }
  const duration = intervalToDuration({ start: startDate, end: endDate });
  if (duration.hours) {
    return `${duration.hours}h ${duration.minutes ?? 0}m`;
  }
  if (duration.minutes) {
    return `${duration.minutes}m`;
  }
  return `${duration.seconds ?? 0}s`;
}
