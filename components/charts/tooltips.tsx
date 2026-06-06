import { formatCompact, formatUsd } from "@/components/dashboard/format";

type TooltipProps = {
  active?: boolean;
  label?: string;
  payload?: Array<{
    name?: string;
    value?: number | null;
    color?: string;
  }>;
};

export function DarkTooltip({ active, label, payload }: TooltipProps) {
  if (!active || !payload?.length) {
    return null;
  }
  return (
    <div className="rounded-md border border-card-border bg-background/95 p-3 text-xs shadow-glow">
      <p className="mb-2 font-medium text-foreground">{label}</p>
      <div className="flex flex-col gap-1">
        {payload.map((item) => (
          <div key={item.name} className="flex items-center justify-between gap-5 text-muted-foreground">
            <span className="flex items-center gap-2">
              <span className="size-2 rounded-full" style={{ background: item.color }} />
              {item.name}
            </span>
            <span className="font-medium text-foreground">{formatCompact(Number(item.value ?? 0))}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CostTooltip({ active, label, payload }: TooltipProps) {
  if (!active || !payload?.length) {
    return null;
  }
  const value = payload[0]?.value ?? null;
  return (
    <div className="rounded-md border border-card-border bg-background/95 p-3 text-xs shadow-glow">
      <p className="mb-1 font-medium text-foreground">{label}</p>
      <p className="text-muted-foreground">Estimated local cost: <span className="text-foreground">{formatUsd(value)}</span></p>
    </div>
  );
}
