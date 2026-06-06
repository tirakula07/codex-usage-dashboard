"use client";

import { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { Bot, CalendarDays, CircleDollarSign, FolderGit2, Gauge, MessageSquare, Sparkles, Terminal, Wrench } from "lucide-react";
import { DailyActivityChart } from "@/components/charts/daily-activity-chart";
import { EstimatedCostChart } from "@/components/charts/cost-chart";
import { ModelDonutChart } from "@/components/charts/model-donut-chart";
import { TokenFlowChart } from "@/components/charts/token-flow-chart";
import { ToolDistributionChart } from "@/components/charts/tool-distribution-chart";
import { TopBar } from "@/components/layout/top-bar";
import { MetricCard } from "@/components/metrics/metric-card";
import { EmptyState } from "@/components/ui/empty";
import { postJsonWithCsrf } from "@/lib/auth/client";
import { formatCompact, formatUsd } from "./format";
import { DiagnosticsPanel } from "./diagnostics-panel";
import { ProjectBreakdown } from "./project-breakdown";
import { RecentSessionsTable } from "./recent-sessions-table";
import type { DashboardData, RangeKey } from "./types";
import { UsageHeatmap } from "./usage-heatmap";

async function fetchDashboardData(range: RangeKey): Promise<DashboardData> {
  const [summary, daily, projects, models, tools, sessions, diagnostics] = await Promise.all([
    fetch(`/api/metrics/summary?range=${range}`).then((res) => res.json()),
    fetch(`/api/metrics/daily?range=${range}`).then((res) => res.json()),
    fetch(`/api/metrics/projects?range=${range}`).then((res) => res.json()),
    fetch(`/api/metrics/models?range=${range}`).then((res) => res.json()),
    fetch(`/api/metrics/tools?range=${range}`).then((res) => res.json()),
    fetch(`/api/sessions?range=${range}`).then((res) => res.json()),
    fetch("/api/diagnostics").then((res) => res.json()),
  ]);
  return {
    summary,
    daily: daily.data,
    projects: projects.data,
    models: models.data,
    tools: tools.data,
    sessions: sessions.data,
    diagnostics: diagnostics.data,
  };
}

export function DashboardShell({ initialData }: { initialData: DashboardData }) {
  const [range, setRange] = useState<RangeKey>(initialData.summary.range);
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncSuccess, setSyncSuccess] = useState(false);

  const reload = useCallback(async (nextRange: RangeKey) => {
    setLoading(true);
    try {
      setData(await fetchDashboardData(nextRange));
    } finally {
      setLoading(false);
    }
  }, []);

  const handleRangeChange = async (nextRange: RangeKey) => {
    setRange(nextRange);
    await reload(nextRange);
  };

  const handleSync = async () => {
    setSyncing(true);
    setSyncSuccess(false);
    try {
      await postJsonWithCsrf("/api/sync/local");
      await reload(range);
      setSyncSuccess(true);
      window.setTimeout(() => setSyncSuccess(false), 1600);
    } finally {
      setSyncing(false);
    }
  };

  const hasData = data.summary.totalSessions > 0;

  return (
    <main className="mx-auto flex w-full max-w-[1500px] flex-col gap-5 px-4 py-5 md:px-6">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.42 }}>
        <TopBar summary={data.summary} range={range} onRangeChange={handleRangeChange} onSync={handleSync} syncing={syncing || loading} syncSuccess={syncSuccess} />
      </motion.div>

      {!hasData ? (
        <EmptyState
          title="No Codex usage indexed"
          description="This dashboard is metadata-only by default. Run local sync to scan detected Codex paths, or import fixtures for a private demo view."
          actionLabel="Run local sync"
          onAction={handleSync}
        />
      ) : (
        <>
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-9">
            <MetricCard label="Sessions" value={data.summary.totalSessions} helper={`${data.summary.totalProjects} projects`} icon={Terminal} delay={0.02} />
            <MetricCard label="Est. Cost" value={formatUsd(data.summary.estimatedCostUsd)} helper="local estimate only" icon={CircleDollarSign} tone="amber" delay={0.05} />
            <MetricCard label="Total Tokens" value={data.summary.totalTokens} helper="input, cache, output, reasoning" icon={Gauge} formatter={formatCompact} tone="violet" delay={0.08} />
            <MetricCard label="Assistant" value={data.summary.totalAssistantMessages} helper={`${formatCompact(data.summary.totalUserMessages)} from you`} icon={Bot} formatter={formatCompact} delay={0.11} />
            <MetricCard label="Tool Calls" value={data.summary.totalToolCalls} helper="across all sessions" icon={Wrench} formatter={formatCompact} tone="emerald" delay={0.14} />
            <MetricCard label="Output" value={data.summary.totalOutputTokens} helper="generated tokens" icon={MessageSquare} formatter={formatCompact} tone="violet" delay={0.17} />
            <MetricCard label="Streak" value={data.summary.currentStreak} helper={`longest ${data.summary.longestStreak}d`} icon={Sparkles} tone="emerald" delay={0.2} />
            <MetricCard label="Active Days" value={data.summary.activeDays} helper="days with sessions" icon={CalendarDays} tone="cyan" delay={0.23} />
            <MetricCard label="Projects" value={data.summary.totalProjects} helper="local repos/workspaces" icon={FolderGit2} tone="rose" delay={0.26} />
          </section>

          <motion.section className="grid grid-cols-1 gap-5 lg:grid-cols-12" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.22, duration: 0.45 }}>
            <DailyActivityChart data={data.daily} />
            <TokenFlowChart data={data.daily} />
            <EstimatedCostChart data={data.daily} summary={data.summary} />
            <ModelDonutChart data={data.models} />
            <ToolDistributionChart data={data.tools} />
            <UsageHeatmap data={data.daily} summary={data.summary} />
            <ProjectBreakdown data={data.projects} />
            <DiagnosticsPanel data={data.diagnostics} />
            <RecentSessionsTable data={data.sessions} />
          </motion.section>
        </>
      )}
    </main>
  );
}
