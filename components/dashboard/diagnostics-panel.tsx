import { AlertTriangle, Info, XCircle } from "lucide-react";
import { ChartCard } from "@/components/charts/chart-card";
import { Badge } from "@/components/ui/badge";
import type { DiagnosticRow } from "./types";

function iconFor(severity: DiagnosticRow["severity"]) {
  if (severity === "error") return <XCircle className="size-4 text-accent-rose" />;
  if (severity === "warning") return <AlertTriangle className="size-4 text-accent-amber" />;
  return <Info className="size-4 text-accent-cyan" />;
}

function lineRange(row: DiagnosticRow) {
  if (row.firstLine === null && row.lastLine === null) return null;
  if (row.firstLine === row.lastLine || row.lastLine === null) return `line ${row.firstLine}`;
  if (row.firstLine === null) return `line ${row.lastLine}`;
  return `lines ${row.firstLine}-${row.lastLine}`;
}

export function DiagnosticsPanel({ data }: { data: DiagnosticRow[] }) {
  return (
    <ChartCard title="Diagnostics" description="Safe parser and scanner notices. Raw log content is not shown." className="lg:col-span-4">
      <div className="flex max-h-[32rem] flex-col gap-3 overflow-auto pr-1">
        {data.length === 0 ? (
          <div className="rounded-md border border-card-border bg-muted/40 p-4 text-sm text-muted-foreground">No diagnostics recorded.</div>
        ) : (
          data.slice(0, 12).map((row) => (
            <div key={row.id} className="rounded-md border border-card-border bg-muted/35 p-3">
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                  {iconFor(row.severity)}
                  {row.severity}
                </span>
                <div className="flex shrink-0 items-center gap-2">
                  {row.count > 1 ? <Badge variant="secondary">{row.count}x</Badge> : null}
                  <Badge variant={row.severity === "error" ? "danger" : row.severity === "warning" ? "warning" : "secondary"}>
                    local
                  </Badge>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">{row.message}</p>
              {lineRange(row) ? <p className="mt-1 text-xs text-muted-foreground">{lineRange(row)}</p> : null}
              {row.filePath ? <p className="mt-2 truncate text-xs text-muted-foreground">{row.filePath}</p> : null}
            </div>
          ))
        )}
      </div>
    </ChartCard>
  );
}
