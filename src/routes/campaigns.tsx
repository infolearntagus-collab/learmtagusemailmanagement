import { createFileRoute } from "@tanstack/react-router";
import { Plus, Search, Upload } from "lucide-react";
import { PageHeader } from "@/components/layout/app-shell";
import { Panel } from "@/components/common/panel";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { campaigns } from "@/lib/mock-data";

export const Route = createFileRoute("/campaigns")({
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
  return (
    <div>
      <PageHeader
        title="Campaigns"
        description="Every campaign from spreadsheet upload through to delivery."
        actions={
          <>
            <Button variant="outline" className="rounded-lg">
              <Upload className="size-4" />
              Import
            </Button>
            <Button className="rounded-lg">
              <Plus className="size-4" />
              New Campaign
            </Button>
          </>
        }
      />

      <Panel bodyClassName="p-0">
        <div className="flex flex-wrap items-center gap-3 border-b border-border p-4">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search campaigns…" className="h-10 max-w-sm rounded-lg pl-9" />
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            {["All", "Draft", "Pending Approval", "Sent"].map((f, i) => (
              <Button key={f} variant={i === 0 ? "secondary" : "ghost"} size="sm" className="rounded-lg">
                {f}
              </Button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-5">Campaign</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="min-w-44">Progress</TableHead>
                <TableHead className="text-right">Recipients</TableHead>
                <TableHead className="text-right">Sent</TableHead>
                <TableHead className="pr-5">Created</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {campaigns.map((c) => {
                const pct = c.recipients ? Math.round((c.generated / c.recipients) * 100) : 0;
                return (
                  <TableRow key={c.id}>
                    <TableCell className="pl-5">
                      <p className="font-medium text-foreground">{c.name}</p>
                      <p className="text-xs text-muted-foreground">{c.id}</p>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={c.status} />
                    </TableCell>
                    <TableCell>
                      <Progress value={pct} className="h-1.5 w-36" />
                      <p className="mt-1 text-xs text-muted-foreground">{pct}% generated</p>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{c.recipients}</TableCell>
                    <TableCell className="text-right tabular-nums">{c.sent}</TableCell>
                    <TableCell className="whitespace-nowrap pr-5 text-sm text-muted-foreground">
                      {c.createdAt}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </Panel>
    </div>
  );
}
