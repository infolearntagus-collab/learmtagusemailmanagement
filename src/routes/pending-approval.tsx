import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, ChevronLeft, ChevronRight, History, Search, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/app-shell";
import { Panel } from "@/components/common/panel";
import { StatusBadge } from "@/components/common/status-badge";
import { EmailCard } from "@/components/emails/email-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useWorkflow } from "@/lib/workflow-store";

export const Route = createFileRoute("/pending-approval")({
  head: () => ({
    meta: [
      { title: "Approval Workflow — AI Email Automation" },
      { name: "description", content: "Approve or reject AI generated emails in bulk, filter by status, and review the full approval history." },
      { property: "og:title", content: "Approval Workflow — AI Email Automation" },
      { property: "og:description", content: "Approve, reject and audit AI generated emails before sending." },
    ],
  }),
  component: ApprovalWorkflow,
});

const FILTERS = ["Pending", "Approved", "Rejected"] as const;
type Filter = (typeof FILTERS)[number];
const STATUS_FOR: Record<Filter, string> = {
  Pending: "Pending Approval",
  Approved: "Approved",
  Rejected: "Rejected",
};
const PAGE_SIZE = 4;

function ApprovalWorkflow() {
  const { emails, approvalHistory, approveEmails, rejectEmails } = useWorkflow();
  const [filter, setFilter] = useState<Filter>("Pending");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);

  const counts = useMemo(
    () => ({
      Pending: emails.filter((e) => e.status === "Pending Approval").length,
      Approved: emails.filter((e) => e.status === "Approved").length,
      Rejected: emails.filter((e) => e.status === "Rejected").length,
    }),
    [emails],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return emails.filter(
      (e) =>
        e.status === STATUS_FOR[filter] &&
        (!q ||
          [e.recipient, e.email, e.subject, e.campaign].some((v) => v.toLowerCase().includes(q))),
    );
  }, [emails, filter, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const selectable = filter === "Pending";
  const visibleIds = visible.map((e) => e.id);
  const allSelected = selectable && visibleIds.length > 0 && visibleIds.every((id) => selected.includes(id));

  const reset = (next: Partial<{ filter: Filter; query: string }>) => {
    if (next.filter) setFilter(next.filter);
    if (next.query !== undefined) setQuery(next.query);
    setPage(1);
    setSelected([]);
  };

  const bulk = (approve: boolean) => {
    const ids = selected.length ? selected : filtered.map((e) => e.id);
    const n = approve ? approveEmails(ids) : rejectEmails(ids);
    setSelected([]);
    if (!n) return;
    if (approve) toast.success(`Approved ${n} emails`, { description: "They moved to the send queue." });
    else toast(`Rejected ${n} emails`);
  };

  return (
    <div>
      <PageHeader
        title="Approval Workflow"
        description={`${counts.Pending} pending · ${counts.Approved} approved · ${counts.Rejected} rejected.`}
        actions={
          <>
            <Button
              variant="outline"
              className="rounded-lg"
              disabled={!counts.Pending}
              onClick={() => bulk(false)}
            >
              <X className="size-4" />
              Bulk Reject
            </Button>
            <Button className="rounded-lg" disabled={!counts.Pending} onClick={() => bulk(true)}>
              <Check className="size-4" />
              Bulk Approve
            </Button>
          </>
        }
      />

      <div className="mb-6 rounded-xl border border-border bg-warning-soft p-4 text-sm text-warning-foreground">
        Every email starts as Pending. Nothing is delivered until an admin approves it.
      </div>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => reset({ filter: f })}
              className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                filter === f
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {f} ({counts[f]})
            </button>
          ))}
        </div>
        <div className="relative sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            maxLength={80}
            placeholder="Search recipient, subject, campaign"
            onChange={(e) => reset({ query: e.target.value })}
            className="rounded-lg pl-9"
          />
        </div>
      </div>

      {selectable && visibleIds.length ? (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm shadow-card">
          <label className="flex cursor-pointer items-center gap-2 font-medium text-foreground">
            <input
              type="checkbox"
              className="size-4 accent-[var(--color-primary)]"
              checked={allSelected}
              onChange={(e) =>
                setSelected(e.target.checked ? [...new Set([...selected, ...visibleIds])] : selected.filter((id) => !visibleIds.includes(id)))
              }
            />
            Select page
          </label>
          <span className="text-muted-foreground">
            {selected.length ? `${selected.length} selected — bulk actions apply to the selection` : "No selection — bulk actions apply to all filtered emails"}
          </span>
        </div>
      ) : null}

      {visible.length ? (
        <div className="grid grid-cols-1 gap-4 2xl:grid-cols-2">
          {visible.map((e) => (
            <div key={e.id} className="relative">
              {selectable ? (
                <input
                  type="checkbox"
                  aria-label={`Select email to ${e.recipient}`}
                  className="absolute left-4 top-5 z-10 size-4 accent-[var(--color-primary)]"
                  checked={selected.includes(e.id)}
                  onChange={(ev) =>
                    setSelected(ev.target.checked ? [...selected, e.id] : selected.filter((id) => id !== e.id))
                  }
                />
              ) : null}
              <div className={selectable ? "[&>article]:pl-11" : undefined}>
                <EmailCard email={e} showActions={selectable} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-border bg-card p-10 text-center text-sm text-muted-foreground shadow-card">
          No {filter.toLowerCase()} emails match this view.
        </p>
      )}

      {filtered.length > PAGE_SIZE ? (
        <div className="mt-5 flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length}
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="rounded-lg"
              disabled={safePage <= 1}
              onClick={() => setPage(safePage - 1)}
            >
              <ChevronLeft className="size-4" />
              Previous
            </Button>
            <span className="px-1 font-medium text-foreground">
              {safePage} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              className="rounded-lg"
              disabled={safePage >= totalPages}
              onClick={() => setPage(safePage + 1)}
            >
              Next
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      ) : null}

      <Panel
        className="mt-8"
        title="Approval history"
        description="Every approve and reject decision, most recent first."
        bodyClassName="p-0"
      >
        {approvalHistory.length ? (
          <ul className="divide-y divide-border">
            {approvalHistory.slice(0, 12).map((h) => (
              <li key={h.id} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{h.subject}</p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {h.recipient} · {h.campaign} · {h.note}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <StatusBadge status={h.action} />
                  <span className="text-xs text-muted-foreground">
                    {h.actor} · {h.at}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="flex items-center gap-2 px-5 py-8 text-sm text-muted-foreground">
            <History className="size-4" />
            No approval decisions recorded yet.
          </p>
        )}
      </Panel>
    </div>
  );
}
