"use client";

import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartCard } from "./chart-card";
import { DarkTooltip } from "./tooltips";
import type { DailyMetricRow } from "@/components/dashboard/types";

export function DailyActivityChart({ data }: { data: DailyMetricRow[] }) {
  return (
    <ChartCard
      title="Daily Activity"
      description="Assistant messages, user messages, and distinct sessions per day."
      className="lg:col-span-7"
    >
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data}>
            <CartesianGrid stroke="hsl(var(--card-border))" strokeOpacity={0.45} vertical={false} />
            <XAxis dataKey="day" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={24} />
            <YAxis yAxisId="messages" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} tickLine={false} axisLine={false} />
            <YAxis yAxisId="sessions" orientation="right" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} tickLine={false} axisLine={false} />
            <Tooltip content={<DarkTooltip />} cursor={{ fill: "hsl(var(--foreground) / 0.04)" }} />
            <Legend wrapperStyle={{ color: "hsl(var(--muted-foreground))", fontSize: 12 }} />
            <Bar yAxisId="messages" dataKey="assistantMessages" name="Assistant messages" fill="hsl(var(--chart-2))" fillOpacity={0.62} radius={[3, 3, 0, 0]} animationDuration={900} />
            <Line yAxisId="messages" type="monotone" dataKey="userMessages" name="User messages" stroke="hsl(var(--chart-4))" strokeWidth={2} dot={false} activeDot={{ r: 5 }} animationDuration={1000} />
            <Line yAxisId="sessions" type="monotone" dataKey="sessionsCount" name="Sessions" stroke="hsl(var(--chart-1))" strokeWidth={2.4} dot={false} activeDot={{ r: 5 }} animationDuration={1100} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
