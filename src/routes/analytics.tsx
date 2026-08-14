import { createFileRoute } from "@tanstack/react-router";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeader } from "@/components/layout/app-shell";
import { Panel } from "@/components/common/panel";
import { StatCard } from "@/components/dashboard/stat-card";
import {
  campaignPerformance,
  failureBreakdown,
  performanceTrend,
  topCampaigns,
} from "@/lib/mock-data";
import { useWorkflow } from "@/lib/workflow-store";
import {
  MailCheck,
  MousePointerClick,
  ThumbsUp,
  AlertTriangle,
  MailOpen,
  UploadCloud,
  Sparkles,
  Send,
  CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Analytics — AI Email Automation" },
      { name: "description", content: "Send volume, approval, open and click rates plus campaign performance." },
      { property: "og:title", content: "Analytics — AI Email Automation" },
      { property: "og:description", content: "Enterprise analytics for AI generated email campaigns." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Analytics,
});

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid var(--border)",
  background: "var(--card)",
  fontSize: 12,
} as const;

const axis = { tickLine: false, axisLine: false, fontSize: 12 } as const;

const kindIcon = {
  upload: UploadCloud,
  generate: Sparkles,
  approve: CheckCircle2,
  send: Send,
  fail: AlertTriangle,
} as const;

const kindTone = {
  upload: "bg-muted text-muted-foreground",
  generate: "bg-info-soft text-info",
  approve: "bg-primary-soft text-primary",
  send: "bg-success-soft text-success",
  fail: "bg-destructive-soft text-destructive",
} as const;

const pieColors = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"];

function Analytics() {
  const { activity, stats } = useWorkflow();

  return (
    <div>
      <PageHeader
        title="Analytics"
        description="Performance of your AI generated outreach across every campaign."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Emails Sent" value={stats.emailsSent.toLocaleString()} icon={MailCheck} tone="success" delta="17%" />
        <StatCard label="Approval Rate" value="91%" icon={ThumbsUp} tone="primary" delta="3.4%" />
        <StatCard label="Open Rate" value="61%" icon={MailOpen} tone="info" delta="4.2%" />
        <StatCard label="Click Rate" value="24%" icon={MousePointerClick} tone="primary" delta="2.9%" />
        <StatCard label="Failed Emails" value={stats.failedEmails} icon={AlertTriangle} tone="destructive" delta="0.3%" deltaDirection="down" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel title="Emails sent" description="Monthly send volume" className="xl:col-span-2">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={performanceTrend}>
                <defs>
                  <linearGradient id="sentGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="month" {...axis} />
                <YAxis {...axis} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="sent" name="Emails sent" stroke="var(--chart-1)" strokeWidth={2} fill="url(#sentGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Failure reasons" description="Last 30 days">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={failureBreakdown}
                  dataKey="value"
                  nameKey="reason"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                >
                  {failureBreakdown.map((entry, i) => (
                    <Cell key={entry.reason} fill={pieColors[i % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Panel title="Approval rate" description="Share of generated emails approved by admin">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={performanceTrend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="month" {...axis} />
                <YAxis domain={[60, 100]} unit="%" {...axis} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="approvalRate" name="Approval rate %" stroke="var(--chart-2)" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Open & click rate" description="Engagement trend by month">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={performanceTrend}>
                <defs>
                  <linearGradient id="openGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="clickGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-4)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="var(--chart-4)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="month" {...axis} />
                <YAxis unit="%" {...axis} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey="openRate" name="Open rate %" stroke="var(--chart-1)" strokeWidth={2} fill="url(#openGrad)" />
                <Area type="monotone" dataKey="clickRate" name="Click rate %" stroke="var(--chart-4)" strokeWidth={2} fill="url(#clickGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel title="Campaign performance" description="Sent vs opened, clicked and failed" className="xl:col-span-2">
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={campaignPerformance} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="name" {...axis} />
                <YAxis {...axis} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)" }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="sent" name="Sent" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="opened" name="Opened" fill="var(--chart-2)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="clicked" name="Clicked" fill="var(--chart-4)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="failed" name="Failed" fill="var(--destructive)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Failed emails" description="Failures per month" >
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={performanceTrend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="month" {...axis} />
                <YAxis {...axis} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)" }} />
                <Bar dataKey="failed" name="Failed" fill="var(--destructive)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel title="Top campaigns" description="Ranked by engagement" className="xl:col-span-2" bodyClassName="p-0">
          <ul className="divide-y divide-border">
            {topCampaigns.map((c, i) => (
              <li key={c.name} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary-soft text-xs font-bold text-primary">
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{c.sent.toLocaleString()} sent</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="w-28">
                    <div className="mb-1 flex justify-between text-[11px] text-muted-foreground">
                      <span>Open</span>
                      <span className="font-semibold text-foreground">{c.openRate}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${c.openRate}%` }} />
                    </div>
                  </div>
                  <div className="w-28">
                    <div className="mb-1 flex justify-between text-[11px] text-muted-foreground">
                      <span>Click</span>
                      <span className="font-semibold text-foreground">{c.clickRate}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-success" style={{ width: `${c.clickRate}%` }} />
                    </div>
                  </div>
                  <span className="hidden whitespace-nowrap text-xs font-semibold text-muted-foreground sm:block">
                    {c.approvalRate}% approved
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Recent activity" description="Latest workflow events" bodyClassName="p-0">
          <ul className="divide-y divide-border">
            {activity.slice(0, 8).map((a) => {
              const Icon = kindIcon[a.kind];
              return (
                <li key={a.id} className="flex gap-3 px-5 py-3.5">
                  <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", kindTone[a.kind])}>
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm text-foreground">
                      <span className="font-semibold">{a.actor}</span> {a.action}{" "}
                      <span className="font-medium">{a.target}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">{a.time}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
