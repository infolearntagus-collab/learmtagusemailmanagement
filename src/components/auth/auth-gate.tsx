import { useEffect, type ReactNode } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { AppShell } from "@/components/layout/app-shell";

const PUBLIC_ROUTES = ["/login", "/forgot-password"];

function Splash() {
  return (
    <div className="grid min-h-screen place-items-center bg-background">
      <Loader2 className="size-6 animate-spin text-muted-foreground" />
    </div>
  );
}

export function AuthGate({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { isAuthenticated, ready } = useAuth();
  const navigate = useNavigate();
  const isPublic = PUBLIC_ROUTES.includes(pathname);

  useEffect(() => {
    if (!ready) return;
    if (!isAuthenticated && !isPublic) {
      navigate({ to: "/login", search: { redirect: pathname }, replace: true });
    }
    if (isAuthenticated && isPublic) {
      navigate({ to: "/", replace: true });
    }
  }, [ready, isAuthenticated, isPublic, pathname, navigate]);

  if (!ready) return <Splash />;
  if (isPublic) return isAuthenticated ? <Splash /> : <>{children}</>;
  if (!isAuthenticated) return <Splash />;

  return <AppShell>{children}</AppShell>;
}
