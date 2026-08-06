import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  activity as seedActivity,
  campaigns as seedCampaigns,
  generatedEmails as seedEmails,
  recipients as seedRecipients,
  type Activity,
  type Campaign,
  type GeneratedEmail,
  type Recipient,
} from "@/lib/mock-data";

type State = {
  campaigns: Campaign[];
  recipients: Recipient[];
  emails: GeneratedEmail[];
  activity: Activity[];
};

let seq = 1;
const nextId = (prefix: string) => `${prefix}-${Date.now().toString().slice(-5)}${seq++}`;

const now = () =>
  new Date().toISOString().slice(0, 16).replace("T", " ");

const today = () => new Date().toISOString().slice(0, 10);

const bodyFor = (name: string, company: string) =>
  `Hi ${name.split(" ")[0]},\n\nI noticed ${company} has been scaling its customer communications this quarter — that usually means more manual email work than anyone signed up for.\n\nOur team helps operations leaders generate personalized outreach from a single spreadsheet, review every message before it goes out, and keep full approval history for compliance.\n\nWould a 15-minute walkthrough next week be useful?\n\nBest regards,\nThe Atlas Team`;

const SAMPLE_ROWS = [
  { name: "Elena Vasquez", email: "elena@brookfieldco.com", company: "Brookfield Co", role: "VP Sales" },
  { name: "Owen Mitchell", email: "owen.m@lightwave.io", company: "Lightwave", role: "Head of Ops" },
  { name: "Hana Kimura", email: "hana@sakuratech.jp", company: "Sakura Tech", role: "CMO" },
  { name: "Luis Moreno", email: "luis@velaris.es", company: "Velaris", role: "Founder" },
  { name: "Ruth Adeyemi", email: "ruth@kolagroup.ng", company: "Kola Group", role: "Director" },
];

type WorkflowValue = State & {
  stats: {
    totalCampaigns: number;
    totalRecipients: number;
    pendingApproval: number;
    approved: number;
    emailsSent: number;
    failedEmails: number;
  };
  uploadRecipients: (fileName: string) => { campaign: Campaign; added: number };
  createCampaign: (input: { name: string; fileName?: string | undefined; owner?: string | undefined }) => Campaign;
  deleteCampaign: (id: string) => void;
  generateEmails: (campaignId?: string) => number;
  generateEmailForRecipient: (recipientId: string) => GeneratedEmail | null;
  approveEmail: (id: string) => void;
  rejectEmail: (id: string) => void;
  updateEmail: (id: string, patch: { subject: string; body: string }) => void;
  approveAllPending: () => number;
  rejectAllPending: () => number;
  sendApproved: () => number;
};

const Ctx = createContext<WorkflowValue | null>(null);

export function WorkflowProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({
    campaigns: seedCampaigns,
    recipients: seedRecipients,
    emails: seedEmails,
    activity: seedActivity,
  });

  const log = (s: State, entry: Omit<Activity, "id" | "time">): State => ({
    ...s,
    activity: [{ id: nextId("A"), time: "just now", ...entry }, ...s.activity].slice(0, 12),
  });

  const uploadRecipients = useCallback((fileName: string) => {
    const campaign: Campaign = {
      id: nextId("CMP"),
      name: fileName.replace(/\.(xlsx|xls|csv)$/i, "") || "Imported list",
      status: "Draft",
      recipients: SAMPLE_ROWS.length,
      generated: 0,
      approved: 0,
      sent: 0,
      createdAt: today(),
      owner: "Admin",
    };
    const newRecipients: Recipient[] = SAMPLE_ROWS.map((r) => ({
      id: nextId("RC"),
      ...r,
      campaign: campaign.name,
      status: "Imported",
    }));

    setState((s) =>
      log(
        {
          ...s,
          campaigns: [campaign, ...s.campaigns],
          recipients: [...newRecipients, ...s.recipients],
        },
        { actor: "Admin", action: "uploaded recipients from", target: fileName, kind: "upload" },
      ),
    );

    return { campaign, added: newRecipients.length };
  }, []);

  const createCampaign = useCallback(
    ({ name, fileName, owner = "Admin" }: { name: string; fileName?: string | undefined; owner?: string | undefined }) => {
      const campaign: Campaign = {
        id: nextId("CMP"),
        name: name.trim() || "Untitled campaign",
        status: "Draft",
        recipients: SAMPLE_ROWS.length,
        generated: 0,
        approved: 0,
        sent: 0,
        createdAt: today(),
        owner,
      };
      const newRecipients: Recipient[] = SAMPLE_ROWS.map((r) => ({
        id: nextId("RC"),
        ...r,
        campaign: campaign.name,
        status: "Imported",
      }));

      setState((s) =>
        log(
          {
            ...s,
            campaigns: [campaign, ...s.campaigns],
            recipients: [...newRecipients, ...s.recipients],
          },
          {
            actor: owner,
            action: "created campaign",
            target: fileName ? `${campaign.name} (${fileName})` : campaign.name,
            kind: "upload",
          },
        ),
      );

      return campaign;
    },
    [],
  );

  const deleteCampaign = useCallback((id: string) => {
    setState((s) => {
      const campaign = s.campaigns.find((c) => c.id === id);
      if (!campaign) return s;
      return log(
        {
          ...s,
          campaigns: s.campaigns.filter((c) => c.id !== id),
          recipients: s.recipients.filter((r) => r.campaign !== campaign.name),
          emails: s.emails.filter((e) => e.campaign !== campaign.name),
        },
        { actor: "Admin", action: "deleted campaign", target: campaign.name, kind: "fail" },
      );
    });
  }, []);



  const generateEmails = useCallback((campaignId?: string) => {
    let count = 0;
    setState((s) => {
      const campaignNames = campaignId
        ? s.campaigns.filter((c) => c.id === campaignId).map((c) => c.name)
        : null;

      const targets = s.recipients.filter(
        (r) =>
          r.status === "Imported" && (!campaignNames || campaignNames.includes(r.campaign)),
      );
      if (!targets.length) return s;
      count = targets.length;

      const created: GeneratedEmail[] = targets.map((r) => ({
        id: nextId("EM"),
        recipient: r.name,
        email: r.email,
        company: r.company,
        campaign: r.campaign,
        subject: `Scaling outreach at ${r.company} without the manual work`,
        body: bodyFor(r.name, r.company),
        tone: "Consultative",
        status: "Pending Approval",
        generatedAt: now(),
      }));

      const touched = new Set(targets.map((r) => r.campaign));

      return log(
        {
          ...s,
          emails: [...created, ...s.emails],
          recipients: s.recipients.map((r) =>
            targets.some((t) => t.id === r.id) ? { ...r, status: "Generated" } : r,
          ),
          campaigns: s.campaigns.map((c) =>
            touched.has(c.name)
              ? {
                  ...c,
                  status: "Pending Approval",
                  generated: c.generated + targets.filter((t) => t.campaign === c.name).length,
                }
              : c,
          ),
        },
        {
          actor: "AI Engine",
          action: `generated ${created.length} emails for`,
          target: [...touched].join(", "),
          kind: "generate",
        },
      );
    });
    return count;
  }, []);

  const generateEmailForRecipient = useCallback((recipientId: string) => {
    let created: GeneratedEmail | null = null;
    setState((s) => {
      const r = s.recipients.find((x) => x.id === recipientId);
      if (!r) return s;
      const email: GeneratedEmail = {
        id: nextId("EM"),
        recipient: r.name,
        email: r.email,
        company: r.company,
        campaign: r.campaign,
        subject: `Scaling outreach at ${r.company} without the manual work`,
        body: bodyFor(r.name, r.company),
        tone: "Consultative",
        status: "Pending Approval",
        generatedAt: now(),
      };
      created = email;
      return log(
        {
          ...s,
          emails: [email, ...s.emails.filter((e) => !(e.email === r.email && e.campaign === r.campaign))],
          recipients: s.recipients.map((x) => (x.id === r.id ? { ...x, status: "Generated" } : x)),
          campaigns: s.campaigns.map((c) =>
            c.name === r.campaign
              ? { ...c, status: "Pending Approval", generated: c.generated + 1 }
              : c,
          ),
        },
        {
          actor: "AI Engine",
          action: "generated an email for",
          target: r.name,
          kind: "generate",
        },
      );
    });
    return created;
  }, []);

  const setEmailStatus = (
    s: State,
    ids: string[],
    status: GeneratedEmail["status"],
    recipientStatus?: Recipient["status"],
  ): State => {
    const affected = s.emails.filter((e) => ids.includes(e.id));
    return {
      ...s,
      emails: s.emails.map((e) => (ids.includes(e.id) ? { ...e, status } : e)),
      recipients: recipientStatus
        ? s.recipients.map((r) =>
            affected.some((e) => e.email === r.email) ? { ...r, status: recipientStatus } : r,
          )
        : s.recipients,
    };
  };

  const approveEmail = useCallback((id: string) => {
    setState((s) => {
      const email = s.emails.find((e) => e.id === id);
      if (!email) return s;
      const next = setEmailStatus(s, [id], "Approved", "Approved");
      return log(
        {
          ...next,
          campaigns: next.campaigns.map((c) =>
            c.name === email.campaign ? { ...c, approved: c.approved + 1, status: "Approved" } : c,
          ),
        },
        { actor: "Admin", action: "approved an email in", target: email.campaign, kind: "approve" },
      );
    });
  }, []);

  const rejectEmail = useCallback((id: string) => {
    setState((s) => {
      const email = s.emails.find((e) => e.id === id);
      if (!email) return s;
      return log(setEmailStatus(s, [id], "Failed", "Failed"), {
        actor: "Admin",
        action: "rejected an email in",
        target: email.campaign,
        kind: "fail",
      });
    });
  }, []);

  const updateEmail = useCallback((id: string, patch: { subject: string; body: string }) => {
    setState((s) => ({
      ...s,
      emails: s.emails.map((e) => (e.id === id ? { ...e, ...patch, generatedAt: now() } : e)),
    }));
  }, []);

  const approveAllPending = useCallback(() => {
    let count = 0;
    setState((s) => {
      const pending = s.emails.filter((e) => e.status === "Pending Approval");
      if (!pending.length) return s;
      count = pending.length;
      const next = setEmailStatus(
        s,
        pending.map((e) => e.id),
        "Approved",
        "Approved",
      );
      return log(
        {
          ...next,
          campaigns: next.campaigns.map((c) => {
            const n = pending.filter((e) => e.campaign === c.name).length;
            return n ? { ...c, approved: c.approved + n, status: "Approved" } : c;
          }),
        },
        {
          actor: "Admin",
          action: `approved ${pending.length} emails across`,
          target: "the review queue",
          kind: "approve",
        },
      );
    });
    return count;
  }, []);

  const rejectAllPending = useCallback(() => {
    let count = 0;
    setState((s) => {
      const pending = s.emails.filter((e) => e.status === "Pending Approval");
      if (!pending.length) return s;
      count = pending.length;
      return log(
        setEmailStatus(
          s,
          pending.map((e) => e.id),
          "Failed",
          "Failed",
        ),
        {
          actor: "Admin",
          action: `rejected ${pending.length} emails in`,
          target: "the review queue",
          kind: "fail",
        },
      );
    });
    return count;
  }, []);

  const sendApproved = useCallback(() => {
    let count = 0;
    setState((s) => {
      const approved = s.emails.filter((e) => e.status === "Approved");
      if (!approved.length) return s;
      count = approved.length;
      const next = setEmailStatus(
        s,
        approved.map((e) => e.id),
        "Sent",
        "Sent",
      );
      return log(
        {
          ...next,
          emails: next.emails.map((e) =>
            approved.some((a) => a.id === e.id) ? { ...e, generatedAt: now() } : e,
          ),
          campaigns: next.campaigns.map((c) => {
            const n = approved.filter((e) => e.campaign === c.name).length;
            return n ? { ...c, sent: c.sent + n, status: "Sent" } : c;
          }),
        },
        {
          actor: "System",
          action: `sent ${approved.length} emails from`,
          target: "the approved queue",
          kind: "send",
        },
      );
    });
    return count;
  }, []);

  const value = useMemo<WorkflowValue>(() => {
    const stats = {
      totalCampaigns: state.campaigns.length,
      totalRecipients: state.recipients.length,
      pendingApproval: state.emails.filter((e) => e.status === "Pending Approval").length,
      approved: state.emails.filter((e) => e.status === "Approved").length,
      emailsSent: state.emails.filter((e) => e.status === "Sent").length,
      failedEmails: state.emails.filter((e) => e.status === "Failed").length,
    };
    return {
      ...state,
      stats,
      uploadRecipients,
      createCampaign,
      deleteCampaign,
      generateEmails,
      generateEmailForRecipient,
      approveEmail,
      rejectEmail,
      updateEmail,
      approveAllPending,
      rejectAllPending,
      sendApproved,
    };
  }, [
    state,
    uploadRecipients,
    createCampaign,
    deleteCampaign,
    generateEmails,
    generateEmailForRecipient,
    approveEmail,
    rejectEmail,
    updateEmail,
    approveAllPending,
    rejectAllPending,
    sendApproved,
  ]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useWorkflow() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useWorkflow must be used inside WorkflowProvider");
  return ctx;
}
