import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { DashboardData } from "@/components/dashboard/types";
import { getSqlite } from "@/lib/db/client";
import { getDaily, getDiagnostics, getModels, getProjects, getRecentSessions, getSummary, getTools } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

export default function Home() {
  const sqlite = getSqlite();
  const range = "30d";
  const initialData: DashboardData = {
    summary: getSummary(sqlite, range),
    daily: getDaily(sqlite, range) as DashboardData["daily"],
    projects: getProjects(sqlite, range) as DashboardData["projects"],
    models: getModels(sqlite, range) as DashboardData["models"],
    tools: getTools(sqlite, range),
    sessions: getRecentSessions(sqlite, range) as DashboardData["sessions"],
    diagnostics: getDiagnostics(sqlite) as DashboardData["diagnostics"],
  };
  return <DashboardShell initialData={initialData} />;
}
