import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Megaphone,
  Users,
  ClipboardCheck,
  CheckCircle2,
  Send,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  FileSpreadsheet,
  MailCheck,
  XCircle,
} from "lucide-react";
import { PageHeader } from "@/components/layout/app-shell";
import { StatCard } from "@/components/dashboard/stat-card";
import { Panel } from "@/components/common/panel";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useWorkflow } from "@/lib/workflow-store";
import { UploadExcelButton } from "@/components/workflow/upload-excel-button";
import { toast } from "sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — AI Email Automation" },
      {
        name: "description",
        content:
          "Overview of campaigns, recipients, approvals and email delivery across your AI email automation workspace.",
      },
      { property: "og:title", content: "Dashboard — AI Email Automation" },
      {
        property: "og:description",
        content: "Overview of campaigns, recipients, approvals and email delivery across your AI email automation workspace.",
      },
    ],
  }),
  component: Dashboard,
});

const activityIcon = {
  upload: FileSpreadsheet,
  generate: Sparkles,
  approve: CheckCircle2,
  send: MailCheck,
  fail: XCircle,
} as const;

const activityTone = {
  upload: "bg-muted text-muted-foreground",
  generate: "bg-info-soft text-info",
  approve: "bg-primary-soft text-primary",
  send: "bg-success-soft text-success",
  fail: "bg-destructive-soft text-destructive",
} as const;

function Dashboard() {
  const { activity, campaigns, stats, generateEmails } = useWorkflow();

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Everything happening across your AI email pipeline today."
        actions={
          <>
            <UploadExcelButton variant="outline" />
            <Button
              className="rounded-lg"
              onClick={() => {
                const n = generateEmails();
                if (n) toast.success(`Generated ${n} emails`, { description: "Review them in Pending Approval." });
                else toast("Upload a recipient list to start a new campaign.");
              }}
            >
              <Sparkles className="size-4" />
              Generate Emails
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total Campaigns" value={stats.totalCampaigns} icon={Megaphone} tone="primary" hint="in workspace" />
        <StatCard label="Total Recipients" value={stats.totalRecipients.toLocaleString()} icon={Users} tone="info" hint="imported" />
        <StatCard label="Pending Approval" value={stats.pendingApproval} icon={ClipboardCheck} tone="warning" hint="awaiting review" />
        <StatCard label="Approved" value={stats.approved.toLocaleString()} icon={CheckCircle2} tone="primary" hint="ready to send" />
        <StatCard label="Emails Sent" value={stats.emailsSent.toLocaleString()} icon={Send} tone="success" hint="all time" />
        <StatCard label="Failed Emails" value={stats.failedEmails} icon={AlertTriangle} tone="destructive" hint="rejected or bounced" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel
          className="xl:col-span-2"
          title="Recent Campaigns"
          description="Latest campaigns and their pipeline progress"
          bodyClassName="p-0"
          actions={
            <Button asChild variant="ghost" size="sm" className="rounded-lg">
              <Link to="/campaigns">
                View all <ArrowRight className="size-4" />
              </Link>
            </Button>
          }
        >
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-5">Campaign</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Recipients</TableHead>
                  <TableHead className="text-right">Approved</TableHead>
                  <TableHead className="pr-5 text-right">Sent</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {campaigns.slice(0, 6).map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="pl-5">
                      <p className="font-medium text-foreground">{c.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {c.id} · {c.createdAt}
                      </p>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={c.status} />
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{c.recipients}</TableCell>
                    <TableCell className="text-right tabular-nums">{c.approved}</TableCell>
                    <TableCell className="pr-5 text-right tabular-nums">{c.sent}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Panel>

        <Panel title="Recent Activity" description="Audit trail of the last actions" bodyClassName="p-5">
          <ol className="space-y-5">
            {activity.map((a) => {
              const Icon = activityIcon[a.kind];
              return (
                <li key={a.id} className="flex gap-3">
                  <span
                    className={`grid size-8 shrink-0 place-items-center rounded-lg ${activityTone[a.kind]}`}
                  >
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm leading-snug text-foreground">
                      <span className="font-semibold">{a.actor}</span> {a.action}{" "}
                      <span className="font-medium">{a.target}</span>
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{a.time}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </Panel>
      </div>
    </div>
  );
}
