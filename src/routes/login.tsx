import { useState } from "react";
import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { Loader2, Lock, Mail, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DEMO_CREDENTIALS, useAuth } from "@/lib/auth";

export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>) => ({
    redirect: typeof search["redirect"] === "string" ? (search["redirect"] as string) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Admin Sign In — AI Email Automation" },
      { name: "description", content: "Sign in to the AI Email Automation admin console to manage campaigns, approvals and email delivery." },
      { property: "og:title", content: "Admin Sign In — AI Email Automation" },
      { property: "og:description", content: "Secure admin access to campaigns, approvals and email delivery." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const search = useSearch({ from: "/login" });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await login(email, password, remember);
    setLoading(false);
    if (!res.ok) {
      setError(res.error ?? "Unable to sign in.");
      return;
    }
    navigate({ to: (search.redirect as never) ?? "/", replace: true });
  }

  return (
    <AuthLayout
      title="Sign in to your workspace"
      subtitle="Admin-only access to campaigns, approvals and delivery."
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              maxLength={255}
              placeholder="admin@aiemail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 pl-9"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              maxLength={100}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 pl-9"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="size-4 rounded border-border accent-primary"
            />
            Remember me
          </label>
          <Link to="/forgot-password" className="text-sm font-medium text-primary hover:underline">
            Forgot password?
          </Link>
        </div>

        {error ? (
          <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
        ) : null}

        <Button type="submit" disabled={loading} className="h-11 w-full rounded-lg text-sm font-semibold">
          {loading ? <Loader2 className="size-4 animate-spin" /> : null}
          {loading ? "Signing in…" : "Login"}
        </Button>
      </form>

      <div className="mt-5 rounded-lg border border-border bg-muted/50 p-3 text-xs text-muted-foreground">
        <p className="font-semibold text-foreground">Demo credentials</p>
        <p className="mt-1">
          {DEMO_CREDENTIALS.email} · {DEMO_CREDENTIALS.password}
        </p>
      </div>
    </AuthLayout>
  );
}

export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen bg-muted/40 lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-sidebar p-10 lg:flex">
        <div className="flex items-center gap-3">
          <div className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Mail className="size-4.5" />
          </div>
          <p className="text-sm font-bold text-sidebar-foreground">AI Email Automation</p>
        </div>
        <div className="max-w-md">
          <h2 className="text-3xl font-bold leading-tight text-foreground">
            From spreadsheet to sent — with approval at every step.
          </h2>
          <p className="mt-3 text-sm text-muted-foreground">
            Upload recipients, generate personalized emails with AI, review each message, and deliver
            with a full audit trail.
          </p>
          <div className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
            <ShieldCheck className="size-4 text-primary" />
            Admin-only workspace
          </div>
        </div>
        <p className="text-xs text-muted-foreground">© 2026 AI Email Automation</p>
      </div>

      <div className="flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-sm md:p-8">
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <div className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
              <Mail className="size-4.5" />
            </div>
            <p className="text-sm font-bold">AI Email Automation</p>
          </div>
          <h1 className="text-2xl font-bold text-foreground">{title}</h1>
          <p className="mt-1 mb-6 text-sm text-muted-foreground">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
