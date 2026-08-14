export type CampaignStatus = "Draft" | "Generating" | "Pending Approval" | "Approved" | "Sending" | "Sent" | "Failed";

export type Campaign = {
  id: string;
  name: string;
  status: CampaignStatus;
  recipients: number;
  generated: number;
  approved: number;
  sent: number;
  createdAt: string;
  owner: string;
};

export type Recipient = {
  id: string;
  name: string;
  email: string;
  company: string;
  role: string;
  campaign: string;
  status: "Imported" | "Generated" | "Approved" | "Rejected" | "Sent" | "Failed";
};

export type GeneratedEmail = {
  id: string;
  recipient: string;
  email: string;
  company: string;
  campaign: string;
  subject: string;
  body: string;
  tone: string;
  status: "Pending Approval" | "Approved" | "Rejected" | "Sent" | "Failed";
  generatedAt: string;
};

export const stats = {
  totalCampaigns: 18,
  totalRecipients: 4820,
  pendingApproval: 236,
  approved: 3104,
  emailsSent: 2871,
  failedEmails: 43,
};

export const campaigns: Campaign[] = [
  { id: "CMP-1041", name: "Q3 Enterprise Outreach", status: "Pending Approval", recipients: 820, generated: 820, approved: 584, sent: 0, createdAt: "2026-08-01", owner: "Admin" },
  { id: "CMP-1040", name: "Product Launch — Atlas 2.0", status: "Sent", recipients: 1240, generated: 1240, approved: 1240, sent: 1216, createdAt: "2026-07-28", owner: "Admin" },
  { id: "CMP-1039", name: "Webinar Invites (EMEA)", status: "Approved", recipients: 460, generated: 460, approved: 460, sent: 0, createdAt: "2026-07-24", owner: "Admin" },
  { id: "CMP-1038", name: "Dormant Account Re-engagement", status: "Generating", recipients: 610, generated: 318, approved: 0, sent: 0, createdAt: "2026-07-21", owner: "Admin" },
  { id: "CMP-1037", name: "Partner Newsletter — July", status: "Sent", recipients: 980, generated: 980, approved: 972, sent: 955, createdAt: "2026-07-12", owner: "Admin" },
  { id: "CMP-1036", name: "Trial Expiry Nudges", status: "Failed", recipients: 310, generated: 310, approved: 298, sent: 255, createdAt: "2026-07-05", owner: "Admin" },
  { id: "CMP-1035", name: "Customer Advisory Board", status: "Draft", recipients: 120, generated: 0, approved: 0, sent: 0, createdAt: "2026-06-30", owner: "Admin" },
];

export const recipients: Recipient[] = [
  { id: "RC-9001", name: "Amelia Hart", email: "amelia.hart@northwind.io", company: "Northwind Labs", role: "VP Marketing", campaign: "Q3 Enterprise Outreach", status: "Generated" },
  { id: "RC-9002", name: "Daniel Osei", email: "d.osei@brightpath.com", company: "Brightpath", role: "Head of Growth", campaign: "Q3 Enterprise Outreach", status: "Approved" },
  { id: "RC-9003", name: "Sofia Ricci", email: "sofia@lumenworks.eu", company: "Lumen Works", role: "CTO", campaign: "Webinar Invites (EMEA)", status: "Approved" },
  { id: "RC-9004", name: "Marcus Feld", email: "marcus.feld@quanta.dev", company: "Quanta", role: "Product Lead", campaign: "Product Launch — Atlas 2.0", status: "Sent" },
  { id: "RC-9005", name: "Priya Nair", email: "priya.nair@finlytics.in", company: "Finlytics", role: "COO", campaign: "Product Launch — Atlas 2.0", status: "Sent" },
  { id: "RC-9006", name: "Tomas Lind", email: "tomas@nordicedge.se", company: "Nordic Edge", role: "CEO", campaign: "Dormant Account Re-engagement", status: "Imported" },
  { id: "RC-9007", name: "Grace Whitmore", email: "grace.w@havenhealth.org", company: "Haven Health", role: "Director of IT", campaign: "Trial Expiry Nudges", status: "Failed" },
  { id: "RC-9008", name: "Kenji Sato", email: "k.sato@orbitalworks.jp", company: "Orbital Works", role: "Engineering Manager", campaign: "Partner Newsletter — July", status: "Sent" },
];

const sampleBody = (name: string, company: string) =>
  `Hi ${name},\n\nI noticed ${company} has been scaling its customer communications this quarter — that usually means more manual email work than anyone signed up for.\n\nOur team helps operations leaders generate personalized outreach from a single spreadsheet, review every message before it goes out, and keep full approval history for compliance.\n\nWould a 15-minute walkthrough next week be useful?\n\nBest regards,\nThe Atlas Team`;

export const generatedEmails: GeneratedEmail[] = [
  { id: "EM-5501", recipient: "Amelia Hart", email: "amelia.hart@northwind.io", company: "Northwind Labs", campaign: "Q3 Enterprise Outreach", subject: "Scaling outreach at Northwind Labs without the manual work", body: sampleBody("Amelia", "Northwind Labs"), tone: "Consultative", status: "Pending Approval", generatedAt: "2026-08-02 09:14" },
  { id: "EM-5502", recipient: "Daniel Osei", email: "d.osei@brightpath.com", company: "Brightpath", campaign: "Q3 Enterprise Outreach", subject: "A faster path from spreadsheet to sent for Brightpath", body: sampleBody("Daniel", "Brightpath"), tone: "Direct", status: "Approved", generatedAt: "2026-08-02 09:14" },
  { id: "EM-5503", recipient: "Sofia Ricci", email: "sofia@lumenworks.eu", company: "Lumen Works", campaign: "Webinar Invites (EMEA)", subject: "Your seat for the EMEA automation webinar", body: sampleBody("Sofia", "Lumen Works"), tone: "Friendly", status: "Approved", generatedAt: "2026-07-25 16:02" },
  { id: "EM-5504", recipient: "Marcus Feld", email: "marcus.feld@quanta.dev", company: "Quanta", campaign: "Product Launch — Atlas 2.0", subject: "Atlas 2.0 is live — here's what changed for Quanta", body: sampleBody("Marcus", "Quanta"), tone: "Announcement", status: "Sent", generatedAt: "2026-07-28 11:41" },
  { id: "EM-5505", recipient: "Priya Nair", email: "priya.nair@finlytics.in", company: "Finlytics", campaign: "Product Launch — Atlas 2.0", subject: "Finlytics + Atlas 2.0: approvals built in", body: sampleBody("Priya", "Finlytics"), tone: "Announcement", status: "Sent", generatedAt: "2026-07-28 11:41" },
  { id: "EM-5506", recipient: "Tomas Lind", email: "tomas@nordicedge.se", company: "Nordic Edge", campaign: "Dormant Account Re-engagement", subject: "Still thinking it over, Tomas?", body: sampleBody("Tomas", "Nordic Edge"), tone: "Warm", status: "Pending Approval", generatedAt: "2026-08-03 08:20" },
  { id: "EM-5507", recipient: "Grace Whitmore", email: "grace.w@havenhealth.org", company: "Haven Health", campaign: "Trial Expiry Nudges", subject: "Your Haven Health trial ends Friday", body: sampleBody("Grace", "Haven Health"), tone: "Urgent", status: "Failed", generatedAt: "2026-07-06 10:05" },
  { id: "EM-5508", recipient: "Kenji Sato", email: "k.sato@orbitalworks.jp", company: "Orbital Works", campaign: "Partner Newsletter — July", subject: "July partner update for Orbital Works", body: sampleBody("Kenji", "Orbital Works"), tone: "Informative", status: "Sent", generatedAt: "2026-07-12 13:30" },
];

export type Activity = { id: string; actor: string; action: string; target: string; time: string; kind: "upload" | "generate" | "approve" | "send" | "fail" };

export const activity: Activity[] = [
  { id: "A1", actor: "Admin", action: "uploaded recipients from", target: "q3-enterprise.xlsx", time: "8 min ago", kind: "upload" },
  { id: "A2", actor: "AI Engine", action: "generated 820 emails for", target: "Q3 Enterprise Outreach", time: "22 min ago", kind: "generate" },
  { id: "A3", actor: "Admin", action: "approved 148 emails in", target: "Q3 Enterprise Outreach", time: "1 hr ago", kind: "approve" },
  { id: "A4", actor: "System", action: "sent 1,216 emails for", target: "Product Launch — Atlas 2.0", time: "5 hrs ago", kind: "send" },
  { id: "A5", actor: "System", action: "failed to deliver 43 emails in", target: "Trial Expiry Nudges", time: "Yesterday", kind: "fail" },
  { id: "A6", actor: "Admin", action: "created campaign", target: "Customer Advisory Board", time: "2 days ago", kind: "upload" },
];

export const sendVolume = [
  { day: "Mon", sent: 320, failed: 6 },
  { day: "Tue", sent: 480, failed: 9 },
  { day: "Wed", sent: 610, failed: 4 },
  { day: "Thu", sent: 540, failed: 11 },
  { day: "Fri", sent: 720, failed: 7 },
  { day: "Sat", sent: 180, failed: 2 },
  { day: "Sun", sent: 210, failed: 4 },
];

export const engagement = [
  { month: "Mar", openRate: 41, replyRate: 8 },
  { month: "Apr", openRate: 46, replyRate: 11 },
  { month: "May", openRate: 52, replyRate: 13 },
  { month: "Jun", openRate: 49, replyRate: 12 },
  { month: "Jul", openRate: 58, replyRate: 16 },
  { month: "Aug", openRate: 61, replyRate: 18 },
];

export type ApprovalEvent = {
  id: string;
  emailId: string;
  recipient: string;
  email: string;
  campaign: string;
  subject: string;
  action: "Approved" | "Rejected";
  actor: string;
  note: string;
  at: string;
};

export const approvalHistory: ApprovalEvent[] = [
  { id: "AH-2011", emailId: "EM-5502", recipient: "Daniel Osei", email: "d.osei@brightpath.com", campaign: "Q3 Enterprise Outreach", subject: "A faster path from spreadsheet to sent for Brightpath", action: "Approved", actor: "Admin", note: "Tone and offer look right", at: "2026-08-02 10:12" },
  { id: "AH-2010", emailId: "EM-5503", recipient: "Sofia Ricci", email: "sofia@lumenworks.eu", campaign: "Webinar Invites (EMEA)", subject: "Your seat for the EMEA automation webinar", action: "Approved", actor: "Admin", note: "Cleared for the EMEA send window", at: "2026-07-25 16:40" },
  { id: "AH-2009", emailId: "EM-5507", recipient: "Grace Whitmore", email: "grace.w@havenhealth.org", campaign: "Trial Expiry Nudges", subject: "Your Haven Health trial ends Friday", action: "Rejected", actor: "Admin", note: "Deadline wording was too aggressive", at: "2026-07-06 11:22" },
  { id: "AH-2008", emailId: "EM-5504", recipient: "Marcus Feld", email: "marcus.feld@quanta.dev", campaign: "Product Launch — Atlas 2.0", subject: "Atlas 2.0 is live — here\u2019s what changed for Quanta", action: "Approved", actor: "Admin", note: "Launch copy approved by marketing", at: "2026-07-28 11:55" },
];

export const performanceTrend = [
  { month: "Mar", sent: 1420, approvalRate: 78, openRate: 41, clickRate: 12, failed: 38 },
  { month: "Apr", sent: 1780, approvalRate: 81, openRate: 46, clickRate: 14, failed: 31 },
  { month: "May", sent: 2160, approvalRate: 84, openRate: 52, clickRate: 17, failed: 26 },
  { month: "Jun", sent: 1990, approvalRate: 83, openRate: 49, clickRate: 15, failed: 34 },
  { month: "Jul", sent: 2540, approvalRate: 88, openRate: 58, clickRate: 21, failed: 22 },
  { month: "Aug", sent: 2871, approvalRate: 91, openRate: 61, clickRate: 24, failed: 43 },
];

export const campaignPerformance = [
  { name: "Q3 Enterprise", sent: 584, opened: 372, clicked: 148, failed: 9 },
  { name: "Atlas 2.0", sent: 1216, opened: 802, clicked: 341, failed: 24 },
  { name: "Webinar EMEA", sent: 460, opened: 291, clicked: 96, failed: 5 },
  { name: "Partner News", sent: 955, opened: 512, clicked: 173, failed: 17 },
  { name: "Trial Expiry", sent: 255, opened: 118, clicked: 34, failed: 43 },
];

export const failureBreakdown = [
  { reason: "Hard bounce", value: 18 },
  { reason: "Soft bounce", value: 11 },
  { reason: "Spam block", value: 8 },
  { reason: "Invalid address", value: 6 },
];

export const topCampaigns = [
  { name: "Product Launch — Atlas 2.0", sent: 1216, openRate: 66, clickRate: 28, approvalRate: 100 },
  { name: "Partner Newsletter — July", sent: 955, openRate: 54, clickRate: 18, approvalRate: 99 },
  { name: "Q3 Enterprise Outreach", sent: 584, openRate: 64, clickRate: 25, approvalRate: 71 },
  { name: "Webinar Invites (EMEA)", sent: 460, openRate: 63, clickRate: 21, approvalRate: 100 },
  { name: "Trial Expiry Nudges", sent: 255, openRate: 46, clickRate: 13, approvalRate: 96 },
];
