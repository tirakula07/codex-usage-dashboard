"use client";

import { eachDayOfInterval, formatISO, parseISO, startOfDay, subDays } from "date-fns";
import { ChartCard } from "@/components/charts/chart-card";
import type { DailyMetricRow, SummaryMetrics } from "./types";
import { cn } from "@/lib/utils";

export function UsageHeatmap({ data, summary }: { data: DailyMetricRow[]; summary: SummaryMetrics }) {
  const byDay = new Map(data.map((row) => [row.day, row]));
  const days = eachDayOfInterval({
    start: subDays(startOfDay(new Date()), 89),
    end: startOfDay(new Date()),
  }).map((day) => formatISO(day, { representation: "date" }));
  const max = Math.max(1, ...data.map((row) => row.totalTokens));

  return (
    <ChartCard title="Usage Heatmap" description={`Current streak: ${summary.currentStreak}d · Longest: ${summary.longestStreak}d`} className="lg:col-span-4">
      <div className="grid grid-flow-col grid-rows-7 gap-1 overflow-x-auto pb-2">
        {days.map((day) => {
          const row = byDay.get(day);
          const intensity = row ? Math.ceil(((row.totalTokens || row.sessionsCount) / max) * 4) : 0;
          return (
            <div
              key={day}
              title={`${day}: ${row?.sessionsCount ?? 0} sessions, ${row?.totalTokens ?? 0} tokens`}
              className={cn(
                "size-3 rounded-[3px] border border-card-border bg-muted transition-transform hover:scale-125",
                intensity === 1 && "bg-accent-cyan/25",
                intensity === 2 && "bg-accent-cyan/45",
                intensity === 3 && "bg-accent-violet/55",
                intensity >= 4 && "bg-accent-emerald/70",
                summary.currentStreak > 0 && day >= formatISO(subDays(new Date(), summary.currentStreak), { representation: "date" }) && "ring-1 ring-accent-emerald/60",
              )}
            />
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
        <span>{days[0] ? parseISO(days[0]).toLocaleDateString() : ""}</span>
        <span>90 day local activity</span>
        <span>Today</span>
      </div>
    </ChartCard>
  );
}
