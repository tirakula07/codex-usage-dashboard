"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Badge } from "@/components/ui/badge";
import { ChartCard } from "./chart-card";
import { CostTooltip } from "./tooltips";
import type { DailyMetricRow, SummaryMetrics } from "@/components/dashboard/types";

export function EstimatedCostChart({ data, summary }: { data: DailyMetricRow[]; summary: SummaryMetrics }) {
  const hasKnownPricing = summary.estimatedCostUsd !== null;
  return (
    <ChartCard title="Estimated Cost" description="Local estimate from config/pricing.json; not official billing." className="lg:col-span-4">
      <div className="mb-3">
        <Badge variant={hasKnownPricing ? "warning" : "secondary"}>{hasKnownPricing ? "Estimated" : "Unknown pricing"}</Badge>
      </div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data.map((row) => ({ ...row, estimatedCostUsd: row.estimatedCostUsd ?? 0 }))}>
            <defs>
              <linearGradient id="costGradient" x1="0" x2="0" y1="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--chart-4))" stopOpacity={0.48} />
                <stop offset="95%" stopColor="hsl(var(--chart-4))" stopOpacity={0.04} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="hsl(var(--card-border))" strokeOpacity={0.45} vertical={false} />
            <XAxis dataKey="day" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={24} />
            <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} tickLine={false} axisLine={false} />
            <Tooltip content={<CostTooltip />} />
            <Area type="monotone" dataKey="estimatedCostUsd" name="Estimated USD" stroke="hsl(var(--chart-4))" fill="url(#costGradient)" strokeWidth={2.2} animationDuration={1000} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
