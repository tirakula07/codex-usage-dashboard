"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { postJsonWithCsrf } from "@/lib/auth/client";

export function LoginForm({ returnTo }: { returnTo: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const response = await postJsonWithCsrf("/api/auth/login", { password });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { message?: string } | null;
        setError(body?.message ?? "Login failed.");
        return;
      }
      router.replace(returnTo);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <div className="mb-2 flex size-11 items-center justify-center rounded-lg border border-accent-cyan/35 bg-accent-cyan/12 text-accent-cyan">
          <LockKeyhole />
        </div>
        <CardTitle>Codex Usage Login</CardTitle>
        <CardDescription>Enter the local dashboard password from DASHBOARD_PASSWORD.</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="flex flex-col gap-4" onSubmit={onSubmit}>
          <Input
            autoFocus
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Dashboard password"
          />
          {error ? <p className="text-sm text-accent-rose">{error}</p> : null}
          <Button type="submit" disabled={busy || password.length === 0}>
            {busy ? "Unlocking..." : "Unlock dashboard"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
