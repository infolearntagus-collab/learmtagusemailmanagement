import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/layout/app-shell";
import { Panel } from "@/components/common/panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — AI Email Automation" },
      { name: "description", content: "Configure sender identity, AI tone defaults and approval rules." },
      { property: "og:title", content: "Settings — AI Email Automation" },
      { property: "og:description", content: "Configure sender identity, AI tone and approval rules." },
    ],
  }),
  component: Settings,
});

function Settings() {
  return (
    <div className="max-w-4xl">
      <PageHeader
        title="Settings"
        description="Workspace configuration for generation, approval and delivery."
        actions={<Button className="rounded-lg">Save changes</Button>}
      />

      <div className="space-y-6">
        <Panel title="Sender identity" description="Used as the From address on every send">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="from-name">From name</Label>
              <Input id="from-name" defaultValue="Atlas Outreach" className="rounded-lg" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="from-email">From email</Label>
              <Input id="from-email" defaultValue="hello@atlas.io" className="rounded-lg" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="signature">Signature</Label>
              <Textarea
                id="signature"
                rows={3}
                className="rounded-lg"
                defaultValue={"Best regards,\nThe Atlas Team"}
              />
            </div>
          </div>
        </Panel>

        <Panel title="AI generation" description="Defaults applied to every new campaign">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Default tone</Label>
              <Select defaultValue="consultative">
                <SelectTrigger className="rounded-lg">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="consultative">Consultative</SelectItem>
                  <SelectItem value="direct">Direct</SelectItem>
                  <SelectItem value="friendly">Friendly</SelectItem>
                  <SelectItem value="formal">Formal</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Email length</Label>
              <Select defaultValue="medium">
                <SelectTrigger className="rounded-lg">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="short">Short (60–90 words)</SelectItem>
                  <SelectItem value="medium">Medium (90–150 words)</SelectItem>
                  <SelectItem value="long">Long (150–220 words)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="prompt">Base prompt</Label>
              <Textarea
                id="prompt"
                rows={4}
                className="rounded-lg"
                defaultValue="Write a personalized outreach email using the recipient's name, company and role. Keep it specific, avoid hype, and end with a single clear call to action."
              />
            </div>
          </div>
        </Panel>

        <Panel title="Approval rules" description="Guardrails before anything leaves the workspace">
          <div className="space-y-1">
            {[
              ["Require admin approval for every email", "No email is sent without an explicit approval.", true],
              ["Auto-approve regenerated emails", "Skip review when an approved email is regenerated.", false],
              ["Notify me when generation completes", "Email notification per campaign batch.", true],
              ["Pause sending on high bounce rate", "Stop the queue if bounces exceed 3%.", true],
            ].map(([title, desc, on], i, arr) => (
              <div key={title as string}>
                <div className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground">{title as string}</p>
                    <p className="text-xs text-muted-foreground">{desc as string}</p>
                  </div>
                  <Switch defaultChecked={on as boolean} className="shrink-0" />
                </div>
                {i < arr.length - 1 ? <Separator /> : null}
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
