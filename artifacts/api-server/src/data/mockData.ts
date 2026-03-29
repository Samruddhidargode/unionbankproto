import crypto from "crypto";

export interface Customer {
  cif: string;
  name: string;
  segment: "VIP" | "Premium" | "Retail";
  riskFlags: string[];
  pastComplaintsCount: number;
}

export interface Complaint {
  id: string;
  channel: "Email" | "WhatsApp" | "Twitter" | "Branch" | "App";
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

export function createComplaintFromInput(channel: string, text: string, customerId: string): Complaint {
  const template = complaintTemplates.find(t =>
    text.toLowerCase().includes(t.product.toLowerCase().replace(" ", ""))
  ) || complaintTemplates[Math.floor(Math.random() * complaintTemplates.length)];

  const customer = customers.find(c => c.cif === customerId) || customers[Math.floor(Math.random() * customers.length)];
  const id = `C${String(complaintCounter++).padStart(3, "0")}`;

  const sla = new Date();
  if (template.severity === "Critical") sla.setHours(sla.getHours() + 1);
  else if (template.severity === "High") sla.setHours(sla.getHours() + 4);
  else if (template.severity === "Medium") sla.setHours(sla.getHours() + 8);
  else sla.setHours(sla.getHours() + 24);

  const existingSimilar = complaints.find(c =>
    c.product === template.product && c.status !== "Resolved" && c.id !== id
  );

  const aiDraftTemplate = template.aiDrafts[Math.floor(Math.random() * template.aiDrafts.length)];
  const aiDraft = aiDraftTemplate
    .replace("{name}", customer.name)
    .replace("{id}", id);

  const complaint: Complaint = {
    id,
    channel: channel as Complaint["channel"],
    timestamp: new Date().toISOString(),
    customer,
    text,
    translatedText: template.translated[Math.floor(Math.random() * template.translated.length)],
    product: template.product,
    type: template.type,
    severity: template.severity,
    sentiment: template.sentiment,
    sentimentScore: template.sentimentScore + (Math.random() * 0.1 - 0.05),
    keyIssues: template.keyIssues,
    duplicateOf: existingSimilar?.id ?? null,
    slaDeadline: sla.toISOString(),
    assignedTeam: template.teams[Math.floor(Math.random() * template.teams.length)],
    status: "Open",
    aiDraft,
    finalResponse: null,
  };

  complaints.push(complaint);
  addAuditEntry("COMPLAINT_CREATED", id, `New ${template.product} complaint from ${customer.name} via ${channel}`);
  return complaint;
}

function seedInitialComplaints() {
  const channels: Complaint["channel"][] = ["Email", "WhatsApp", "Twitter", "Branch", "App"];

  complaintTemplates.forEach((template, idx) => {
    const customer = customers[idx % customers.length];
    const id = `C${String(complaintCounter++).padStart(3, "0")}`;

    const sla = new Date();
    const hoursMap: Record<string, number> = { Critical: 1, High: 4, Medium: 8, Low: 24 };
    sla.setHours(sla.getHours() + hoursMap[template.severity] - Math.floor(Math.random() * 2));

    const aiDraftTemplate = template.aiDrafts[0];
    const aiDraft = aiDraftTemplate
      .replace("{name}", customer.name)
      .replace("{id}", id);

    const complaint: Complaint = {
      id,
      channel: channels[idx % channels.length],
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
    addAuditEntry("COMPLAINT_CREATED", id, `Seeded ${template.product} complaint from ${customer.name}`);
  });

  // Add a few more varied complaints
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

    const complaint: Complaint = {
      id,
      channel: channels[(i + 2) % channels.length],
      timestamp: new Date(Date.now() - Math.random() * 7200000).toISOString(),
      customer,
      text: template.texts[Math.min(i % template.texts.length, template.texts.length - 1)],
      translatedText: template.translated[Math.min(i % template.translated.length, template.translated.length - 1)],
      product: template.product,
      type: template.type,
      severity: i % 4 === 0 ? "Critical" : template.severity,
      sentiment: template.sentiment,
      sentimentScore: template.sentimentScore,
      keyIssues: template.keyIssues,
      duplicateOf: i < 3 ? complaints[i]?.id ?? null : null,
      slaDeadline: sla.toISOString(),
      assignedTeam: template.teams[0],
      status: i === 1 ? "Resolved" : i === 3 ? "Escalated" : "Open",
      aiDraft,
      finalResponse: i === 1 ? "Issue has been resolved and refund processed." : null,
    };

    complaints.push(complaint);
    addAuditEntry("COMPLAINT_CREATED", id, `Seeded additional ${template.product} complaint`);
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
