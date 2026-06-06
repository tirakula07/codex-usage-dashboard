import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate } from "@/components/dashboard/format";
import { getSqlite } from "@/lib/db/client";
import { getDiagnostics } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

function lineRange(firstLine: number | null, lastLine: number | null) {
  if (firstLine === null && lastLine === null) return "n/a";
  if (firstLine === lastLine || lastLine === null) return `line ${firstLine}`;
  if (firstLine === null) return `line ${lastLine}`;
  return `lines ${firstLine}-${lastLine}`;
}

export default function DiagnosticsPage() {
  const diagnostics = getDiagnostics(getSqlite());
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-5 md:px-6">
      <div className="rounded-lg border border-card-border bg-background/55 p-4 backdrop-blur">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/">
            <ArrowLeft data-icon="inline-start" />
            Dashboard
          </Link>
        </Button>
        <h1 className="mt-3 text-2xl font-semibold">Diagnostics</h1>
        <p className="text-sm text-muted-foreground">Scanner and parser notices without raw local log content.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Local Diagnostics</CardTitle>
          <CardDescription>Skipped files, malformed lines, missing timestamps, and scanner warnings.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Severity</TableHead>
                <TableHead>Message</TableHead>
                <TableHead>Count</TableHead>
                <TableHead>Lines</TableHead>
                <TableHead>File</TableHead>
                <TableHead>Last seen</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {diagnostics.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-medium text-foreground">{row.severity}</TableCell>
                  <TableCell>{row.message}</TableCell>
                  <TableCell>{row.count}</TableCell>
                  <TableCell>{lineRange(row.firstLine, row.lastLine)}</TableCell>
                  <TableCell className="max-w-md truncate">{row.filePath ?? "n/a"}</TableCell>
                  <TableCell>{formatDate(row.lastSeenAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  );
}
