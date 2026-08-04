import { useState } from "react";
import type { GeneratedEmail } from "@/lib/mock-data";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Check, Pencil, X } from "lucide-react";
import { toast } from "sonner";
import { useWorkflow } from "@/lib/workflow-store";

export function EmailCard({
  email,
  showActions = false,
}: {
  email: GeneratedEmail;
  showActions?: boolean;
}) {
  const { approveEmail, rejectEmail, updateEmail } = useWorkflow();
  const [editing, setEditing] = useState(false);
  const [subject, setSubject] = useState(email.subject);
  const [body, setBody] = useState(email.body);

  return (
    <article className="rounded-xl border border-border bg-card p-5 shadow-card">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 sm:flex sm:justify-between">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-foreground">{email.subject}</h3>
          <p className="mt-1 truncate text-xs text-muted-foreground">
            To {email.recipient} · {email.email}
          </p>
        </div>
        <StatusBadge status={email.status} className="shrink-0" />
      </header>

      {editing ? (
        <div className="mt-4 space-y-3">
          <Input
            value={subject}
            maxLength={200}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject"
            className="h-10"
          />
          <Textarea
            value={body}
            maxLength={4000}
            onChange={(e) => setBody(e.target.value)}
            className="min-h-40"
          />
          <div className="flex gap-2">
            <Button
              size="sm"
              className="rounded-lg"
              onClick={() => {
                if (!subject.trim() || !body.trim()) {
                  toast.error("Subject and body cannot be empty.");
                  return;
                }
                updateEmail(email.id, { subject: subject.trim(), body: body.trim() });
                setEditing(false);
                toast.success("Email updated");
              }}
            >
              Save changes
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="rounded-lg"
              onClick={() => {
                setSubject(email.subject);
                setBody(email.body);
                setEditing(false);
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-4 rounded-lg bg-muted/60 p-4">
          <p className="line-clamp-4 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
            {email.body}
          </p>
        </div>
      )}

      <footer className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
        <span className="rounded-md bg-secondary px-2 py-1 font-medium text-secondary-foreground">
          {email.campaign}
        </span>
        <span>Tone: {email.tone}</span>
        <span>{email.generatedAt}</span>
        {showActions && !editing ? (
          <div className="ml-auto flex shrink-0 flex-wrap gap-2">
            <Button variant="ghost" size="sm" className="rounded-lg" onClick={() => setEditing(true)}>
              <Pencil className="size-4" />
              Edit
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="rounded-lg"
              onClick={() => {
                rejectEmail(email.id);
                toast(`Rejected email to ${email.recipient}`);
              }}
            >
              <X className="size-4" />
              Reject
            </Button>
            <Button
              size="sm"
              className="rounded-lg"
              onClick={() => {
                approveEmail(email.id);
                toast.success(`Approved email to ${email.recipient}`);
              }}
            >
              <Check className="size-4" />
              Approve
            </Button>
          </div>
        ) : null}
      </footer>
    </article>
  );
}
