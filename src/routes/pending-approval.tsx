import { createFileRoute } from "@tanstack/react-router";
import { Check, X } from "lucide-react";
import { PageHeader } from "@/components/layout/app-shell";
import { EmailCard } from "@/components/emails/email-card";
import { Button } from "@/components/ui/button";
import { generatedEmails, stats } from "@/lib/mock-data";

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
  const pending = generatedEmails.filter((e) => e.status === "Pending Approval");

  return (
    <div>
      <PageHeader
        title="Pending Approval"
        description={`${stats.pendingApproval} emails are waiting for an admin review.`}
        actions={
          <>
            <Button variant="outline" className="rounded-lg">
              <X className="size-4" />
              Reject All
            </Button>
            <Button className="rounded-lg">
              <Check className="size-4" />
              Approve All
            </Button>
          </>
        }
      />

      <div className="mb-6 rounded-xl border border-border bg-warning-soft p-4 text-sm text-warning-foreground">
        Nothing is delivered until you approve it. Approved emails move to the send queue.
      </div>

      <div className="grid grid-cols-1 gap-4 2xl:grid-cols-2">
        {pending.map((e) => (
          <EmailCard key={e.id} email={e} showActions />
        ))}
      </div>
    </div>
  );
}
