import type { Campaign, GeneratedEmail, Recipient } from "@/lib/mock-data";

export type CampaignMetrics = {
  total: number;
  pending: number;
  approved: number;
  sent: number;
  failed: number;
  progress: number;
};

export function campaignMetrics(
  campaign: Campaign,
  emails: GeneratedEmail[],
  recipients: Recipient[],
): CampaignMetrics {
  const own = emails.filter((e) => e.campaign === campaign.name);
  const ownRecipients = recipients.filter((r) => r.campaign === campaign.name);

  const total = ownRecipients.length || campaign.recipients;
  const pending = own.length
    ? own.filter((e) => e.status === "Pending Approval").length
    : Math.max(campaign.generated - campaign.approved, 0);
  const approved = own.length
    ? own.filter((e) => e.status === "Approved").length
    : Math.max(campaign.approved - campaign.sent, 0);
  const sent = own.length ? own.filter((e) => e.status === "Sent").length : campaign.sent;
  const failed = own.length ? own.filter((e) => e.status === "Failed").length : 0;
  const progress = total ? Math.min(Math.round((sent / total) * 100), 100) : 0;

  return { total, pending, approved, sent, failed, progress };
}
