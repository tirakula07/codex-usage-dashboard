"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { EmptyState } from "@/components/ui/empty";
import { ChartCard } from "./chart-card";
import { DarkTooltip } from "./tooltips";
import type { ToolRow } from "@/components/dashboard/types";

export function ToolDistributionChart({ data }: { data: ToolRow[] }) {
  if (data.length === 0) {
    return (
      <ChartCard title="Tool Call Distribution" description="No tool calls found in parsed local events." className="lg:col-span-4">
        <EmptyState title="No tool calls" description="Run local sync or import fixtures with tool-call events to populate this panel." />
      </ChartCard>
    );
  }

  return (
    <ChartCard title="Tool Call Distribution" description="Top local tool invocations by count." className="lg:col-span-4">
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 24 }}>
            <CartesianGrid stroke="hsl(var(--card-border))" strokeOpacity={0.45} horizontal={false} />
            <XAxis type="number" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} tickLine={false} axisLine={false} />
            <YAxis type="category" dataKey="toolName" width={110} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} tickLine={false} axisLine={false} />
            <Tooltip content={<DarkTooltip />} cursor={{ fill: "hsl(var(--foreground) / 0.04)" }} />
            <Bar dataKey="calls" name="Calls" fill="hsl(var(--chart-3))" radius={[0, 4, 4, 0]} animationDuration={850} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
