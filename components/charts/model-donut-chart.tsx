"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { ChartCard } from "./chart-card";
import { DarkTooltip } from "./tooltips";
import type { ModelRow } from "@/components/dashboard/types";

const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

export function ModelDonutChart({ data }: { data: ModelRow[] }) {
  const dominant = data[0]?.model ?? "No model";
  return (
    <ChartCard title="Model Distribution" description="Share by token volume." className="lg:col-span-4">
      <div className="grid min-h-64 grid-cols-1 items-center gap-4 md:grid-cols-[1fr_0.8fr]">
        <div className="relative h-60">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="totalTokens" nameKey="model" innerRadius={62} outerRadius={92} paddingAngle={3} animationDuration={950}>
                {data.map((entry, index) => (
                  <Cell key={entry.model} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<DarkTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-xs text-muted-foreground">Dominant</span>
            <span className="max-w-28 truncate text-sm font-semibold text-foreground">{dominant}</span>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          {data.slice(0, 5).map((row, index) => (
            <div key={row.model} className="flex items-center justify-between gap-3 text-xs">
              <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
                <span className="size-2 rounded-full" style={{ background: COLORS[index % COLORS.length] }} />
                <span className="truncate">{row.model}</span>
              </span>
              <span className="font-medium text-foreground">{row.sessions}</span>
            </div>
          ))}
        </div>
      </div>
    </ChartCard>
  );
}
