"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Activity, CheckCircle2, RotateCw, Settings, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatRelative } from "@/components/dashboard/format";
import type { RangeKey, SummaryMetrics } from "@/components/dashboard/types";
import { cn } from "@/lib/utils";

type TopBarProps = {
  summary: SummaryMetrics;
  range: RangeKey;
  onRangeChange: (range: RangeKey) => void;
  onSync: () => void;
  syncing: boolean;
  syncSuccess: boolean;
};

const ranges: Array<{ label: string; value: RangeKey }> = [
  { label: "7d", value: "7d" },
  { label: "30d", value: "30d" },
  { label: "90d", value: "90d" },
  { label: "All", value: "all" },
];

function LastSynced({ value }: { value: string | null }) {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  if (!value) {
    return <>Last synced never</>;
  }

  return <>Last synced {hydrated ? formatRelative(value) : formatDate(value)}</>;
}

export function TopBar({ summary, range, onRangeChange, onSync, syncing, syncSuccess }: TopBarProps) {
  const diagnosticsLabel =
    summary.diagnosticsCount > 999 ? "999+ diagnostics" : `${summary.diagnosticsCount} diagnostics`;

  return (
    <header className="flex flex-col gap-3 rounded-lg border border-card-border bg-background/55 px-4 py-3 backdrop-blur md:flex-row md:items-center md:justify-between">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-accent-cyan/35 bg-accent-cyan/12 text-accent-cyan">
          <Activity className="size-5" />
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-xl font-semibold leading-tight text-foreground md:text-2xl">Codex Usage</h1>
          <p className="truncate text-sm text-muted-foreground">
            Active period: {range} · <LastSynced value={summary.lastSyncedAt} />
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 md:justify-end">
        <div className="flex rounded-md border border-card-border bg-muted/50 p-1">
          {ranges.map((item) => (
            <button
              key={item.value}
              type="button"
              className={cn(
                "h-7 rounded px-3 text-xs font-medium text-muted-foreground transition-colors",
                range === item.value && "bg-card text-foreground shadow-sm",
              )}
              onClick={() => onRangeChange(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <Badge variant={summary.diagnosticsCount > 0 ? "warning" : "success"}>
          {summary.diagnosticsCount > 0 ? <ShieldAlert className="mr-1 size-3" /> : <CheckCircle2 className="mr-1 size-3" />}
          {diagnosticsLabel}
        </Badge>
        <Button variant="outline" size="sm" asChild>
          <Link href="/settings">
            <Settings data-icon="inline-start" />
            Settings
          </Link>
        </Button>
        <Button size="sm" onClick={onSync} disabled={syncing}>
          {syncing ? <RotateCw className="animate-spin" data-icon="inline-start" /> : syncSuccess ? <CheckCircle2 data-icon="inline-start" /> : <RotateCw data-icon="inline-start" />}
          Sync
        </Button>
      </div>
    </header>
  );
}
