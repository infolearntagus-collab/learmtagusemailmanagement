import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2, Loader2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth";
import { AuthLayout } from "./login";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset Password — AI Email Automation" },
      { name: "description", content: "Request a password reset link for your AI Email Automation admin account." },
      { property: "og:title", content: "Reset Password — AI Email Automation" },
      { property: "og:description", content: "Request a password reset link for your admin account." },
    ],
  }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await requestPasswordReset(email);
    setLoading(false);
    if (!res.ok) {
      setError(res.error ?? "Something went wrong.");
      return;
    }
    setSent(true);
  }

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter your admin email and we'll send a reset link."
    >
      {sent ? (
        <div className="space-y-5">
          <div className="flex items-start gap-3 rounded-lg bg-primary-soft p-4">
            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" />
            <div>
              <p className="text-sm font-semibold text-foreground">Reset link sent</p>
              <p className="mt-1 text-sm text-muted-foreground">
                If an admin account exists for {email}, a password reset link is on its way.
              </p>
            </div>
          </div>
          <Button asChild variant="outline" className="h-11 w-full rounded-lg">
            <Link to="/login" search={{ redirect: undefined }}>
              <ArrowLeft className="size-4" />
              Back to login
            </Link>
          </Button>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                required
                maxLength={255}
                autoComplete="email"
                placeholder="admin@aiemail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 pl-9"
              />
            </div>
          </div>

          {error ? (
            <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
          ) : null}

          <Button type="submit" disabled={loading} className="h-11 w-full rounded-lg text-sm font-semibold">
            {loading ? <Loader2 className="size-4 animate-spin" /> : null}
            {loading ? "Sending…" : "Send reset link"}
          </Button>

          <Link
            to="/login"
            search={{ redirect: undefined }}
            className="flex items-center justify-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Back to login
          </Link>
        </form>
      )}
    </AuthLayout>
  );
}
