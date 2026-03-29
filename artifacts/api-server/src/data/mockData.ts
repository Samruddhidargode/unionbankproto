import crypto from "crypto";

export interface Customer {
  cif: string;
  name: string;
  segment: "VIP" | "Premium" | "Retail";
  riskFlags: string[];
  pastComplaintsCount: number;
}

export type ChannelType = "Email" | "WhatsApp" | "Twitter" | "Branch" | "App" | "Portal" | "SMS" | "Phone" | "CPGRAMS" | "INGRAM" | "Ombudsman";

export interface Complaint {
  id: string;
  channel: ChannelType;
  subChannel: string | null;
  refId: string | null;
  timestamp: string;
  customer: Customer;
  text: string;
  translatedText: string;
  product: string;
  type: string;
  severity: "Low" | "Medium" | "High" | "Critical";
  sentiment: "Positive" | "Neutral" | "Negative" | "Very Negative";
  sentimentScore: number;
  keyIssues: string[];
  duplicateOf?: string | null;
  slaDeadline: string;
  assignedTeam: string;
  status: "Open" | "In Progress" | "Resolved" | "Escalated";
  aiDraft: string;
  finalResponse?: string | null;
}

export interface ComplaintDetail extends Complaint {
  history: Complaint[];
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  action: string;
  complaintId: string;
  actor: string;
  hash: string;
  details: string;
}

export function generateHash(data: string): string {
  return crypto.createHash("sha256").update(data + Date.now()).digest("hex").substring(0, 16);
}

const customers: Customer[] = [
  { cif: "CIF001", name: "Rahul Sharma", segment: "VIP", riskFlags: ["High Value", "Senior Citizen"], pastComplaintsCount: 3 },
  { cif: "CIF002", name: "Priya Mehta", segment: "Premium", riskFlags: [], pastComplaintsCount: 1 },
  { cif: "CIF003", name: "Amit Patel", segment: "Retail", riskFlags: ["Dormant Account"], pastComplaintsCount: 5 },
  { cif: "CIF004", name: "Sunita Rao", segment: "VIP", riskFlags: ["High Value", "NRI"], pastComplaintsCount: 2 },
  { cif: "CIF005", name: "Vikram Singh", segment: "Premium", riskFlags: ["Fraud Alert"], pastComplaintsCount: 4 },
  { cif: "CIF006", name: "Deepika Nair", segment: "Retail", riskFlags: [], pastComplaintsCount: 0 },
  { cif: "CIF007", name: "Rajesh Kumar", segment: "VIP", riskFlags: ["Corporate Account"], pastComplaintsCount: 7 },
  { cif: "CIF008", name: "Ananya Joshi", segment: "Premium", riskFlags: [], pastComplaintsCount: 2 },
  { cif: "CIF009", name: "Suresh Verma", segment: "Retail", riskFlags: ["Overdue EMI"], pastComplaintsCount: 6 },
  { cif: "CIF010", name: "Kavita Gupta", segment: "Premium", riskFlags: [], pastComplaintsCount: 1 },
];

const complaintTemplates = [
  {
    product: "UPI", type: "Transaction Failure",
    texts: [
      "Mera UPI payment fail ho gaya but paisa kat gaya account se! Transaction ID: TXN789012. Please refund karo.",
      "UPI transaction failed but amount got debited. Please check and refund immediately.",
      "My UPI payment to merchant failed. Rs. 2500 debited but not credited to merchant.",
    ],
    translated: [
      "My UPI payment failed but money was deducted from account! Transaction ID: TXN789012. Please refund.",
      "UPI transaction failed but amount got debited. Please check and refund immediately.",
      "My UPI payment to merchant failed. Rs. 2500 debited but not credited to merchant.",
    ],
    keyIssues: ["UPI failure", "Amount debited", "Refund pending"],
    aiDrafts: [
      "Dear {name}, We sincerely apologize for the inconvenience caused due to the failed UPI transaction. We have initiated a refund of the debited amount which will be credited within 24-48 hours. Reference number: REF{id}. For any queries, please contact our helpline at 1800-XXX-XXXX. Thank you for your patience.",
    ],
    teams: ["UPI Support Team", "Payments Team"],
    severity: "High" as const,
    sentiment: "Very Negative" as const,
    sentimentScore: -0.85,
  },
  {
    product: "Credit Card", type: "Fraud Alert",
    texts: [
      "Unknown transaction of Rs. 15,000 on my credit card! I did not make this purchase. Card is compromised!",
      "Fraudulent charge on my credit card. Please block immediately and investigate.",
      "Meri credit card pe unknown transaction hai. Maine yeh purchase nahi ki. Please help!",
    ],
    translated: [
      "Unknown transaction of Rs. 15,000 on my credit card! I did not make this purchase. Card is compromised!",
      "Fraudulent charge on my credit card. Please block immediately and investigate.",
      "There is an unknown transaction on my credit card. I did not make this purchase. Please help!",
    ],
    keyIssues: ["Unauthorized transaction", "Card compromise", "Fraud"],
    aiDrafts: [
      "Dear {name}, We have noted your concern about the unauthorized transaction. Your card has been temporarily blocked as a precautionary measure. A dispute has been raised (Ref: DISP{id}) and our fraud team will investigate within 7 working days. You will receive a provisional credit within 48 hours. Please visit the nearest branch with valid ID proof.",
    ],
    teams: ["Fraud Investigation Team", "Credit Card Team"],
    severity: "Critical" as const,
    sentiment: "Very Negative" as const,
    sentimentScore: -0.92,
  },
  {
    product: "Net Banking", type: "Login Issue",
    texts: [
      "Net banking access blocked after 3 failed attempts. Please unlock my account urgently.",
      "Cannot login to net banking. Getting error 'Account Locked'. Need urgent help.",
      "Net banking band ho gaya. Please unlock karo, urgent kaam hai.",
    ],
    translated: [
      "Net banking access blocked after 3 failed attempts. Please unlock my account urgently.",
      "Cannot login to net banking. Getting error Account Locked. Need urgent help.",
      "Net banking is blocked. Please unlock, urgent work is pending.",
    ],
    keyIssues: ["Account locked", "Login failure", "Access denied"],
    aiDrafts: [
      "Dear {name}, We understand the inconvenience caused due to account lockout. Your net banking access has been unlocked. Please use the 'Forgot Password' option to reset your credentials. For security, we recommend changing your password regularly. If you face any further issues, please call 1800-XXX-XXXX.",
    ],
    teams: ["Net Banking Support", "Digital Banking Team"],
    severity: "Medium" as const,
    sentiment: "Negative" as const,
    sentimentScore: -0.65,
  },
  {
    product: "Loans", type: "EMI Deduction",
    texts: [
      "Double EMI deducted this month for home loan. My account shows two deductions. Please refund one.",
      "Loan EMI deducted twice. Account balance insufficient after double deduction.",
      "Home loan EMI double cut ho gaya. Extra amount refund karo please.",
    ],
    translated: [
      "Double EMI deducted this month for home loan. My account shows two deductions. Please refund one.",
      "Loan EMI deducted twice. Account balance insufficient after double deduction.",
      "Home loan EMI deducted twice. Please refund the extra amount.",
    ],
    keyIssues: ["Double deduction", "EMI error", "Refund required"],
    aiDrafts: [
      "Dear {name}, We apologize for the double EMI deduction. Our loan servicing team has confirmed the error and the excess amount of Rs. will be credited back to your account within 2 working days. A compensation of Rs. 100 will also be provided. Reference: REF{id}.",
    ],
    teams: ["Loans Team", "EMI Processing Team"],
    severity: "High" as const,
    sentiment: "Negative" as const,
    sentimentScore: -0.78,
  },
  {
    product: "Demat", type: "Trade Error",
    texts: [
      "My stock sell order was not executed but shown as executed. Loss of Rs. 8,000 due to this error.",
      "Demat account trade settlement failed. Shares not credited.",
      "Stock transaction failed. Please investigate and compensate for the loss.",
    ],
    translated: [
      "My stock sell order was not executed but shown as executed. Loss of Rs. 8,000 due to this error.",
      "Demat account trade settlement failed. Shares not credited.",
      "Stock transaction failed. Please investigate and compensate for the loss.",
    ],
    keyIssues: ["Trade execution failure", "Settlement error", "Financial loss"],
    aiDrafts: [
      "Dear {name}, We regret the inconvenience regarding the trade execution issue. Our Demat operations team is investigating the matter. The trade has been marked for review (Ref: TRD{id}). We will provide an update within 24 hours. Any financial loss due to system error will be compensated as per SEBI guidelines.",
    ],
    teams: ["Demat Operations", "Trading Support Team"],
    severity: "Critical" as const,
    sentiment: "Very Negative" as const,
    sentimentScore: -0.88,
  },
];

let complaints: Complaint[] = [];
export const auditLog: AuditEntry[] = [];
let complaintCounter = 1;

function addAuditEntry(action: string, complaintId: string, details: string) {
  const entry: AuditEntry = {
    id: `AUD${String(auditLog.length + 1).padStart(4, "0")}`,
    timestamp: new Date().toISOString(),
    action,
    complaintId,
    actor: "System",
    hash: generateHash(`${action}-${complaintId}-${details}`),
    details,
  };
  auditLog.unshift(entry);
  if (auditLog.length > 100) auditLog.pop();
}

// Channel metadata: SLA multiplier and severity override per channel
const channelMeta: Record<string, { slaMultiplier: number; severityOverride?: Complaint["severity"]; team?: string }> = {
  "Portal":      { slaMultiplier: 1.0 },
  "Email":       { slaMultiplier: 1.0 },
  "SMS":         { slaMultiplier: 1.5 },
  "WhatsApp":    { slaMultiplier: 1.0 },
  "Twitter":     { slaMultiplier: 0.5 }, // Social media — faster SLA
  "App":         { slaMultiplier: 1.0 },
  "Branch":      { slaMultiplier: 1.2 },
  "Phone":       { slaMultiplier: 0.8 },
  "CPGRAMS":     { slaMultiplier: 0.7, team: "Regulatory Compliance Team" },
  "INGRAM":      { slaMultiplier: 0.6, team: "Regulatory Compliance Team" },
  "Ombudsman":   { slaMultiplier: 0.3, severityOverride: "Critical", team: "Legal & Ombudsman Cell" },
};

const subChannelTexts: Record<string, string> = {
  "Fraud Helpline":         "I received a call from someone posing as a bank official asking for my OTP. I suspect phishing fraud on my account.",
  "Premium Helpline":       "As a premium customer, I expect priority service. My account has been blocked without any notice or explanation.",
  "NRI Helpline":           "I am an NRI customer. My remittance from US has not been credited to my account for 5 days. SWIFT ref: SWT2026.",
  "Branch Register":        "Customer visited branch and lodged complaint regarding passbook not being updated for 2 months.",
  "Suggestion Box":         "ATM at MG Road branch frequently runs out of cash. Needs replenishment twice a day.",
  "Branch Manager":         "Escalation from Branch Manager: Customer has been waiting 10 days for loan disbursement after all documents submitted.",
  "Customer Day":           "Complaint raised on 15th Customer Day: Net banking not accessible from mobile browser.",
  "Internal Ombudsman":     "IO escalation: Customer complaint unresolved for over 30 days. Bank has failed to provide adequate redressal.",
  "Banking Ombudsman (RBI)":"RBI Ombudsman case: Customer claims Rs. 45,000 fraudulent withdrawal. Bank denied liability. Escalated to RBI.",
  "Nodal Officer (Pensioner)":"Pensioner complaint via CPPC: Pension not credited for 2nd consecutive month.",
  "Grievance Redressal Week":"Batch complaint from GRW: Multiple customers reporting delayed NEFT credits.",
  "CPGRAMS Portal":         "CPGRAMS registered complaint: Loan account closure not processed despite full repayment 3 months ago.",
  "INGRAM Portal":          "INGRAM complaint (45-day SLA): Account frozen without prior intimation. Customer demands immediate resolution.",
};

function generateRefId(channel: string): string {
  const prefixMap: Record<string, string> = {
    "CPGRAMS": "CPG/2026/",
    "INGRAM": "ING/2026/",
    "Ombudsman": "BO/MUM/2026/",
    "Portal": "GRP/",
    "SMS": "SMS/",
    "Phone": "IVR/",
    "Email": "EML/",
  };
  const prefix = prefixMap[channel] || "REF/";
  return prefix + Math.floor(Math.random() * 90000 + 10000).toString();
}

export function createComplaintFromInput(
  channel: string,
  text: string,
  customerId: string,
  subChannel?: string,
  refId?: string | null,
  metadata?: Record<string, unknown> | null
): Complaint {
  // Pick product template from text keywords or random
  const template = complaintTemplates.find(t =>
    text.toLowerCase().includes(t.product.toLowerCase().replace(" ", ""))
  ) || complaintTemplates[Math.floor(Math.random() * complaintTemplates.length)];

  // Special NRI or pensioner customer overrides
  let customer = customers.find(c => c.cif === customerId) || customers[Math.floor(Math.random() * customers.length)];
  if (subChannel === "NRI Helpline") {
    customer = { ...customer, segment: "VIP", riskFlags: [...customer.riskFlags, "NRI"] };
  }
  if (subChannel === "Premium Helpline") {
    customer = { ...customer, segment: "VIP" };
  }
  if (subChannel === "Nodal Officer (Pensioner)") {
    customer = { ...customer, riskFlags: [...customer.riskFlags, "Pensioner"] };
  }

  const id = `C${String(complaintCounter++).padStart(3, "0")}`;

  // Channel-specific SLA
  const meta = channelMeta[channel] || { slaMultiplier: 1.0 };
  let baseSeverity = meta.severityOverride || template.severity;
  if (subChannel === "Fraud Helpline") baseSeverity = "Critical";

  const baseSlaHours: Record<string, number> = { Critical: 1, High: 4, Medium: 8, Low: 24 };
  const sla = new Date();
  sla.setHours(sla.getHours() + Math.round(baseSlaHours[baseSeverity] * meta.slaMultiplier));

  const existingSimilar = complaints.find(c =>
    c.product === template.product && c.status !== "Resolved" && c.id !== id
  );

  const aiDraft = template.aiDrafts[Math.floor(Math.random() * template.aiDrafts.length)]
    .replace("{name}", customer.name)
    .replace("{id}", id);

  const generatedRefId = refId ?? (["CPGRAMS", "INGRAM", "Ombudsman", "Portal", "Phone", "SMS"].includes(channel)
    ? generateRefId(channel)
    : null);

  const complaint: Complaint = {
    id,
    channel: channel as Complaint["channel"],
    subChannel: subChannel ?? null,
    refId: generatedRefId,
    timestamp: new Date().toISOString(),
    customer,
    text,
    translatedText: template.translated[Math.floor(Math.random() * template.translated.length)],
    product: template.product,
    type: template.type,
    severity: baseSeverity,
    sentiment: baseSeverity === "Critical" ? "Very Negative" : template.sentiment,
    sentimentScore: template.sentimentScore + (Math.random() * 0.1 - 0.05),
    keyIssues: template.keyIssues,
    duplicateOf: existingSimilar?.id ?? null,
    slaDeadline: sla.toISOString(),
    assignedTeam: meta.team || template.teams[Math.floor(Math.random() * template.teams.length)],
    status: "Open",
    aiDraft,
    finalResponse: null,
  };

  complaints.push(complaint);
  const auditDetail = `New ${template.product} complaint from ${customer.name} via ${subChannel || channel}${generatedRefId ? ` (Ref: ${generatedRefId})` : ""}`;
  addAuditEntry("COMPLAINT_CREATED", id, auditDetail);
  return complaint;
}

function seedInitialComplaints() {
  const channels: Complaint["channel"][] = ["Email", "WhatsApp", "Twitter", "Branch", "App", "Portal", "Phone", "CPGRAMS"];
  const subChannels = [null, null, null, "Branch Register", null, "Online Grievance Portal", "24x7 Call Centre", "CPGRAMS Portal"];

  complaintTemplates.forEach((template, idx) => {
    const customer = customers[idx % customers.length];
    const id = `C${String(complaintCounter++).padStart(3, "0")}`;

    const sla = new Date();
    const hoursMap: Record<string, number> = { Critical: 1, High: 4, Medium: 8, Low: 24 };
    sla.setHours(sla.getHours() + hoursMap[template.severity] - Math.floor(Math.random() * 2));

    const aiDraft = template.aiDrafts[0]
      .replace("{name}", customer.name)
      .replace("{id}", id);

    const ch = channels[idx % channels.length];
    const sub = subChannels[idx % subChannels.length];

    const complaint: Complaint = {
      id,
      channel: ch,
      subChannel: sub,
      refId: ["CPGRAMS", "Portal", "Phone"].includes(ch) ? generateRefId(ch) : null,
      timestamp: new Date(Date.now() - Math.random() * 3600000).toISOString(),
      customer,
      text: template.texts[0],
      translatedText: template.translated[0],
      product: template.product,
      type: template.type,
      severity: template.severity,
      sentiment: template.sentiment,
      sentimentScore: template.sentimentScore,
      keyIssues: template.keyIssues,
      duplicateOf: null,
      slaDeadline: sla.toISOString(),
      assignedTeam: template.teams[0],
      status: idx === 2 ? "In Progress" : "Open",
      aiDraft,
      finalResponse: null,
    };

    complaints.push(complaint);
    addAuditEntry("COMPLAINT_CREATED", id, `Seeded ${template.product} complaint from ${customer.name} via ${sub || ch}`);
  });

  // Add varied complaints including escalation channels
  const extraChannels: Complaint["channel"][] = ["INGRAM", "Ombudsman", "SMS", "Twitter", "WhatsApp"];
  const extraSubs = ["INGRAM Portal", "Banking Ombudsman (RBI)", null, null, null];

  for (let i = 0; i < 5; i++) {
    const template = complaintTemplates[i % complaintTemplates.length];
    const customer = customers[(i + 5) % customers.length];
    const id = `C${String(complaintCounter++).padStart(3, "0")}`;

    const sla = new Date();
    const hoursMap: Record<string, number> = { Critical: 1, High: 4, Medium: 8, Low: 24 };
    sla.setHours(sla.getHours() + hoursMap[template.severity]);

    const aiDraft = template.aiDrafts[0]
      .replace("{name}", customer.name)
      .replace("{id}", id);

    const ch = extraChannels[i % extraChannels.length];
    const sub = extraSubs[i % extraSubs.length];

    const complaint: Complaint = {
      id,
      channel: ch,
      subChannel: sub,
      refId: ["INGRAM", "Ombudsman"].includes(ch) ? generateRefId(ch) : null,
      timestamp: new Date(Date.now() - Math.random() * 7200000).toISOString(),
      customer,
      text: template.texts[Math.min(i % template.texts.length, template.texts.length - 1)],
      translatedText: template.translated[Math.min(i % template.translated.length, template.translated.length - 1)],
      product: template.product,
      type: template.type,
      severity: i === 0 ? "Critical" : i === 1 ? "Critical" : template.severity,
      sentiment: i < 2 ? "Very Negative" : template.sentiment,
      sentimentScore: template.sentimentScore,
      keyIssues: template.keyIssues,
      duplicateOf: i < 3 ? complaints[i]?.id ?? null : null,
      slaDeadline: sla.toISOString(),
      assignedTeam: i < 2 ? "Legal & Ombudsman Cell" : template.teams[0],
      status: i === 2 ? "Resolved" : i === 4 ? "Escalated" : "Open",
      aiDraft,
      finalResponse: i === 2 ? "Issue has been resolved and refund processed." : null,
    };

    complaints.push(complaint);
    addAuditEntry("COMPLAINT_CREATED", id, `Seeded ${template.product} complaint via ${sub || ch}`);
  }
}

seedInitialComplaints();

export function getComplaints(): Complaint[] {
  return complaints;
}

export function getComplaintById(id: string): Complaint | undefined {
  return complaints.find(c => c.id === id);
}

export function getComplaintDetail(id: string): ComplaintDetail | undefined {
  const complaint = complaints.find(c => c.id === id);
  if (!complaint) return undefined;

  const history = complaints.filter(
    c => c.customer.cif === complaint.customer.cif && c.id !== id
  );

  return { ...complaint, history };
}

export function respondToComplaint(id: string, response: string, action: string): Complaint | undefined {
  const complaint = complaints.find(c => c.id === id);
  if (!complaint) return undefined;

  complaint.finalResponse = response;
  complaint.status = "Resolved";

  addAuditEntry(
    action === "accept" ? "DRAFT_ACCEPTED" : "RESPONSE_EDITED",
    id,
    `Agent ${action === "accept" ? "accepted AI draft" : "edited and sent"} response`
  );

  return complaint;
}

export function escalateComplaint(id: string, team: string, reason: string): Complaint | undefined {
  const complaint = complaints.find(c => c.id === id);
  if (!complaint) return undefined;

  complaint.status = "Escalated";
  complaint.assignedTeam = team;

  addAuditEntry("COMPLAINT_ESCALATED", id, `Escalated to ${team}: ${reason}`);

  return complaint;
}

export function getAuditLog(): AuditEntry[] {
  return auditLog;
}

// Analytics data
export function getTrendsData() {
  const now = new Date();
  const timeSeries = [];
  for (let i = 11; i >= 0; i--) {
    const t = new Date(now.getTime() - i * 5 * 60000);
    timeSeries.push({
      time: t.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
      UPI: Math.floor(Math.random() * 8) + 3,
      CreditCard: Math.floor(Math.random() * 6) + 2,
      NetBanking: Math.floor(Math.random() * 5) + 1,
      Loans: Math.floor(Math.random() * 4) + 1,
      Demat: Math.floor(Math.random() * 3) + 1,
    });
  }

  const resolved = complaints.filter(c => c.status === "Resolved").length;

  return {
    timeSeries,
    channelBreakdown: [
      { channel: "Email", count: complaints.filter(c => c.channel === "Email").length },
      { channel: "WhatsApp", count: complaints.filter(c => c.channel === "WhatsApp").length },
      { channel: "Twitter", count: complaints.filter(c => c.channel === "Twitter").length },
      { channel: "Branch", count: complaints.filter(c => c.channel === "Branch").length },
      { channel: "App", count: complaints.filter(c => c.channel === "App").length },
    ],
    totalToday: complaints.length,
    resolvedToday: resolved,
    avgResolutionTime: 2.4,
  };
}

export function getRootCauseData() {
  return {
    paretoData: [
      { cause: "App Version 2.5 Bug", count: 42, percentage: 38 },
      { cause: "Network Timeout", count: 28, percentage: 25 },
      { cause: "Bank Server Downtime", count: 18, percentage: 16 },
      { cause: "Incorrect MPIN", count: 12, percentage: 11 },
      { cause: "VPA Not Found", count: 7, percentage: 6 },
      { cause: "Daily Limit Exceeded", count: 5, percentage: 4 },
    ],
    fishboneCategories: [
      { category: "Technology", items: ["App v2.5 bug", "Server timeout", "API failure"] },
      { category: "Process", items: ["No retry logic", "Slow reconciliation", "Manual escalation"] },
      { category: "People", items: ["Agent training gap", "Incorrect data entry"] },
      { category: "Policy", items: ["Low UPI limit", "Strict fraud rules", "KYC delays"] },
      { category: "Environment", items: ["Peak hour load", "Network congestion"] },
    ],
    topProduct: "UPI",
    topCause: "App Version 2.5 Bug",
  };
}

export function getWordCloudData() {
  return [
    { text: "UPI Failure", value: 85 },
    { text: "Refund", value: 72 },
    { text: "Transaction", value: 68 },
    { text: "Fraud", value: 55 },
    { text: "Net Banking", value: 50 },
    { text: "EMI", value: 48 },
    { text: "Credit Card", value: 45 },
    { text: "Blocked", value: 42 },
    { text: "Pending", value: 38 },
    { text: "Amount Deducted", value: 35 },
    { text: "OTP", value: 32 },
    { text: "Login Issue", value: 30 },
    { text: "Demat", value: 28 },
    { text: "Settlement", value: 25 },
    { text: "Interest", value: 22 },
    { text: "ATM", value: 20 },
    { text: "NEFT", value: 18 },
    { text: "RTGS", value: 15 },
    { text: "Passbook", value: 12 },
    { text: "Branch", value: 10 },
  ];
}

export function getKnowledgeGraphData() {
  return {
    nodes: [
      { id: "upi", label: "UPI", type: "product", size: 30 },
      { id: "cc", label: "Credit Card", type: "product", size: 25 },
      { id: "nb", label: "Net Banking", type: "product", size: 20 },
      { id: "loans", label: "Loans", type: "product", size: 18 },
      { id: "demat", label: "Demat", type: "product", size: 15 },
      { id: "b1", label: "Mumbai North", type: "branch", size: 20 },
      { id: "b2", label: "Delhi Central", type: "branch", size: 18 },
      { id: "b3", label: "Bengaluru South", type: "branch", size: 16 },
      { id: "c1", label: "Cluster: TXN Fail", type: "cluster", size: 22 },
      { id: "c2", label: "Cluster: Fraud", type: "cluster", size: 18 },
      { id: "c3", label: "Cluster: Login", type: "cluster", size: 14 },
      { id: "app25", label: "App v2.5", type: "rootcause", size: 12 },
      { id: "netissue", label: "Network Issue", type: "rootcause", size: 10 },
    ],
    links: [
      { source: "upi", target: "c1", label: "causes" },
      { source: "upi", target: "b1", label: "from" },
      { source: "upi", target: "b2", label: "from" },
      { source: "cc", target: "c2", label: "causes" },
      { source: "cc", target: "b3", label: "from" },
      { source: "nb", target: "c3", label: "causes" },
      { source: "nb", target: "b1", label: "from" },
      { source: "c1", target: "app25", label: "rootcause" },
      { source: "c1", target: "netissue", label: "rootcause" },
      { source: "c2", target: "b2", label: "from" },
      { source: "loans", target: "b3", label: "from" },
      { source: "demat", target: "b1", label: "from" },
    ],
  };
}

export function generateRegulatoryCSV(): string {
  const headers = [
    "Complaint ID", "Date", "Customer CIF", "Customer Name", "Segment",
    "Channel", "Product", "Type", "Severity", "Status",
    "Assigned Team", "SLA Deadline", "Final Response", "Key Issues"
  ].join(",");

  const rows = complaints.map(c => [
    c.id,
    new Date(c.timestamp).toLocaleDateString("en-IN"),
    c.customer.cif,
    `"${c.customer.name}"`,
    c.customer.segment,
    c.channel,
    c.product,
    c.type,
    c.severity,
    c.status,
    `"${c.assignedTeam}"`,
    new Date(c.slaDeadline).toLocaleDateString("en-IN"),
    `"${c.finalResponse ?? "Pending"}"`,
    `"${c.keyIssues.join("; ")}"`,
  ].join(","));

  return [headers, ...rows].join("\n");
}
