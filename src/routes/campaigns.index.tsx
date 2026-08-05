import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Search, LayoutGrid, Rows3 } from "lucide-react";
import { PageHeader } from "@/components/layout/app-shell";
import { Panel } from "@/components/common/panel";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useWorkflow } from "@/lib/workflow-store";
import { UploadExcelButton } from "@/components/workflow/upload-excel-button";
import { CampaignCard } from "@/components/campaigns/campaign-card";
import { CreateCampaignDialog } from "@/components/campaigns/create-campaign-dialog";
import { campaignMetrics } from "@/lib/campaign-metrics";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/campaigns/")({
  head: () => ({
    meta: [
      { title: "Campaigns — AI Email Automation" },
      { name: "description", content: "Create, monitor and manage every AI email campaign in one place." },
      { property: "og:title", content: "Campaigns — AI Email Automation" },
      { property: "og:description", content: "Create, monitor and manage every AI email campaign." },
    ],
  }),
  component: Campaigns,
});

function Campaigns() {
  const { campaigns, emails, recipients, deleteCampaign } = useWorkflow();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [view, setView] = useState<"grid" | "table">("grid");

  const visible = campaigns.filter(
    (c) =>
      (filter === "All" || c.status === filter) &&
      (c.name.toLowerCase().includes(query.trim().toLowerCase()) ||
        c.id.toLowerCase().includes(query.trim().toLowerCase())),
  );

  const handleDelete = (id: string) => {
    const name = campaigns.find((c) => c.id === id)?.name ?? "Campaign";
    deleteCampaign(id);
    toast.success(`Deleted "${name}"`);
  };

  return (
    <div>
      <PageHeader
        title="Campaigns"
        description="Every campaign from spreadsheet upload through to delivery."
        actions={
          <>
            <UploadExcelButton variant="outline">Import</UploadExcelButton>
            <CreateCampaignDialog />
          </>
        }
      />

      <Panel bodyClassName="p-0">
        <div className="flex flex-wrap items-center gap-3 border-b border-border p-4">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search campaigns…"
              className="h-10 max-w-sm rounded-lg pl-9"
            />
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            {["All", "Draft", "Pending Approval", "Approved", "Sent"].map((f) => (
              <Button
                key={f}
                variant={filter === f ? "secondary" : "ghost"}
                size="sm"
                className="rounded-lg"
                onClick={() => setFilter(f)}
              >
                {f}
              </Button>
            ))}
            <div className="flex overflow-hidden rounded-lg border border-border">
              <Button
                variant={view === "grid" ? "secondary" : "ghost"}
                size="sm"
                className="rounded-none"
                onClick={() => setView("grid")}
                aria-label="Card view"
              >
                <LayoutGrid className="size-4" />
              </Button>
              <Button
                variant={view === "table" ? "secondary" : "ghost"}
                size="sm"
                className="rounded-none"
                onClick={() => setView("table")}
                aria-label="Table view"
              >
                <Rows3 className="size-4" />
              </Button>
            </div>
          </div>
        </div>

        {visible.length === 0 ? (
          <p className="p-10 text-center text-sm text-muted-foreground">No campaigns match your filters.</p>
        ) : view === "grid" ? (
          <div className="grid gap-4 p-4 md:grid-cols-2 2xl:grid-cols-3">
            {visible.map((c) => (
              <CampaignCard
                key={c.id}
                campaign={c}
                metrics={campaignMetrics(c, emails, recipients)}
                onDelete={handleDelete}
              />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-5">Campaign</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="min-w-44">Progress</TableHead>
                  <TableHead className="text-right">Recipients</TableHead>
                  <TableHead className="text-right">Pending</TableHead>
                  <TableHead className="text-right">Approved</TableHead>
                  <TableHead className="text-right">Sent</TableHead>
                  <TableHead className="pr-5 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((c) => {
                  const m = campaignMetrics(c, emails, recipients);
                  return (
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
                      <TableCell>
                        <Progress value={m.progress} className="h-1.5 w-36" />
                        <p className="mt-1 text-xs text-muted-foreground">{m.progress}% delivered</p>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{m.total}</TableCell>
                      <TableCell className="text-right tabular-nums">{m.pending}</TableCell>
                      <TableCell className="text-right tabular-nums">{m.approved}</TableCell>
                      <TableCell className="text-right tabular-nums">{m.sent}</TableCell>
                      <TableCell className="pr-5 text-right">
                        <Button asChild size="sm" variant="outline" className="rounded-lg">
                          <Link to="/campaigns/$campaignId" params={{ campaignId: c.id }}>
                            View
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </Panel>
    </div>
  );
}
