"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { ChartCard } from "@/components/charts/chart-card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCompact, formatDate, formatUsd } from "./format";
import { Sparkline } from "./sparkline";
import type { ProjectRow } from "./types";

type SortKey = keyof Pick<ProjectRow, "projectName" | "sessions" | "activeDays" | "totalTokens" | "assistantMessages" | "toolCalls" | "lastActive">;

export function ProjectBreakdown({ data }: { data: ProjectRow[] }) {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("totalTokens");
  const rows = useMemo(() => {
    return data
      .filter((row) => row.projectName.toLowerCase().includes(query.toLowerCase()))
      .slice()
      .sort((a: ProjectRow, b: ProjectRow) => {
        const left = a[sortKey] ?? "";
        const right = b[sortKey] ?? "";
        if (typeof left === "number" && typeof right === "number") {
          return right - left;
        }
        return String(right).localeCompare(String(left));
      });
  }, [data, query, sortKey]);

  return (
    <ChartCard title="Project Breakdown" description="Local project and repository-level usage." className="lg:col-span-8">
      <div className="mb-4 flex max-w-sm items-center gap-2 rounded-md border border-card-border bg-muted/50 px-3">
        <Search className="size-4 text-muted-foreground" />
        <Input className="border-0 bg-transparent px-0 focus-visible:ring-0" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Filter projects" />
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            {[
              ["projectName", "Project"],
              ["sessions", "Sessions"],
              ["activeDays", "Active"],
              ["totalTokens", "Tokens"],
              ["assistantMessages", "Assistant"],
              ["toolCalls", "Tools"],
              ["estimatedCostUsd", "Est. cost"],
              ["lastActive", "Last active"],
              ["sparkline", "Trend"],
            ].map(([key, label]) => (
              <TableHead key={key}>
                {key === "estimatedCostUsd" || key === "sparkline" ? (
                  label
                ) : (
                  <button type="button" onClick={() => setSortKey(key as SortKey)}>{label}</button>
                )}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row: ProjectRow) => (
            <TableRow key={`${row.projectName}:${row.projectPath}`}>
              <TableCell className="font-medium text-foreground">{row.projectName}</TableCell>
              <TableCell>{row.sessions}</TableCell>
              <TableCell>{row.activeDays}d</TableCell>
              <TableCell>{formatCompact(row.totalTokens)}</TableCell>
              <TableCell>{formatCompact(row.assistantMessages)}</TableCell>
              <TableCell>{formatCompact(row.toolCalls)}</TableCell>
              <TableCell>{formatUsd(row.estimatedCostUsd)}</TableCell>
              <TableCell>{formatDate(row.lastActive)}</TableCell>
              <TableCell><Sparkline data={row.sparkline} /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ChartCard>
  );
}
