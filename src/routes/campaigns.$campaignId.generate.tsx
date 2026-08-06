import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Check, Clock, Loader2, Sparkles, XCircle } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/app-shell";
import { Panel } from "@/components/common/panel";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { useWorkflow } from "@/lib/workflow-store";

export const Route = createFileRoute("/campaigns/$campaignId/generate")({
  head: () => ({
    meta: [
      { title: "Generate AI Emails — AI Email Automation" },
      {
        name: "description",
        content:
          "Generate personalized AI emails for each recipient in a campaign, one at a time or in bulk, with live generation status and previews.",
      },
      { property: "og:title", content: "Generate AI Emails — AI Email Automation" },
      {
        property: "og:description",
        content: "Per-recipient AI email generation with subject, preview and generation time.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GenerateAiEmails,
});

type RunState = {
  status: "idle" | "loading" | "done" | "failed";
  ms?: number;
  model?: string;
};

const MODELS = ["gpt-4o-mini", "claude-sonnet", "gemini-flash"];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function GenerateAiEmails() {
  const { campaignId } = Route.useParams();
  const { campaigns, recipients, emails, generateEmailForRecipient } = useWorkflow();
  const campaign = campaigns.find((c) => c.id === campaignId);
  const [runs, setRuns] = useState<Record<string, RunState>>({});
  const [bulk, setBulk] = useState(false);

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

  const campaignName = campaign.name;
  const ownRecipients = recipients.filter((r) => r.campaign === campaignName);
  const emailFor = (recipientEmail: string) =>
    emails.find((e) => e.email === recipientEmail && e.campaign === campaignName);

  async function runOne(recipientId: string) {
    setRuns((s) => ({ ...s, [recipientId]: { status: "loading" } }));
    const started = performance.now();
    // Mock API latency
    await sleep(700 + Math.random() * 1200);
    const model = MODELS[Math.floor(Math.random() * MODELS.length)]!;
    const created = generateEmailForRecipient(recipientId);
    const ms = Math.round(performance.now() - started);
    setRuns((s) => ({
      ...s,
      [recipientId]: { status: created ? "done" : "failed", ms, model },
    }));
    return Boolean(created);
  }

  async function runBulk() {
    const targets = ownRecipients.filter((r) => runs[r.id]?.status !== "loading");
    if (!targets.length) return;
    setBulk(true);
    let ok = 0;
    for (const r of targets) {
      // eslint-disable-next-line no-await-in-loop
      if (await runOne(r.id)) ok += 1;
    }
    setBulk(false);
    toast.success(`Generated ${ok} emails`, { description: `Campaign "${campaignName}" is ready for review.` });
  }

  function statusOf(recipientId: string, hasEmail: boolean): RunState["status"] {
    const run = runs[recipientId]?.status;
    if (run) return run;
    return hasEmail ? "done" : "idle";
  }

  const label: Record<RunState["status"], string> = {
    idle: "Not generated",
    loading: "Generating…",
    done: "Generated",
    failed: "Failed",
  };
  const tone: Record<RunState["status"], string> = {
    idle: "bg-muted text-muted-foreground",
    loading: "bg-info-soft text-info",
    done: "bg-success-soft text-success",
    failed: "bg-destructive-soft text-destructive",
  };

  return (
    <div>
      <Link
        to="/campaigns/$campaignId"
        params={{ campaignId }}
        className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to campaign
      </Link>

      <PageHeader
        title="Generate AI Emails"
        description={`${campaign.name} · ${ownRecipients.length} recipients`}
        actions={
          <Button className="rounded-lg" onClick={runBulk} disabled={bulk || !ownRecipients.length}>
            {bulk ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
            {bulk ? "Generating…" : "Bulk Generate"}
          </Button>
        }
      />

      <Panel bodyClassName="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-5">Recipient Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Generation Status</TableHead>
                <TableHead className="pr-5 text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ownRecipients.map((r) => {
                const email = emailFor(r.email);
                const run = runs[r.id];
                const status = statusOf(r.id, Boolean(email));
                return (
                  <TableRow key={r.id} className="align-top">
                    <TableCell className="pl-5 font-medium text-foreground">{r.name}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{r.email}</TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold",
                          tone[status],
                        )}
                      >
                        {status === "loading" ? (
                          <Loader2 className="size-3 animate-spin" />
                        ) : status === "done" ? (
                          <Check className="size-3" />
                        ) : status === "failed" ? (
                          <XCircle className="size-3" />
                        ) : (
                          <span className="size-1.5 rounded-full bg-current opacity-70" />
                        )}
                        {label[status]}
                      </span>

                      {status === "done" && email ? (
                        <div className="mt-3 max-w-xl rounded-lg border border-border bg-muted/40 p-3">
                          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            Generated Subject
                          </p>
                          <p className="mt-0.5 text-sm font-semibold text-foreground">{email.subject}</p>
                          <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            Email Preview
                          </p>
                          <p className="mt-0.5 line-clamp-4 whitespace-pre-line text-sm text-muted-foreground">
                            {email.body}
                          </p>
                          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="size-3" />
                              {run?.ms ? `${(run.ms / 1000).toFixed(1)}s` : email.generatedAt}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2 py-0.5 font-semibold text-primary">
                              <Sparkles className="size-3" />
                              AI OK · {run?.model ?? "gpt-4o-mini"}
                            </span>
                            <span>Tone: {email.tone}</span>
                          </div>
                        </div>
                      ) : null}
                    </TableCell>
                    <TableCell className="pr-5 text-right">
                      <Button
                        variant={status === "done" ? "outline" : "default"}
                        size="sm"
                        className="rounded-lg"
                        disabled={status === "loading" || bulk}
                        onClick={() => void runOne(r.id)}
                      >
                        {status === "loading" ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <Sparkles className="size-4" />
                        )}
                        {status === "done" ? "Regenerate" : "Generate"}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          {ownRecipients.length === 0 ? (
            <p className="p-10 text-center text-sm text-muted-foreground">
              No recipients in this campaign yet — upload a file first.
            </p>
          ) : null}
        </div>
      </Panel>
    </div>
  );
}
