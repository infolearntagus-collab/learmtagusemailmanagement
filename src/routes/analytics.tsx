import { createFileRoute } from "@tanstack/react-router";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeader } from "@/components/layout/app-shell";
import { Panel } from "@/components/common/panel";
import { StatCard } from "@/components/dashboard/stat-card";
import { engagement, sendVolume } from "@/lib/mock-data";
import { MailCheck, MousePointerClick, Reply, AlertTriangle } from "lucide-react";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Analytics — AI Email Automation" },
      { name: "description", content: "Send volume, open rates and reply performance across all campaigns." },
      { property: "og:title", content: "Analytics — AI Email Automation" },
      { property: "og:description", content: "Send volume, open rates and reply performance." },
    ],
  }),
  component: Analytics,
});

function Analytics() {
  return (
    <div>
      <PageHeader title="Analytics" description="Performance of your AI generated outreach." />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Emails Sent" value="2,871" icon={MailCheck} tone="success" delta="17%" />
        <StatCard label="Open Rate" value="61%" icon={MousePointerClick} tone="info" delta="4.2%" />
        <StatCard label="Reply Rate" value="18%" icon={Reply} tone="primary" delta="2.6%" />
        <StatCard label="Bounce Rate" value="0.9%" icon={AlertTriangle} tone="destructive" delta="0.3%" deltaDirection="down" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Panel title="Send volume" description="Last 7 days">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sendVolume}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid var(--border)",
                    background: "var(--card)",
                  }}
                />
                <Legend />
                <Bar dataKey="sent" name="Sent" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="failed" name="Failed" fill="var(--destructive)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Engagement trend" description="Open and reply rates by month">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={engagement}>
                <defs>
                  <linearGradient id="open" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="reply" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-4)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="var(--chart-4)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid var(--border)",
                    background: "var(--card)",
                  }}
                />
                <Legend />
                <Area type="monotone" dataKey="openRate" name="Open rate %" stroke="var(--chart-1)" fill="url(#open)" strokeWidth={2} />
                <Area type="monotone" dataKey="replyRate" name="Reply rate %" stroke="var(--chart-4)" fill="url(#reply)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>
    </div>
  );
}
