import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Ban, Loader2, RefreshCw, Send, Rocket } from "lucide-react";
import { PageHeader } from "@/components/layout/app-shell";
import { Panel } from "@/components/common/panel";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useWorkflow } from "@/lib/workflow-store";

export const Route = createFileRoute("/send-queue")({
  head: () => ({
    meta: [
      { title: "Send Queue — AI Email Automation" },
      { name: "description", content: "Dispatch approved emails, track delivery, opens, clicks and retry failures." },
      { property: "og:title", content: "Send Queue — AI Email Automation" },
      { property: "og:description", content: "Dispatch approved emails, track delivery, opens, clicks and retry failures." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SendQueuePage,
});

type QueueStatus = "Queued" | "Sending" | "Delivered" | "Opened" | "Clicked" | "Failed";

type QueueItem = {
  id: string;
  recipient: string;
  email: string;
  campaign: string;
  subject: string;
  status: QueueStatus;
  progress: number;
  updatedAt: string;
};

const STATUSES: QueueStatus[] = ["Queued", "Sending", "Delivered", "Opened", "Clicked", "Failed"];

const clock = () => new Date().toISOString().slice(11, 19);

function SendQueuePage() {
  const { emails } = useWorkflow();
  const approved = useMemo(() => emails.filter((e) => e.status === "Approved"), [emails]);

  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [filter, setFilter] = useState<QueueStatus | "All">("All");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    setQueue((prev) => {
      const existing = new Set(prev.map((q) => q.id));
      const added = approved
        .filter((e) => !existing.has(e.id))
        .map<QueueItem>((e) => ({
          id: e.id,
          recipient: e.recipient,
          email: e.email,
          campaign: e.campaign,
          subject: e.subject,
          status: "Queued",
          progress: 0,
          updatedAt: clock(),
        }));
      return added.length ? [...added, ...prev] : prev;
    });
  }, [approved]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const patch = (id: string, next: Partial<QueueItem>) =>
    setQueue((q) => q.map((i) => (i.id === id ? { ...i, ...next, updatedAt: clock() } : i)));

  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };

  function dispatch(ids: string[]) {
    const targets = queue.filter((i) => ids.includes(i.id) && (i.status === "Queued" || i.status === "Failed"));
    if (!targets.length) {
      toast.info("Nothing to send in that selection");
      return;
    }
    targets.forEach((item, index) => {
      const base = 250 * index;
      later(() => patch(item.id, { status: "Sending", progress: 15 }), base);
      later(() => patch(item.id, { progress: 55 }), base + 500);
      later(() => patch(item.id, { progress: 85 }), base + 900);
      later(() => {
        const failed = Math.random() < 0.12;
        patch(item.id, { status: failed ? "Failed" : "Delivered", progress: 100 });
        if (!failed) {
          later(() => patch(item.id, { status: "Opened" }), 1200 + Math.random() * 800);
          if (Math.random() > 0.45) {
            later(() => patch(item.id, { status: "Clicked" }), 2600 + Math.random() * 1000);
          }
        }
      }, base + 1300);
    });
    toast.success(`Dispatching ${targets.length} email${targets.length > 1 ? "s" : ""}`);
    setSelected([]);
  }

  function cancelQueue() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setQueue((q) =>
      q.map((i) =>
        i.status === "Sending" || i.status === "Queued"
          ? { ...i, status: "Failed", progress: 0, updatedAt: clock() }
          : i,
      ),
    );
    toast.warning("Queue cancelled — pending sends marked as failed");
  }

  const counts = STATUSES.reduce<Record<string, number>>((acc, s) => {
    acc[s] = queue.filter((i) => i.status === s).length;
    return acc;
  }, {});

  const visible = filter === "All" ? queue : queue.filter((i) => i.status === filter);
  const failedIds = queue.filter((i) => i.status === "Failed").map((i) => i.id);
  const sendableIds = queue.filter((i) => i.status === "Queued").map((i) => i.id);
  const allVisibleSelected = visible.length > 0 && visible.every((i) => selected.includes(i.id));

  return (
    <div>
      <PageHeader
        title="Send Queue"
        description="Approved emails land here and move through delivery in real time."
        actions={
          <>
            <Button variant="outline" className="rounded-lg" onClick={() => dispatch(selected)} disabled={!selected.length}>
              <Send className="size-4" />
              Send Selected{selected.length ? ` (${selected.length})` : ""}
            </Button>
            <Button variant="outline" className="rounded-lg" onClick={() => dispatch(failedIds)} disabled={!failedIds.length}>
              <RefreshCw className="size-4" />
              Retry Failed{failedIds.length ? ` (${failedIds.length})` : ""}
            </Button>
            <Button variant="outline" className="rounded-lg" onClick={cancelQueue} disabled={!sendableIds.length && !counts["Sending"]}>
              <Ban className="size-4" />
              Cancel Queue
            </Button>
            <Button className="rounded-lg" onClick={() => dispatch(sendableIds)} disabled={!sendableIds.length}>
              <Rocket className="size-4" />
              Send All{sendableIds.length ? ` (${sendableIds.length})` : ""}
            </Button>
          </>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(filter === s ? "All" : s)}
            className={cn(
              "rounded-xl border bg-card p-4 text-left shadow-card transition-all hover:-translate-y-0.5",
              filter === s ? "border-primary ring-1 ring-primary/30" : "border-border",
            )}
          >
            <p className="text-xs font-medium text-muted-foreground">{s}</p>
            <p className="mt-1 text-2xl font-bold text-foreground tabular-nums">{counts[s] ?? 0}</p>
          </button>
        ))}
      </div>

      <Panel
        title={filter === "All" ? "Queue" : `Queue — ${filter}`}
        description={`${visible.length} of ${queue.length} messages`}
        bodyClassName="p-0"
        actions={
          filter !== "All" ? (
            <Button variant="ghost" size="sm" className="rounded-lg" onClick={() => setFilter("All")}>
              Clear filter
            </Button>
          ) : null
        }
      >
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-10 pl-5">
                  <input
                    type="checkbox"
                    className="size-4 rounded border-border accent-primary"
                    checked={allVisibleSelected}
                    onChange={(e) =>
                      setSelected(e.target.checked ? visible.map((i) => i.id) : [])
                    }
                  />
                </TableHead>
                <TableHead>Recipient</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Campaign</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="pr-5">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((item) => (
                <TableRow key={item.id} className={cn(item.status === "Sending" && "bg-info-soft/40")}>
                  <TableCell className="pl-5">
                    <input
                      type="checkbox"
                      className="size-4 rounded border-border accent-primary"
                      checked={selected.includes(item.id)}
                      onChange={(e) =>
                        setSelected((s) =>
                          e.target.checked ? [...s, item.id] : s.filter((x) => x !== item.id),
                        )
                      }
                    />
                  </TableCell>
                  <TableCell className="text-sm">
                    <p className="font-medium text-foreground">{item.recipient}</p>
                    <p className="text-xs text-muted-foreground">{item.email}</p>
                  </TableCell>
                  <TableCell className="max-w-xs">
                    <p className="truncate text-sm text-foreground">{item.subject}</p>
                    {item.status === "Sending" ? (
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                    ) : null}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{item.campaign}</TableCell>
                  <TableCell className="whitespace-nowrap text-sm tabular-nums text-muted-foreground">
                    {item.updatedAt}
                  </TableCell>
                  <TableCell className="pr-5">
                    <span className="inline-flex items-center gap-2">
                      {item.status === "Sending" ? (
                        <Loader2 className="size-3.5 animate-spin text-info" />
                      ) : null}
                      <StatusBadge
                        status={item.status}
                        className={cn(
                          item.status === "Sending" && "animate-pulse",
                          (item.status === "Delivered" || item.status === "Opened" || item.status === "Clicked") &&
                            "animate-in fade-in zoom-in-95 duration-300",
                        )}
                      />
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {visible.length === 0 ? (
            <p className="p-10 text-center text-sm text-muted-foreground">
              {queue.length
                ? "No messages with this status."
                : "The queue is empty. Approve emails and they will appear here automatically."}
            </p>
          ) : null}
        </div>
      </Panel>
    </div>
  );
}
