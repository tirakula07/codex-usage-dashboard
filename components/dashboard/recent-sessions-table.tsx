import { ChartCard } from "@/components/charts/chart-card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCompact, formatDate, formatDuration, formatUsd } from "./format";
import type { SessionRow } from "./types";

export function RecentSessionsTable({ data }: { data: SessionRow[] }) {
  return (
    <ChartCard title="Recent Sessions" description="Latest local Codex sessions from parsed metadata." className="lg:col-span-8">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Project</TableHead>
            <TableHead>Started</TableHead>
            <TableHead>Duration</TableHead>
            <TableHead>Model</TableHead>
            <TableHead>User</TableHead>
            <TableHead>Assistant</TableHead>
            <TableHead>Tools</TableHead>
            <TableHead>Tokens</TableHead>
            <TableHead>Est. cost</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((row) => (
            <TableRow key={row.id}>
              <TableCell className="font-medium text-foreground">{row.project}</TableCell>
              <TableCell>{formatDate(row.startedAt)}</TableCell>
              <TableCell>{formatDuration(row.startedAt, row.endedAt)}</TableCell>
              <TableCell>{row.model ?? "Unknown"}</TableCell>
              <TableCell>{formatCompact(row.userMessages)}</TableCell>
              <TableCell>{formatCompact(row.assistantMessages)}</TableCell>
              <TableCell>{formatCompact(row.toolCalls)}</TableCell>
              <TableCell>{formatCompact(row.totalTokens)}</TableCell>
              <TableCell>{formatUsd(row.estimatedCostUsd)}</TableCell>
              <TableCell><Badge variant="success">Parsed</Badge></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ChartCard>
  );
}
