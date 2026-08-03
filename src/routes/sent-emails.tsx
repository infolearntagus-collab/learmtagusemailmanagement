import { createFileRoute } from "@tanstack/react-router";
import { Download, Send } from "lucide-react";
import { PageHeader } from "@/components/layout/app-shell";
import { Panel } from "@/components/common/panel";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { generatedEmails, stats } from "@/lib/mock-data";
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
  const sent = generatedEmails.filter((e) => e.status === "Sent" || e.status === "Failed");

  return (
    <div>
      <PageHeader
        title="Sent Emails"
        description="Delivery history and outcomes for approved messages."
        actions={
          <>
            <Button variant="outline" className="rounded-lg">
              <Download className="size-4" />
              Export log
            </Button>
            <Button className="rounded-lg">
              <Send className="size-4" />
              Send Approved
            </Button>
          </>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Emails Sent" value={stats.emailsSent.toLocaleString()} icon={MailCheck} tone="success" delta="17%" />
        <StatCard label="Open Rate" value="61%" icon={MousePointerClick} tone="info" delta="4.2%" />
        <StatCard label="Failed Emails" value={stats.failedEmails} icon={AlertTriangle} tone="destructive" delta="2.3%" deltaDirection="down" />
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
        </div>
      </Panel>
    </div>
  );
}
