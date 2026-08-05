import { useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Plus, Upload, FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useWorkflow } from "@/lib/workflow-store";

export function CreateCampaignDialog({
  variant = "default",
  label = "New Campaign",
}: {
  variant?: "default" | "outline" | "secondary" | "ghost";
  label?: string;
}) {
  const { createCampaign } = useWorkflow();
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);

  const reset = () => {
    setName("");
    setNotes("");
    setFileName(null);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button variant={variant} className="rounded-lg">
          <Plus className="size-4" />
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create campaign</DialogTitle>
          <DialogDescription>
            A campaign represents one uploaded Excel file of recipients.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="campaign-name">Campaign name</Label>
            <Input
              id="campaign-name"
              value={name}
              maxLength={80}
              placeholder="Q4 Enterprise Outreach"
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Recipient file</Label>
            <input
              ref={inputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                setFileName(file.name);
                if (!name.trim()) setName(file.name.replace(/\.(xlsx|xls|csv)$/i, ""));
              }}
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="flex w-full items-center gap-3 rounded-lg border border-dashed border-border bg-muted/40 px-4 py-4 text-left transition-colors hover:border-primary"
            >
              <span className="grid size-9 place-items-center rounded-lg bg-primary-soft text-primary">
                {fileName ? <FileSpreadsheet className="size-4.5" /> : <Upload className="size-4.5" />}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-foreground">
                  {fileName ?? "Upload Excel or CSV"}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {fileName ? "Click to replace file" : ".xlsx, .xls or .csv up to 10MB"}
                </span>
              </span>
            </button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="campaign-notes">Notes (optional)</Label>
            <Textarea
              id="campaign-notes"
              value={notes}
              maxLength={300}
              rows={3}
              placeholder="Context the AI should keep in mind for this campaign…"
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" className="rounded-lg" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            className="rounded-lg"
            disabled={!name.trim()}
            onClick={() => {
              const campaign = createCampaign({ name, fileName: fileName ?? undefined });
              setOpen(false);
              reset();
              toast.success(`Campaign "${campaign.name}" created`, {
                description: "Recipients imported and ready for AI generation.",
              });
              navigate({ to: "/campaigns/$campaignId", params: { campaignId: campaign.id } });
            }}
          >
            Create campaign
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
