import type { GeneratedEmail } from "@/lib/mock-data";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Check, Pencil, X } from "lucide-react";

export function EmailCard({
  email,
  showActions = false,
}: {
  email: GeneratedEmail;
  showActions?: boolean;
}) {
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

      <div className="mt-4 rounded-lg bg-muted/60 p-4">
        <p className="line-clamp-4 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
          {email.body}
        </p>
      </div>

      <footer className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
        <span className="rounded-md bg-secondary px-2 py-1 font-medium text-secondary-foreground">
          {email.campaign}
        </span>
        <span>Tone: {email.tone}</span>
        <span>{email.generatedAt}</span>
        {showActions ? (
          <div className="ml-auto flex shrink-0 flex-wrap gap-2">
            <Button variant="ghost" size="sm" className="rounded-lg">
              <Pencil className="size-4" />
              Edit
            </Button>
            <Button variant="outline" size="sm" className="rounded-lg">
              <X className="size-4" />
              Reject
            </Button>
            <Button size="sm" className="rounded-lg">
              <Check className="size-4" />
              Approve
            </Button>
          </div>
        ) : null}
      </footer>
    </article>
  );
}
