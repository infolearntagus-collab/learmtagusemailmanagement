import { cn } from "@/lib/utils";

const map: Record<string, string> = {
  Draft: "bg-muted text-muted-foreground",
  Imported: "bg-muted text-muted-foreground",
  Generating: "bg-info-soft text-info",
  Generated: "bg-info-soft text-info",
  "Pending Approval": "bg-warning-soft text-warning-foreground",
  Approved: "bg-primary-soft text-primary",
  Sending: "bg-info-soft text-info",
  Sent: "bg-success-soft text-success",
  Delivered: "bg-success-soft text-success",
  Queued: "bg-muted text-muted-foreground",
  Opened: "bg-primary-soft text-primary",
  Clicked: "bg-primary-soft text-primary",
  Failed: "bg-destructive-soft text-destructive",
  Rejected: "bg-destructive-soft text-destructive",
  Pending: "bg-warning-soft text-warning-foreground",
  Bounced: "bg-destructive-soft text-destructive",
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold",
        map[status] ?? "bg-muted text-muted-foreground",
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current opacity-70" />
      {status}
    </span>
  );
}
