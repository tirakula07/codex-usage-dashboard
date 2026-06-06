"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartCard } from "./chart-card";
import { DarkTooltip } from "./tooltips";
import type { DailyMetricRow } from "@/components/dashboard/types";

export function TokenFlowChart({ data }: { data: DailyMetricRow[] }) {
  return (
    <ChartCard
      title="Token Flow"
      description="Stacked input, cached input, output, and reasoning tokens."
      className="lg:col-span-5"
    >
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="inputGradient" x1="0" x2="0" y1="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.52} />
                <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0.04} />
              </linearGradient>
              <linearGradient id="cachedGradient" x1="0" x2="0" y1="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--chart-3))" stopOpacity={0.44} />
                <stop offset="95%" stopColor="hsl(var(--chart-3))" stopOpacity={0.04} />
              </linearGradient>
              <linearGradient id="outputGradient" x1="0" x2="0" y1="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.48} />
                <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0.04} />
              </linearGradient>
              <linearGradient id="reasoningGradient" x1="0" x2="0" y1="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--chart-5))" stopOpacity={0.42} />
                <stop offset="95%" stopColor="hsl(var(--chart-5))" stopOpacity={0.04} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="hsl(var(--card-border))" strokeOpacity={0.45} vertical={false} />
            <XAxis dataKey="day" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={24} />
            <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} tickLine={false} axisLine={false} />
            <Tooltip content={<DarkTooltip />} />
            <Area type="monotone" dataKey="inputTokens" name="Input" stackId="tokens" stroke="hsl(var(--chart-1))" fill="url(#inputGradient)" animationDuration={900} />
            <Area type="monotone" dataKey="cachedInputTokens" name="Cached input" stackId="tokens" stroke="hsl(var(--chart-3))" fill="url(#cachedGradient)" animationDuration={950} />
            <Area type="monotone" dataKey="outputTokens" name="Output" stackId="tokens" stroke="hsl(var(--chart-2))" fill="url(#outputGradient)" animationDuration={1050} />
            <Area type="monotone" dataKey="reasoningTokens" name="Reasoning" stackId="tokens" stroke="hsl(var(--chart-5))" fill="url(#reasoningGradient)" animationDuration={1100} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
