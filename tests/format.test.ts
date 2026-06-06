import { describe, expect, it, vi } from "vitest";
import { formatDate, formatDuration, formatRelative } from "../components/dashboard/format";

describe("dashboard formatting", () => {
  it("formats dates deterministically without locale punctuation drift", () => {
    expect(formatDate("2026-06-02T21:20:00.000Z")).toBe("Jun 2 at 09:20 PM");
    expect(formatDate("2026-06-02T05:04:00.000Z")).toBe("Jun 2 at 05:04 AM");
    expect(formatDate(null)).toBe("Unknown");
  });

  it("formats durations safely", () => {
    expect(formatDuration("2026-06-02T21:20:00.000Z", "2026-06-02T21:25:10.000Z")).toBe("5m");
    expect(formatDuration("bad", "2026-06-02T21:25:10.000Z")).toBe("Unknown");
  });

  it("formats relative time from a fixed clock", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-04T21:20:00.000Z"));
    expect(formatRelative("2026-06-04T19:20:00.000Z")).toBe("2 hours ago");
    vi.useRealTimers();
  });
});
