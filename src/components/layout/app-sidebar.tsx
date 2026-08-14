import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Megaphone,
  Users,
  Sparkles,
  ClipboardCheck,
  Send,
  BarChart3,
  Settings,
  Mail,
  UploadCloud,
  Rocket,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Campaigns", url: "/campaigns", icon: Megaphone },
  { title: "Upload Excel", url: "/upload", icon: UploadCloud },
  { title: "Recipients", url: "/recipients", icon: Users },
  { title: "AI Generated Emails", url: "/ai-emails", icon: Sparkles },
  { title: "Email Review", url: "/review", icon: ClipboardCheck },
  { title: "Pending Approval", url: "/pending-approval", icon: ClipboardCheck, badge: "236" },
  { title: "Send Queue", url: "/send-queue", icon: Rocket },
  { title: "Sent Emails", url: "/sent-emails", icon: Send },
  { title: "Analytics", url: "/analytics", icon: BarChart3 },
  { title: "Settings", url: "/settings", icon: Settings },
] as const;

export function AppSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <>
      <div
        onClick={onClose}
        className={cn(
          "fixed inset-0 z-30 bg-foreground/30 backdrop-blur-sm lg:hidden",
          open ? "block" : "hidden",
        )}
      />
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-[16rem] flex-col border-r border-sidebar-border bg-sidebar transition-transform duration-200 lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-5">
          <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Mail className="size-4.5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-sidebar-foreground">AI Email Automation</p>
            <p className="truncate text-[11px] text-muted-foreground">Admin Console</p>
          </div>
          <button onClick={onClose} className="rounded-md p-1 text-muted-foreground lg:hidden">
            <X className="size-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3">
          <p className="px-3 pb-2 pt-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Workspace
          </p>
          <ul className="space-y-1">
            {items.map((item) => {
              const active = pathname === item.url;
              return (
                <li key={item.url}>
                  <Link
                    to={item.url}
                    onClick={onClose}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      active
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-sidebar-foreground hover:bg-muted",
                    )}
                  >
                    <item.icon className={cn("size-4.5 shrink-0", active && "text-sidebar-primary")} />
                    <span className="min-w-0 flex-1 truncate">{item.title}</span>
                    {"badge" in item && item.badge ? (
                      <span className="shrink-0 rounded-full bg-warning-soft px-2 py-0.5 text-[11px] font-semibold text-warning-foreground">
                        {item.badge}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="m-3 rounded-xl bg-primary-soft p-4">
          <p className="text-sm font-semibold text-foreground">Monthly quota</p>
          <p className="mt-1 text-xs text-muted-foreground">2,871 of 5,000 emails sent</p>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-card">
            <div className="h-full rounded-full bg-primary" style={{ width: "57%" }} />
          </div>
        </div>
      </aside>
    </>
  );
}
