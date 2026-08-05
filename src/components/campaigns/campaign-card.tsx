import { Link } from "@tanstack/react-router";
import { CalendarDays, Eye, Trash2, ArrowRight } from "lucide-react";
import type { Campaign } from "@/lib/mock-data";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type { CampaignMetrics } from "@/lib/campaign-metrics";

function Metric({ label, value, tone }: { label: string; value: number; tone?: string }) {
  return (
    <div className="rounded-lg border border-border bg-muted/40 px-3 py-2">
      <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className={`mt-0.5 text-base font-semibold tabular-nums ${tone ?? "text-foreground"}`}>{value}</p>
    </div>
  );
}

export function CampaignCard({
  campaign,
  metrics,
  onDelete,
}: {
  campaign: Campaign;
  metrics: CampaignMetrics;
  onDelete: (id: string) => void;
}) {
  return (
    <article className="flex flex-col rounded-xl border border-border bg-card p-5 shadow-card">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-foreground">{campaign.name}</h3>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <CalendarDays className="size-3.5" />
            {campaign.createdAt} · {campaign.id}
          </p>
        </div>
        <StatusBadge status={campaign.status} className="shrink-0" />
      </header>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Metric label="Recipients" value={metrics.total} />
        <Metric label="Pending" value={metrics.pending} tone="text-warning-foreground" />
        <Metric label="Approved" value={metrics.approved} tone="text-primary" />
        <Metric label="Sent" value={metrics.sent} tone="text-success" />
      </div>

      <div className="mt-4">
        <Progress value={metrics.progress} className="h-1.5" />
        <p className="mt-1.5 text-xs text-muted-foreground">{metrics.progress}% delivered</p>
      </div>

      <footer className="mt-5 flex flex-wrap items-center gap-2">
        <Button asChild size="sm" variant="outline" className="rounded-lg">
          <Link to="/campaigns/$campaignId" params={{ campaignId: campaign.id }}>
            <Eye className="size-4" />
            View
          </Link>
        </Button>
        <Button asChild size="sm" className="rounded-lg">
          <Link to="/campaigns/$campaignId" params={{ campaignId: campaign.id }}>
            Open Campaign
            <ArrowRight className="size-4" />
          </Link>
        </Button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button size="sm" variant="ghost" className="ml-auto rounded-lg text-destructive hover:text-destructive">
              <Trash2 className="size-4" />
              Delete
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete “{campaign.name}”?</AlertDialogTitle>
              <AlertDialogDescription>
                This removes the campaign along with its recipients and generated emails. This cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={() => onDelete(campaign.id)}>Delete campaign</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </footer>
    </article>
  );
}
