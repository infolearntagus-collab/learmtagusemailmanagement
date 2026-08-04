import { createFileRoute } from "@tanstack/react-router";
import { RefreshCw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/app-shell";
import { EmailCard } from "@/components/emails/email-card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useWorkflow } from "@/lib/workflow-store";

export const Route = createFileRoute("/ai-emails")({
  head: () => ({
    meta: [
      { title: "AI Generated Emails — AI Email Automation" },
      { name: "description", content: "Review every personalized email produced by the AI generation engine." },
      { property: "og:title", content: "AI Generated Emails — AI Email Automation" },
      { property: "og:description", content: "Review every personalized email produced by the AI engine." },
    ],
  }),
  component: AiEmails,
});

const filters = ["All", "Pending Approval", "Approved", "Sent", "Failed"] as const;

function AiEmails() {
  const { emails, recipients, generateEmails } = useWorkflow();
  const readyToGenerate = recipients.filter((r) => r.status === "Imported").length;

  function runGeneration() {
    const n = generateEmails();
    if (n) {
      toast.success(`Generated ${n} emails`, { description: "They are waiting in Pending Approval." });
    } else {
      toast("Nothing to generate", {
        description: "Upload a recipient list first — every imported contact already has a draft.",
      });
    }
  }

  return (
    <div>
      <PageHeader
        title="AI Generated Emails"
        description="Personalized drafts created for each recipient in your uploaded lists."
        actions={
          <>
            <Button variant="outline" className="rounded-lg" onClick={runGeneration}>
              <RefreshCw className="size-4" />
              Regenerate
            </Button>
            <Button className="rounded-lg" onClick={runGeneration}>
              <Sparkles className="size-4" />
              Generate Emails{readyToGenerate ? ` (${readyToGenerate})` : ""}
            </Button>
          </>
        }
      />

      <Tabs defaultValue="All">
        <TabsList className="mb-5 rounded-lg">
          {filters.map((f) => (
            <TabsTrigger key={f} value={f} className="rounded-md">
              {f}
            </TabsTrigger>
          ))}
        </TabsList>
        {filters.map((f) => {
          const list = f === "All" ? emails : emails.filter((e) => e.status === f);
          return (
            <TabsContent key={f} value={f}>
              {list.length ? (
                <div className="grid grid-cols-1 gap-4 2xl:grid-cols-2">
                  {list.map((e) => (
                    <EmailCard key={e.id} email={e} showActions={e.status === "Pending Approval"} />
                  ))}
                </div>
              ) : (
                <p className="rounded-xl border border-border bg-card p-10 text-center text-sm text-muted-foreground shadow-card">
                  No emails in this state.
                </p>
              )}
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}
