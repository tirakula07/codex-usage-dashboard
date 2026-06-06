"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Database, Download, RefreshCw, Save, Shield, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { postJsonWithCsrf } from "@/lib/auth/client";

type SettingsPayload = {
  settings: {
    customPaths: string[];
    contentIndexingEnabled: boolean;
  };
  detectedPaths: Array<{ path: string; exists: boolean; type: string }>;
  pricing: unknown;
  openaiCostConnector: {
    status: string;
    message: string;
  };
  auth: {
    mode: "password" | "oidc";
    passwordConfigured: boolean;
    oidcConfigured: boolean;
  };
};

async function fetchSettings() {
  const response = await fetch("/api/settings");
  return (await response.json()) as SettingsPayload;
}

function downloadFile(name: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function SettingsPanel({ initial }: { initial: SettingsPayload }) {
  const [payload, setPayload] = useState(initial);
  const [customPaths, setCustomPaths] = useState(initial.settings.customPaths.join("\n"));
  const [contentIndexingEnabled, setContentIndexingEnabled] = useState(initial.settings.contentIndexingEnabled);
  const [busy, setBusy] = useState(false);

  const pricingText = useMemo(() => JSON.stringify(payload.pricing, null, 2), [payload.pricing]);

  useEffect(() => {
    setCustomPaths(payload.settings.customPaths.join("\n"));
    setContentIndexingEnabled(payload.settings.contentIndexingEnabled);
  }, [payload.settings.contentIndexingEnabled, payload.settings.customPaths]);

  const save = async () => {
    setBusy(true);
    try {
      const response = await postJsonWithCsrf("/api/settings", {
        customPaths: customPaths.split(/\r?\n/).map((value) => value.trim()).filter(Boolean),
        contentIndexingEnabled,
      });
      setPayload(await response.json());
    } finally {
      setBusy(false);
    }
  };

  const action = async (name: "clear-db" | "rebuild-index") => {
    setBusy(true);
    try {
      await postJsonWithCsrf("/api/settings", { action: name });
      setPayload(await fetchSettings());
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    setBusy(true);
    try {
      await postJsonWithCsrf("/api/auth/logout");
      window.location.href = "/login";
    } finally {
      setBusy(false);
    }
  };

  const exportJson = async () => {
    const [summary, daily, projects, models, tools, sessions, diagnostics] = await Promise.all([
      fetch("/api/metrics/summary?range=all").then((res) => res.json()),
      fetch("/api/metrics/daily?range=all").then((res) => res.json()),
      fetch("/api/metrics/projects?range=all").then((res) => res.json()),
      fetch("/api/metrics/models?range=all").then((res) => res.json()),
      fetch("/api/metrics/tools?range=all").then((res) => res.json()),
      fetch("/api/sessions?range=all").then((res) => res.json()),
      fetch("/api/diagnostics").then((res) => res.json()),
    ]);
    downloadFile("codex-usage-export.json", JSON.stringify({ summary, daily, projects, models, tools, sessions, diagnostics }, null, 2), "application/json");
  };

  const exportCsv = async () => {
    const projects = await fetch("/api/metrics/projects?range=all").then((res) => res.json());
    const rows = [
      ["project", "sessions", "active_days", "total_tokens", "assistant_messages", "tool_calls", "estimated_cost_usd", "last_active"],
      ...projects.data.map((row: Record<string, unknown>) => [
        row.projectName,
        row.sessions,
        row.activeDays,
        row.totalTokens,
        row.assistantMessages,
        row.toolCalls,
        row.estimatedCostUsd ?? "",
        row.lastActive ?? "",
      ]),
    ];
    downloadFile("codex-usage-projects.csv", rows.map((row) => row.map((cell: unknown) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n"), "text/csv");
  };

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-5 md:px-6">
      <div className="flex flex-col gap-3 rounded-lg border border-card-border bg-background/55 p-4 backdrop-blur md:flex-row md:items-center md:justify-between">
        <div>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/">
              <ArrowLeft data-icon="inline-start" />
              Dashboard
            </Link>
          </Button>
          <h1 className="mt-3 text-2xl font-semibold">Settings</h1>
          <p className="text-sm text-muted-foreground">Local paths, privacy controls, pricing, and disabled connector status.</p>
        </div>
        <Button onClick={save} disabled={busy}>
          <Save data-icon="inline-start" />
          Save
        </Button>
      </div>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Detected Codex Paths</CardTitle>
            <CardDescription>Scanner candidates resolved on the server only.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {payload.detectedPaths.map((item) => (
              <div key={item.path} className="flex items-center justify-between gap-4 rounded-md border border-card-border bg-muted/35 p-3">
                <span className="min-w-0 truncate text-sm text-muted-foreground">{item.path}</span>
                <Badge variant={item.exists ? "success" : "secondary"}>{item.exists ? item.type : "missing"}</Badge>
              </div>
            ))}
            <Textarea value={customPaths} onChange={(event) => setCustomPaths(event.target.value)} placeholder="/absolute/custom/codex/path" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Privacy</CardTitle>
            <CardDescription>Metadata-only indexing is the default.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-5 rounded-md border border-card-border bg-muted/35 p-4">
              <div className="flex items-center gap-3">
                <Shield className="size-5 text-accent-emerald" />
                <div>
                  <p className="text-sm font-medium text-foreground">Content indexing</p>
                  <p className="text-xs text-muted-foreground">Off stores counts and hashes only.</p>
                </div>
              </div>
              <Switch checked={contentIndexingEnabled} onCheckedChange={setContentIndexingEnabled} />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Button variant="outline" onClick={() => action("rebuild-index")} disabled={busy}>
                <RefreshCw data-icon="inline-start" />
                Rebuild index
              </Button>
              <Button variant="destructive" onClick={() => action("clear-db")} disabled={busy}>
                <Trash2 data-icon="inline-start" />
                Clear database
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Button variant="outline" onClick={exportJson}>
                <Download data-icon="inline-start" />
                Export JSON
              </Button>
              <Button variant="outline" onClick={exportCsv}>
                <Download data-icon="inline-start" />
                Export CSV
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Local Access Control</CardTitle>
            <CardDescription>Access control is selected by AUTH_MODE and stays local to this app.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center justify-between rounded-md border border-card-border bg-muted/35 p-4">
              <span className="text-sm text-muted-foreground">
                {payload.auth.mode === "oidc"
                  ? payload.auth.oidcConfigured
                    ? "Generic OIDC authentication is enabled."
                    : "AUTH_MODE is oidc, but OIDC env vars or SESSION_SECRET are missing."
                  : payload.auth.passwordConfigured
                  ? "Password protection is enabled for local production."
                  : "DASHBOARD_PASSWORD is empty; local dashboard is unlocked."}
              </span>
              <Badge variant={payload.auth.mode === "oidc" ? (payload.auth.oidcConfigured ? "success" : "warning") : payload.auth.passwordConfigured ? "success" : "warning"}>
                {payload.auth.mode === "oidc" ? (payload.auth.oidcConfigured ? "oidc" : "configure") : payload.auth.passwordConfigured ? "protected" : "unlocked"}
              </Badge>
            </div>
            {(payload.auth.mode === "password" && payload.auth.passwordConfigured) || (payload.auth.mode === "oidc" && payload.auth.oidcConfigured) ? (
              <Button variant="outline" onClick={logout} disabled={busy}>
                Log out
              </Button>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pricing Config</CardTitle>
            <CardDescription>Loaded from config/pricing.json for local estimates.</CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea className="min-h-80 font-mono text-xs" readOnly value={pricingText} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>OpenAI API Cost Connector</CardTitle>
            <CardDescription>Phase 5 skeleton only. No network calls are made.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center justify-between rounded-md border border-card-border bg-muted/35 p-4">
              <span className="flex items-center gap-3 text-sm text-muted-foreground">
                <Database className="size-5 text-accent-violet" />
                {payload.openaiCostConnector.message}
              </span>
              <Badge variant="secondary">{payload.openaiCostConnector.status}</Badge>
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
