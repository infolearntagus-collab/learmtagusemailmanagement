import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Sparkles, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/app-shell";
import { Panel } from "@/components/common/panel";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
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
import { EmailCard } from "@/components/emails/email-card";
import { useWorkflow } from "@/lib/workflow-store";
import { campaignMetrics } from "@/lib/campaign-metrics";

export const Route = createFileRoute("/campaigns/$campaignId/")({
  head: () => ({
    meta: [
      { title: "Campaign Details — AI Email Automation" },
      {
        name: "description",
        content: "Review recipients, generated emails, approvals and delivery for a single campaign.",
      },
      { property: "og:title", content: "Campaign Details — AI Email Automation" },
      { property: "og:description", content: "Recipients, approvals and delivery for one campaign." },
    ],
  }),
  component: CampaignDetails,
});

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-card">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">{value}</p>
    </div>
  );
}

function CampaignDetails() {
  const { campaignId } = Route.useParams();
  const navigate = useNavigate();
  const { campaigns, recipients, emails, generateEmails, sendApproved, deleteCampaign } = useWorkflow();
  const campaign = campaigns.find((c) => c.id === campaignId);

  if (!campaign) {
    return (
      <div>
        <PageHeader title="Campaign not found" description="This campaign may have been deleted." />
        <Button asChild variant="outline" className="rounded-lg">
          <Link to="/campaigns">
            <ArrowLeft className="size-4" />
            Back to campaigns
          </Link>
        </Button>
      </div>
    );
  }

  const metrics = campaignMetrics(campaign, emails, recipients);
  const ownRecipients = recipients.filter((r) => r.campaign === campaign.name);
  const ownEmails = emails.filter((e) => e.campaign === campaign.name);

  return (
    <div>
      <Link
        to="/campaigns"
        className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to campaigns
      </Link>

      <PageHeader
        title={campaign.name}
        description={`${campaign.id} · created ${campaign.createdAt} · owner ${campaign.owner}`}
        actions={
          <>
            <Button asChild variant="outline" className="rounded-lg">
              <Link to="/campaigns/$campaignId/generate" params={{ campaignId: campaign.id }}>
                <Sparkles className="size-4" />
                Generate AI Emails
              </Link>
            </Button>
            <Button
              variant="outline"
              className="rounded-lg"
              onClick={() => {
                const n = generateEmails(campaign.id);
                toast[n ? "success" : "info"](
                  n ? `Generated ${n} emails` : "No imported recipients left to generate",
                );
              }}
            >
              <Sparkles className="size-4" />
              Generate Emails
            </Button>
            <Button
              className="rounded-lg"
              onClick={() => {
                const n = sendApproved();
                toast[n ? "success" : "info"](n ? `Sent ${n} emails` : "Nothing approved to send");
              }}
            >
              <Send className="size-4" />
              Send Approved
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" className="rounded-lg text-destructive hover:text-destructive">
                  <Trash2 className="size-4" />
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete “{campaign.name}”?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Recipients and generated emails for this campaign will be removed too.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => {
                      deleteCampaign(campaign.id);
                      toast.success(`Deleted "${campaign.name}"`);
                      navigate({ to: "/campaigns" });
                    }}
                  >
                    Delete campaign
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </>
        }
      />

      <div className="mb-6 flex items-center gap-3">
        <StatusBadge status={campaign.status} />
        <Progress value={metrics.progress} className="h-1.5 max-w-xs flex-1" />
        <span className="text-xs text-muted-foreground">{metrics.progress}% delivered</span>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Total Recipients" value={metrics.total} />
        <Stat label="Pending" value={metrics.pending} />
        <Stat label="Approved" value={metrics.approved} />
        <Stat label="Sent" value={metrics.sent} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Recipients" description={`${ownRecipients.length} rows from the uploaded file`} bodyClassName="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-5">Recipient</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead className="pr-5">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ownRecipients.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="pl-5">
                      <p className="font-medium text-foreground">{r.name}</p>
                      <p className="text-xs text-muted-foreground">{r.email}</p>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{r.company}</TableCell>
                    <TableCell className="pr-5">
                      <StatusBadge status={r.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {ownRecipients.length === 0 ? (
              <p className="p-10 text-center text-sm text-muted-foreground">
                No recipient rows stored for this campaign.
              </p>
            ) : null}
          </div>
        </Panel>

        <Panel title="Generated emails" description={`${ownEmails.length} AI drafts in this campaign`}>
          <div className="space-y-4">
            {ownEmails.map((e) => (
              <EmailCard key={e.id} email={e} showActions={e.status === "Pending Approval"} />
            ))}
            {ownEmails.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">
                No emails generated yet — run “Generate Emails”.
              </p>
            ) : null}
          </div>
        </Panel>
      </div>
    </div>
  );
}
