import { createFileRoute } from "@tanstack/react-router";
import { Download, Send } from "lucide-react";
import { PageHeader } from "@/components/layout/app-shell";
import { Panel } from "@/components/common/panel";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { useWorkflow } from "@/lib/workflow-store";
import { AlertTriangle, MailCheck, MousePointerClick } from "lucide-react";

export const Route = createFileRoute("/sent-emails")({
  head: () => ({
    meta: [
      { title: "Sent Emails — AI Email Automation" },
      { name: "description", content: "Delivery log for every approved email that has been sent." },
      { property: "og:title", content: "Sent Emails — AI Email Automation" },
      { property: "og:description", content: "Delivery log for every approved email that has been sent." },
    ],
  }),
  component: SentEmails,
});

function SentEmails() {
  const { emails, stats, sendApproved } = useWorkflow();
  const sent = emails.filter((e) => e.status === "Sent" || e.status === "Failed");
  const approvedCount = stats.approved;

  function exportLog() {
    const rows = [
      ["Subject", "Recipient", "Email", "Campaign", "Status"],
      ...sent.map((e) => [e.subject, e.recipient, e.email, e.campaign, e.status]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "delivery-log.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Delivery log exported");
  }

  return (
    <div>
      <PageHeader
        title="Sent Emails"
        description="Delivery history and outcomes for approved messages."
        actions={
          <>
            <Button variant="outline" className="rounded-lg" onClick={exportLog}>
              <Download className="size-4" />
              Export log
            </Button>
            <Button
              className="rounded-lg"
              disabled={!approvedCount}
              onClick={() => {
                const n = sendApproved();
                if (n) toast.success(`Sent ${n} emails`);
              }}
            >
              <Send className="size-4" />
              Send Approved{approvedCount ? ` (${approvedCount})` : ""}
            </Button>
          </>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Emails Sent" value={stats.emailsSent.toLocaleString()} icon={MailCheck} tone="success" />
        <StatCard label="Open Rate" value="61%" icon={MousePointerClick} tone="info" delta="4.2%" />
        <StatCard label="Failed Emails" value={stats.failedEmails} icon={AlertTriangle} tone="destructive" />
      </div>

      <Panel title="Delivery log" description="Most recent sends first" bodyClassName="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-5">Subject</TableHead>
                <TableHead>Recipient</TableHead>
                <TableHead>Campaign</TableHead>
                <TableHead>Sent at</TableHead>
                <TableHead className="pr-5">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sent.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="max-w-xs pl-5">
                    <p className="truncate font-medium text-foreground">{e.subject}</p>
                    <p className="text-xs text-muted-foreground">{e.id}</p>
                  </TableCell>
                  <TableCell className="text-sm">
                    <p className="font-medium">{e.recipient}</p>
                    <p className="text-xs text-muted-foreground">{e.email}</p>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{e.campaign}</TableCell>
                  <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                    {e.generatedAt}
                  </TableCell>
                  <TableCell className="pr-5">
                    <StatusBadge status={e.status} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {sent.length === 0 ? (
            <p className="p-10 text-center text-sm text-muted-foreground">
              Nothing has been sent yet. Approve emails, then use Send Approved.
            </p>
          ) : null}
        </div>
      </Panel>
    </div>
  );
}
