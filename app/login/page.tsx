import Link from "next/link";
import { KeyRound, ShieldAlert, ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/settings/login-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getAuthMode } from "@/lib/auth/mode";
import { getOidcConfig, normalizeReturnTo } from "@/lib/auth/oidc-config";
import { getSessionSecret, isDashboardPasswordConfigured } from "@/lib/auth/password";

export const dynamic = "force-dynamic";

type LoginPageProps = {
  searchParams: Promise<{
    returnTo?: string;
    error?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const returnTo = normalizeReturnTo(params.returnTo);
  const authMode = getAuthMode();
  const oidcReady = authMode === "oidc" && getOidcConfig() !== null && getSessionSecret() !== null;
  const oidcHref = `/api/auth/oidc/login?returnTo=${encodeURIComponent(returnTo)}`;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl items-center justify-center px-4 py-10">
      {authMode === "oidc" && oidcReady ? (
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="mb-2 flex size-11 items-center justify-center rounded-lg border border-accent-cyan/35 bg-accent-cyan/12 text-accent-cyan">
              <KeyRound />
            </div>
            <CardTitle>Codex Usage Login</CardTitle>
            <CardDescription>Authenticate with the configured local OIDC provider.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {params.error ? <p className="text-sm text-accent-rose">OIDC login failed: {params.error.replaceAll("_", " ")}.</p> : null}
            <Button asChild>
              <Link href={oidcHref}>Continue with OIDC</Link>
            </Button>
          </CardContent>
        </Card>
      ) : authMode === "oidc" ? (
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="mb-2 flex size-11 items-center justify-center rounded-lg border border-accent-amber/35 bg-accent-amber/12 text-accent-amber">
              <ShieldAlert />
            </div>
            <CardTitle>OIDC Not Configured</CardTitle>
            <CardDescription>AUTH_MODE is set to oidc, but required OIDC env vars or SESSION_SECRET are missing.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <Link href="/settings">Open settings</Link>
            </Button>
          </CardContent>
        </Card>
      ) : isDashboardPasswordConfigured() ? (
        <LoginForm returnTo={returnTo} />
      ) : (
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="mb-2 flex size-11 items-center justify-center rounded-lg border border-accent-emerald/35 bg-accent-emerald/12 text-accent-emerald">
              <ShieldCheck />
            </div>
            <CardTitle>Local Dashboard Unlocked</CardTitle>
            <CardDescription>DASHBOARD_PASSWORD is not configured, so local access control is disabled.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/">Open dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </main>
  );
}
