import { createFileRoute } from "@tanstack/react-router";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/app-shell";
import { EmailCard } from "@/components/emails/email-card";
import { Button } from "@/components/ui/button";
import { useWorkflow } from "@/lib/workflow-store";

export const Route = createFileRoute("/pending-approval")({
  head: () => ({
    meta: [
      { title: "Pending Approval — AI Email Automation" },
      { name: "description", content: "Approve or reject AI generated emails before anything is sent." },
      { property: "og:title", content: "Pending Approval — AI Email Automation" },
      { property: "og:description", content: "Approve or reject AI generated emails before sending." },
    ],
  }),
  component: PendingApproval,
});

function PendingApproval() {
  const { emails, approveAllPending, rejectAllPending } = useWorkflow();
  const pending = emails.filter((e) => e.status === "Pending Approval");

  return (
    <div>
      <PageHeader
        title="Pending Approval"
        description={`${pending.length} emails are waiting for an admin review.`}
        actions={
          <>
            <Button
              variant="outline"
              className="rounded-lg"
              disabled={!pending.length}
              onClick={() => {
                const n = rejectAllPending();
                if (n) toast(`Rejected ${n} emails`);
              }}
            >
              <X className="size-4" />
              Reject All
            </Button>
            <Button
              className="rounded-lg"
              disabled={!pending.length}
              onClick={() => {
                const n = approveAllPending();
                if (n) toast.success(`Approved ${n} emails`, { description: "They moved to the send queue." });
              }}
            >
              <Check className="size-4" />
              Approve All
            </Button>
          </>
        }
      />

      <div className="mb-6 rounded-xl border border-border bg-warning-soft p-4 text-sm text-warning-foreground">
        Nothing is delivered until you approve it. Approved emails move to the send queue.
      </div>

      {pending.length ? (
        <div className="grid grid-cols-1 gap-4 2xl:grid-cols-2">
          {pending.map((e) => (
            <EmailCard key={e.id} email={e} showActions />
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-border bg-card p-10 text-center text-sm text-muted-foreground shadow-card">
          The review queue is empty. Generate emails to add new drafts here.
        </p>
      )}
    </div>
  );
}
