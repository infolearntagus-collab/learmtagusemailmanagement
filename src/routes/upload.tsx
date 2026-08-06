import { useCallback, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  FileSpreadsheet,
  ListChecks,
  RotateCcw,
  UploadCloud,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/app-shell";
import { Panel } from "@/components/common/panel";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { parseMockFile, type ParseResult } from "@/lib/mock-parse";

export const Route = createFileRoute("/upload")({
  head: () => ({
    meta: [
      { title: "Upload Excel — AI Email Automation" },
      {
        name: "description",
        content:
          "Drag and drop an .xlsx or .csv recipient file, watch upload progress, and preview the parsed table with email validation stats.",
      },
      { property: "og:title", content: "Upload Excel — AI Email Automation" },
      {
        property: "og:description",
        content: "Import recipient spreadsheets and preview parsed columns before generating emails.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: UploadPage;
});

const ACCEPTED = [".xlsx", ".csv"];

function StatTile({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  icon: typeof ListChecks;
  tone: "muted" | "success" | "destructive" | "warning";
}) {
  const tones = {
    muted: "bg-muted text-muted-foreground",
    success: "bg-success-soft text-success",
    destructive: "bg-destructive-soft text-destructive",
    warning: "bg-warning-soft text-warning-foreground",
  } as const;
  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-card">
      <div className="flex items-center gap-3">
        <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", tones[tone])}>
          <Icon className="size-4.5" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-muted-foreground">{label}</p>
          <p className="text-xl font-bold text-foreground">{value}</p>
        </div>
      </div>
    </div>
  );
}

function UploadPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<ParseResult | null>(null);

  const reset = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setUploading(false);
    setProgress(0);
    setFileName(null);
    setResult(null);
  };

  const startUpload = useCallback((file: File) => {
    const ok = ACCEPTED.some((ext) => file.name.toLowerCase().endsWith(ext));
    if (!ok) {
      toast.error("Unsupported file type", { description: "Only .xlsx and .csv files are allowed." });
      return;
    }
    if (timerRef.current) clearInterval(timerRef.current);
    setResult(null);
    setFileName(file.name);
    setUploading(true);
    setProgress(0);

    timerRef.current = setInterval(() => {
      setProgress((p) => {
        const next = Math.min(100, p + Math.random() * 18 + 6);
        if (next >= 100) {
          if (timerRef.current) clearInterval(timerRef.current);
          setUploading(false);
          setResult(parseMockFile(file.name));
          toast.success("File parsed", { description: `${file.name} is ready to review.` });
        }
        return next;
      });
    }, 220);
  }, []);

  return (
    <div>
      <PageHeader
        title="Upload Excel"
        description="Import a recipient spreadsheet, validate emails, and preview every parsed column."
        actions={
          result ? (
            <Button variant="outline" className="rounded-lg" onClick={reset}>
              <RotateCcw className="size-4" />
              Upload another
            </Button>
          ) : null
        }
      />

      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.csv"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) startUpload(file);
        }}
      />

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) startUpload(file);
        }}
        className={cn(
          "rounded-xl border-2 border-dashed bg-card p-10 text-center shadow-card transition-colors",
          dragging ? "border-primary bg-primary-soft/40" : "border-border",
        )}
      >
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-primary-soft text-primary">
          <UploadCloud className="size-7" />
        </div>
        <p className="mt-4 text-base font-semibold text-foreground">
          {dragging ? "Drop to upload" : "Drag & drop your file here"}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Accepted formats: .xlsx and .csv — columns are detected automatically.
        </p>
        <div className="mt-5 flex justify-center">
          <Button className="rounded-lg" onClick={() => inputRef.current?.click()}>
            <FileSpreadsheet className="size-4" />
            Browse files
          </Button>
        </div>
      </div>

      {fileName ? (
        <div className="mt-6 rounded-xl border border-border bg-card p-5 shadow-card">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
              <FileSpreadsheet className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-foreground">{fileName}</p>
              <p className="text-xs text-muted-foreground">
                {uploading ? `Uploading… ${Math.round(progress)}%` : "Upload complete · parsed successfully"}
              </p>
            </div>
            <button
              onClick={reset}
              aria-label="Remove file"
              className="rounded-md p-1.5 text-muted-foreground hover:bg-muted"
            >
              <X className="size-4" />
            </button>
          </div>
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={cn("h-full rounded-full transition-all duration-200", uploading ? "bg-primary" : "bg-success")}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      ) : null}

      {result ? (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatTile label="Total Records" value={result.stats.total} icon={ListChecks} tone="muted" />
            <StatTile label="Valid Emails" value={result.stats.validEmails} icon={CheckCircle2} tone="success" />
            <StatTile label="Invalid Emails" value={result.stats.invalidEmails} icon={AlertTriangle} tone="destructive" />
            <StatTile label="Duplicate Emails" value={result.stats.duplicateEmails} icon={Copy} tone="warning" />
          </div>

          <Panel
            className="mt-6"
            title="Parsed preview"
            description={`${result.rows.length} rows · ${result.columns.length} columns detected`}
            bodyClassName="p-0"
          >
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-5">#</TableHead>
                    {result.columns.map((c) => (
                      <TableHead key={c} className="whitespace-nowrap">
                        {c}
                      </TableHead>
                    ))}
                    <TableHead className="pr-5">Validation</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {result.rows.map((row, i) => {
                    const invalid = result.invalidIds.has(i);
                    const duplicate = result.duplicateIds.has(i);
                    return (
                      <TableRow key={i}>
                        <TableCell className="pl-5 text-xs text-muted-foreground">{i + 1}</TableCell>
                        {result.columns.map((c) => (
                          <TableCell key={c} className="max-w-[16rem] truncate text-sm">
                            {row[c] ?? <span className="text-muted-foreground">—</span>}
                          </TableCell>
                        ))}
                        <TableCell className="pr-5">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold",
                              invalid
                                ? "bg-destructive-soft text-destructive"
                                : duplicate
                                  ? "bg-warning-soft text-warning-foreground"
                                  : "bg-success-soft text-success",
                            )}
                          >
                            <span className="size-1.5 rounded-full bg-current opacity-70" />
                            {invalid ? "Invalid email" : duplicate ? "Duplicate" : "Valid"}
                          </span>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </Panel>
        </>
      ) : null}
    </div>
  );
}
