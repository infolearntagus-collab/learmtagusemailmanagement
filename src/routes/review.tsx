import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Mail,
  Pencil,
  RefreshCw,
  Save,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/app-shell";
import { Panel } from "@/components/common/panel";
import { StatusBadge } from "@/components/common/status-badge";
import { RichTextEditor } from "@/components/emails/rich-text-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useWorkflow } from "@/lib/workflow-store";

export const Route = createFileRoute("/review")({
  head: () => ({
    meta: [
      { title: "Email Review — AI Email Automation" },
      {
        name: "description",
        content:
          "Review each AI generated email side by side with recipient data, then approve, reject, edit or regenerate.",
      },
      { property: "og:title", content: "Email Review — AI Email Automation" },
      {
        property: "og:description",
        content: "Side-by-side review of recipient data and AI generated emails.",
      },
    ],
  }),
  component: ReviewPage,
});

type ReviewStatus = "Pending" | "Approved" | "Rejected";

type ReviewItem = {
  id: string;
  name: string;
  email: string;
  campaign: string;
  excel: Record<string, string>;
  subject: string;
  body: string;
  tone: string;
  generatedAt: string;
  status: ReviewStatus;
};

const toHtml = (text: string) =>
  text
    .split("\n\n")
    .map((p) => `<p>${p.replace(/\n/g, "<br/>")}</p>`)
    .join("");

const toText = (html: string) =>
  html
    .replace(/<\/(p|div|li)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

function ReviewPage() {
  const { emails, recipients } = useWorkflow();

  const [items, setItems] = useState<ReviewItem[]>(() =>
    emails.slice(0, 24).map((e) => {
      const r = recipients.find((x) => x.email === e.email);
      return {
        id: e.id,
        name: e.recipient,
        email: e.email,
        campaign: e.campaign,
        excel: {
          Company: e.company,
          Role: r?.role ?? "—",
          Campaign: e.campaign,
          "Import status": r?.status ?? "Imported",
          "Recipient ID": r?.id ?? "—",
        },
        subject: e.subject,
        body: e.body,
        tone: e.tone,
        generatedAt: e.generatedAt,
        status:
          e.status === "Approved" || e.status === "Sent"
            ? "Approved"
            : e.status === "Failed"
              ? "Rejected"
              : "Pending",
      };
    }),
  );

  const [index, setIndex] = useState(0);
  const [editing, setEditing] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [draftSubject, setDraftSubject] = useState("");
  const [draftHtml, setDraftHtml] = useState("");

  const current = items[index];

  const counts = useMemo(
    () => ({
      pending: items.filter((i) => i.status === "Pending").length,
      approved: items.filter((i) => i.status === "Approved").length,
      rejected: items.filter((i) => i.status === "Rejected").length,
    }),
    [items],
  );

  const patch = (p: Partial<ReviewItem>) =>
    setItems((s) => s.map((i, n) => (n === index ? { ...i, ...p } : i)));

  const go = (delta: number) => {
    setEditing(false);
    setIndex((i) => Math.min(items.length - 1, Math.max(0, i + delta)));
  };

  if (!current) {
    return (
      <div>
        <PageHeader title="Email Review" description="No generated emails to review yet." />
        <p className="rounded-xl border border-border bg-card p-10 text-center text-sm text-muted-foreground shadow-card">
          Generate emails from a campaign and they will show up here for review.
        </p>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Email Review"
        description={`${index + 1} of ${items.length} · ${counts.pending} pending · ${counts.approved} approved · ${counts.rejected} rejected`}
        actions={
          <>
            <Button
              variant="outline"
              className="rounded-lg"
              disabled={index === 0}
              onClick={() => go(-1)}
            >
              <ChevronLeft className="size-4" />
              Previous
            </Button>
            <Button
              variant="outline"
              className="rounded-lg"
              disabled={index === items.length - 1}
              onClick={() => go(1)}
            >
              Next
              <ChevronRight className="size-4" />
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[22rem_minmax(0,1fr)]">
        <Panel title="Recipient details" description="Data imported from the Excel file">
          <div className="flex items-center gap-3">
            <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-sm font-bold text-primary">
              {current.name
                .split(" ")
                .map((p) => p[0])
                .slice(0, 2)
                .join("")}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">{current.name}</p>
              <p className="truncate text-xs text-muted-foreground">{current.email}</p>
            </div>
          </div>

          <dl className="mt-5 space-y-3 border-t border-border pt-4">
            {Object.entries(current.excel).map(([k, v]) => (
              <div key={k} className="grid grid-cols-2 gap-3 text-xs">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="truncate text-right font-medium text-foreground">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
            <span className="text-xs text-muted-foreground">Review status</span>
            <StatusBadge
              status={current.status === "Pending" ? "Pending Approval" : current.status}
            />
          </div>
        </Panel>

        <Panel
          title="Generated email"
          description={`Tone: ${current.tone} · Generated ${current.generatedAt}`}
          actions={
            <StatusBadge
              status={current.status === "Pending" ? "Pending Approval" : current.status}
            />
          }
        >
          {editing ? (
            <div className="space-y-3">
              <Input
                value={draftSubject}
                maxLength={200}
                onChange={(e) => setDraftSubject(e.target.value)}
                placeholder="Subject"
                className="h-10"
              />
              <RichTextEditor html={draftHtml} onChange={setDraftHtml} />
              <div className="flex flex-wrap gap-2">
                <Button
                  className="rounded-lg"
                  onClick={() => {
                    const text = toText(draftHtml);
                    if (!draftSubject.trim() || !text) {
                      toast.error("Subject and body cannot be empty.");
                      return;
                    }
                    patch({ subject: draftSubject.trim(), body: text });
                    setEditing(false);
                    toast.success("Email updated");
                  }}
                >
                  <Save className="size-4" />
                  Save changes
                </Button>
                <Button variant="ghost" className="rounded-lg" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/50 p-4">
                <Mail className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground">{current.subject}</p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    To {current.name} · {current.email}
                  </p>
                </div>
              </div>

              <div className="mt-4 whitespace-pre-line rounded-lg border border-border p-5 text-sm leading-relaxed text-muted-foreground">
                {regenerating ? "Regenerating with the AI engine…" : current.body}
              </div>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4">
                <Button
                  className="rounded-lg"
                  disabled={current.status === "Approved"}
                  onClick={() => {
                    patch({ status: "Approved" });
                    toast.success(`Approved email to ${current.name}`);
                  }}
                >
                  <Check className="size-4" />
                  Approve
                </Button>
                <Button
                  variant="outline"
                  className="rounded-lg"
                  disabled={current.status === "Rejected"}
                  onClick={() => {
                    patch({ status: "Rejected" });
                    toast(`Rejected email to ${current.name}`);
                  }}
                >
                  <X className="size-4" />
                  Reject
                </Button>
                <Button
                  variant="outline"
                  className="rounded-lg"
                  onClick={() => {
                    setDraftSubject(current.subject);
                    setDraftHtml(toHtml(current.body));
                    setEditing(true);
                  }}
                >
                  <Pencil className="size-4" />
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  className="rounded-lg"
                  disabled={regenerating}
                  onClick={() => {
                    setRegenerating(true);
                    window.setTimeout(() => {
                      patch({
                        body: `Hi ${current.name.split(" ")[0]},\n\nQuick thought for ${current.excel["Company"] ?? "your team"} — most teams your size lose hours every week hand-writing outreach that could be personalised automatically.\n\nWe generate every message from your existing spreadsheet, keep a human approval step, and log the full history for compliance.\n\nOpen to a short walkthrough next week?\n\nBest regards,\nThe Atlas Team`,
                        status: "Pending",
                        generatedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
                      });
                      setRegenerating(false);
                      toast.success("Email regenerated");
                    }, 900);
                  }}
                >
                  <RefreshCw className={regenerating ? "size-4 animate-spin" : "size-4"} />
                  Regenerate
                </Button>
              </div>
            </>
          )}
        </Panel>
      </div>
    </div>
  );
}
