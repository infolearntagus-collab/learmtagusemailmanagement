import { createFileRoute } from "@tanstack/react-router";
import { Download, FileSpreadsheet, Search, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/layout/app-shell";
import { Panel } from "@/components/common/panel";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useState } from "react";
import { toast } from "sonner";
import { useWorkflow } from "@/lib/workflow-store";
import { UploadExcelButton } from "@/components/workflow/upload-excel-button";

export const Route = createFileRoute("/recipients")({
  head: () => ({
    meta: [
      { title: "Recipients — AI Email Automation" },
      { name: "description", content: "Recipients imported from Excel, with generation and delivery status." },
      { property: "og:title", content: "Recipients — AI Email Automation" },
      { property: "og:description", content: "Recipients imported from Excel with per-contact status." },
    ],
  }),
  component: Recipients,
});

function Recipients() {
  const { recipients, generateEmails } = useWorkflow();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const visible = recipients.filter(
    (r) =>
      r.name.toLowerCase().includes(q) ||
      r.email.toLowerCase().includes(q) ||
      r.company.toLowerCase().includes(q) ||
      r.campaign.toLowerCase().includes(q),
  );
  const pendingGeneration = recipients.filter((r) => r.status === "Imported").length;

  function exportCsv() {
    const rows = [
      ["Name", "Email", "Company", "Role", "Campaign", "Status"],
      ...visible.map((r) => [r.name, r.email, r.company, r.role, r.campaign, r.status]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "recipients.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Recipient list exported");
  }

  return (
    <div>
      <PageHeader
        title="Recipients"
        description="Contacts imported from your spreadsheets, grouped by campaign."
        actions={
          <>
            <Button variant="outline" className="rounded-lg" onClick={exportCsv}>
              <Download className="size-4" />
              Export
            </Button>
            <UploadExcelButton />
          </>
        }
      />

      <div className="mb-6 rounded-xl border border-dashed border-border bg-card p-8 text-center shadow-card">
        <div className="mx-auto grid size-12 place-items-center rounded-xl bg-primary-soft text-primary">
          <FileSpreadsheet className="size-6" />
        </div>
        <p className="mt-4 text-base font-semibold text-foreground">Drop your .xlsx file here</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Columns required: name, email, company, role. Max 10,000 rows per file.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <UploadExcelButton variant="outline">Browse files</UploadExcelButton>
          <Button
            className="rounded-lg"
            disabled={!pendingGeneration}
            onClick={() => {
              const n = generateEmails();
              if (n) toast.success(`Generated ${n} emails`, { description: "Review them in Pending Approval." });
            }}
          >
            <Sparkles className="size-4" />
            Generate emails{pendingGeneration ? ` (${pendingGeneration})` : ""}
          </Button>
        </div>
      </div>

      <Panel bodyClassName="p-0">
        <div className="border-b border-border p-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search recipients…" className="h-10 max-w-sm rounded-lg pl-9" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-5">Recipient</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Campaign</TableHead>
                <TableHead className="pr-5">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="pl-5">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-muted text-xs font-bold text-muted-foreground">
                        {r.name.split(" ").map((n) => n[0]).join("")}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">{r.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{r.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">{r.company}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{r.role}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{r.campaign}</TableCell>
                  <TableCell className="pr-5">
                    <StatusBadge status={r.status} />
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
