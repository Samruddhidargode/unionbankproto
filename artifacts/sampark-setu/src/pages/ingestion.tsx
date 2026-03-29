import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { Layout } from '@/components/layout';
import { useComplaintActions, useLiveComplaints } from '@/hooks/use-polling';
import { SlaTimer } from '@/components/sla-timer';
import {
  MessageSquare, Smartphone, Mail, Twitter, Building2, Send, RefreshCw,
  Zap, ShieldAlert, CheckCircle2, ChevronRight, Globe, Phone, MessageCircle,
  AlertTriangle, Scale, Users, FileText, Inbox, Radio, Star, Flag,
  PhoneCall, SquareActivity, BadgeAlert, Gavel, UserCheck, Calendar,
  ChevronDown, ChevronUp, ArrowUpRight
} from 'lucide-react';
import { useLocation } from 'wouter';
import { useAppStore } from '@/store/use-store';

// --- Channel Config ---
type Priority = 1 | 2 | 3 | 4;

interface SubChannelDef {
  id: string;
  label: string;
  icon: React.ElementType;
  channel: string;
  color: string;
  badge?: string;
  defaultText: string;
  refId?: string;
}

interface PriorityGroup {
  priority: Priority;
  label: string;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  borderColor: string;
  subChannels: SubChannelDef[];
}

function randRef(prefix: string) {
  return prefix + Math.floor(Math.random() * 90000 + 10000);
}

const PRIORITY_GROUPS: PriorityGroup[] = [
  {
    priority: 1,
    label: 'Online Systems',
    icon: Globe,
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/30',
    subChannels: [
      {
        id: 'portal', label: 'Online Grievance Portal', icon: Globe, channel: 'Portal', color: 'text-blue-400',
        badge: 'Highest Volume',
        defaultText: 'Unable to access online grievance portal. OTP not received on registered mobile number.'
      },
      {
        id: 'website_form', label: 'Website Complaint Form', icon: FileText, channel: 'Portal', color: 'text-blue-300',
        defaultText: 'Submitted complaint via website form. Account statement not downloadable from customer portal for last 3 months.'
      },
      {
        id: 'email', label: 'Email Support', icon: Mail, channel: 'Email', color: 'text-emerald-400',
        badge: 'customercare@unionbankofindia.bank.in',
        defaultText: 'Dear Sir/Madam, I am writing to report an unauthorized debit of Rs. 12,500 from my account. Please investigate and refund.'
      },
      {
        id: 'sms', label: 'SMS / Missed Call', icon: MessageCircle, channel: 'SMS', color: 'text-yellow-400',
        badge: '9223008486',
        defaultText: 'Call back requested. Account balance mismatch noticed. Unable to reach branch.'
      },
      {
        id: 'whatsapp', label: 'WhatsApp Banking', icon: MessageSquare, channel: 'WhatsApp', color: 'text-green-400',
        defaultText: 'WhatsApp complaint: My UPI payment failed but money was debited. Transaction ID: TXN' + Math.floor(Math.random() * 900000 + 100000) + '. Please refund.'
      },
      {
        id: 'app', label: 'Union Bank Mobile App', icon: Smartphone, channel: 'App', color: 'text-purple-400',
        defaultText: 'Mobile app showing error while applying for personal loan. All documents uploaded but application stuck at "Processing".'
      },
      {
        id: 'twitter', label: 'Twitter / Social Media', icon: Twitter, channel: 'Twitter', color: 'text-sky-400',
        badge: 'Fast SLA',
        defaultText: '@UnionBankOfIndia My net banking is down since 2 hours! Cannot make NEFT transfer. Please fix urgently. #UnionBank'
      },
      {
        id: 'cpgrams', label: 'CPGRAMS Portal', icon: Flag, channel: 'CPGRAMS', color: 'text-orange-400',
        badge: 'Govt Portal',
        defaultText: 'CPGRAMS complaint: Home loan account closure certificate not issued despite full repayment 45 days ago. Ref: CPG/' + new Date().getFullYear() + '/' + Math.floor(Math.random() * 90000 + 10000)
      },
      {
        id: 'ingram', label: 'INGRAM Portal', icon: SquareActivity, channel: 'INGRAM', color: 'text-red-400',
        badge: '45-day SLA',
        defaultText: 'INGRAM registered complaint: Savings account frozen without prior notice or explanation. Customer demanding immediate resolution.'
      },
    ]
  },
  {
    priority: 2,
    label: 'Phone / IVR',
    icon: Phone,
    color: 'text-cyan-400',
    bgColor: 'bg-cyan-500/10',
    borderColor: 'border-cyan-500/30',
    subChannels: [
      {
        id: 'tollfree', label: '24x7 Toll-Free Call Centre', icon: PhoneCall, channel: 'Phone', color: 'text-cyan-400',
        badge: '1800-22-2244',
        defaultText: '[Call Transcript – English] Customer called regarding UPI transaction failure. Amount Rs. 3,200 debited but not credited. Requested immediate reversal.'
      },
      {
        id: 'ivr_hindi', label: 'IVR – Hindi Transcript', icon: Radio, channel: 'Phone', color: 'text-cyan-300',
        defaultText: '[Call Transcript – Hindi] Mera credit card band ho gaya hai bina kisi kaaran ke. Main koi bhi payment nahi kar pa raha hun. Please unlock karein.'
      },
      {
        id: 'fraud_helpline', label: 'Fraud Helpline', icon: AlertTriangle, channel: 'Phone', color: 'text-red-400',
        badge: '⚠ CRITICAL',
        defaultText: '[FRAUD ALERT] Customer received phishing call. OTP compromised. Unauthorized transaction of Rs. 45,000 detected. Account freeze requested immediately.'
      },
      {
        id: 'premium', label: 'Premium Account Helpline', icon: Star, channel: 'Phone', color: 'text-yellow-400',
        badge: 'VIP Priority',
        defaultText: '[VIP Customer] Premium banking customer reports incorrect interest calculation on FD. Expects priority resolution within 2 hours as per premium SLA.'
      },
      {
        id: 'nri', label: 'NRI Customer Support', icon: Globe, channel: 'Phone', color: 'text-indigo-400',
        badge: 'NRI',
        defaultText: '[NRI Customer – International] Remittance from USA not credited to NRE account for 7 days. SWIFT confirmation available. SWIFT ref: SWT' + Math.floor(Math.random() * 900000 + 100000)
      },
    ]
  },
  {
    priority: 3,
    label: 'Branch / Physical',
    icon: Building2,
    color: 'text-amber-400',
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-500/30',
    subChannels: [
      {
        id: 'branch_register', label: 'Branch Complaint Register', icon: FileText, channel: 'Branch', color: 'text-amber-400',
        defaultText: '[Branch Register – ' + ['MG Road', 'Connaught Place', 'Andheri East', 'Sector 17'][Math.floor(Math.random() * 4)] + ' Branch] Customer visited and lodged complaint: Passbook not updated for 2 months. Branch code: UBI' + Math.floor(Math.random() * 9000 + 1000)
      },
      {
        id: 'suggestion_box', label: 'Complaint / Suggestion Box', icon: Inbox, channel: 'Branch', color: 'text-amber-300',
        defaultText: '[Suggestion Box] ATM at branch frequently runs out of cash. Cash replenishment needed twice daily. Customer inconvenience is high during peak hours.'
      },
      {
        id: 'branch_manager', label: 'Branch Manager / Nodal Officer', icon: UserCheck, channel: 'Branch', color: 'text-orange-400',
        badge: 'Escalated',
        defaultText: '[Branch Manager Escalation] Customer has been waiting 15 days for home loan disbursement. All KYC documents submitted. Nodal Officer: Rajan Sharma. Escalation level: Regional.'
      },
      {
        id: 'customer_day', label: 'Customer Day (15th of Month)', icon: Calendar, channel: 'Branch', color: 'text-orange-300',
        badge: '15th Only',
        defaultText: '[Customer Day – 15th ' + new Date().toLocaleString('default', { month: 'long' }) + '] Complaint received: Net banking not accessible on mobile browser. Issue persistent since last 3 weeks.'
      },
    ]
  },
  {
    priority: 4,
    label: 'Escalations',
    icon: Gavel,
    color: 'text-rose-400',
    bgColor: 'bg-rose-500/10',
    borderColor: 'border-rose-500/30',
    subChannels: [
      {
        id: 'escalation_matrix', label: 'Escalation Matrix (Zonal)', icon: ArrowUpRight, channel: 'Branch', color: 'text-rose-400',
        badge: 'Zonal Level',
        defaultText: '[Escalation Matrix – Zonal Nodal Officer] Unresolved complaint escalated from branch → regional → zonal level. Customer not satisfied with previous responses. Issue: Fixed deposit premature closure penalty waiver.'
      },
      {
        id: 'internal_ombudsman', label: 'Internal Ombudsman (IO)', icon: Scale, channel: 'Ombudsman', color: 'text-rose-300',
        badge: 'IO Case',
        defaultText: '[Internal Ombudsman] IO Reference: IO/2026/' + Math.floor(Math.random() * 9000 + 1000) + '. Customer complaint unresolved for 32 days. Bank has not provided satisfactory resolution. Mandatory IO review initiated.'
      },
      {
        id: 'rbi_ombudsman', label: 'Banking Ombudsman (RBI)', icon: BadgeAlert, channel: 'Ombudsman', color: 'text-red-400',
        badge: '⚖ RBI',
        defaultText: '[RBI Banking Ombudsman – Mumbai] BO/MUM/2026/' + Math.floor(Math.random() * 9000 + 1000) + ': Customer claims Rs. 45,000 fraudulent withdrawal. Bank denied liability. Escalated to RBI Ombudsman. 30-day resolution window.'
      },
      {
        id: 'pensioner', label: 'Nodal Officer – Pensioners', icon: Users, channel: 'Email', color: 'text-rose-200',
        badge: 'Pensioner',
        defaultText: '[CPPC – Pensioner Cell] Source: cppc@unionbankofindia.bank. Pensioner complaint: Pension not credited for 2nd consecutive month. Pensioner is 78 years old. Urgent attention required.'
      },
      {
        id: 'grw', label: 'Grievance Redressal Week', icon: Calendar, channel: 'Portal', color: 'text-violet-400',
        badge: 'GRW Batch',
        defaultText: '[Grievance Redressal Week – Q1 2026] Batch complaint: Multiple customers (6 accounts) reporting delayed NEFT credits. All complaints logged during GRW campaign. Requires batch resolution.'
      },
    ]
  }
];

// Channel icon map for the queue
const CHANNEL_ICONS: Record<string, React.ElementType> = {
  Email: Mail, WhatsApp: MessageSquare, Twitter: Twitter,
  Branch: Building2, App: Smartphone, Portal: Globe,
  SMS: MessageCircle, Phone: PhoneCall, CPGRAMS: Flag,
  INGRAM: SquareActivity, Ombudsman: Gavel,
};

const CHANNEL_COLORS: Record<string, string> = {
  Email: 'text-emerald-400', WhatsApp: 'text-green-400', Twitter: 'text-sky-400',
  Branch: 'text-amber-400', App: 'text-purple-400', Portal: 'text-blue-400',
  SMS: 'text-yellow-400', Phone: 'text-cyan-400', CPGRAMS: 'text-orange-400',
  INGRAM: 'text-red-400', Ombudsman: 'text-rose-400',
};

const PRIORITY_LABELS: Record<Priority, string> = {
  1: 'P1', 2: 'P2', 3: 'P3', 4: 'P4'
};

export default function IngestionSimulator() {
  const [activePriority, setActivePriority] = useState<Priority>(1);
  const [isAutoStream, setIsAutoStream] = useState(false);
  const [lastInjected, setLastInjected] = useState<{ id: string; label: string; time: string } | null>(null);
  const [recentLog, setRecentLog] = useState<{ id: string; label: string; time: string; critical?: boolean }[]>([]);

  const { data: complaints, isLoading } = useLiveComplaints();
  const { create } = useComplaintActions();
  const [, setLocation] = useLocation();
  const setSelected = useAppStore(state => state.setSelectedComplaintId);
  const setActiveTab = useAppStore(state => state.setActiveTab);

  const activeGroup = PRIORITY_GROUPS.find(g => g.priority === activePriority)!;

  const inject = (sub: SubChannelDef) => {
    const customerId = `CIF${Math.floor(Math.random() * 9) + 1}0${Math.floor(Math.random() * 9)}`;
    create.mutate(
      {
        data: {
          channel: sub.channel,
          subChannel: sub.id === 'portal' ? 'Online Grievance Portal'
            : sub.id === 'website_form' ? 'Website Form'
            : sub.id === 'email' ? 'Email Support'
            : sub.id === 'sms' ? 'SMS / Missed Call'
            : sub.id === 'whatsapp' ? 'WhatsApp Banking'
            : sub.id === 'app' ? 'Mobile App'
            : sub.id === 'twitter' ? 'Social Media'
            : sub.id === 'cpgrams' ? 'CPGRAMS Portal'
            : sub.id === 'ingram' ? 'INGRAM Portal'
            : sub.id === 'tollfree' ? '24x7 Call Centre'
            : sub.id === 'ivr_hindi' ? 'IVR Hindi'
            : sub.id === 'fraud_helpline' ? 'Fraud Helpline'
            : sub.id === 'premium' ? 'Premium Helpline'
            : sub.id === 'nri' ? 'NRI Helpline'
            : sub.id === 'branch_register' ? 'Branch Register'
            : sub.id === 'suggestion_box' ? 'Suggestion Box'
            : sub.id === 'branch_manager' ? 'Branch Manager'
            : sub.id === 'customer_day' ? 'Customer Day'
            : sub.id === 'escalation_matrix' ? 'Escalation Matrix'
            : sub.id === 'internal_ombudsman' ? 'Internal Ombudsman'
            : sub.id === 'rbi_ombudsman' ? 'Banking Ombudsman (RBI)'
            : sub.id === 'pensioner' ? 'Nodal Officer (Pensioner)'
            : sub.id === 'grw' ? 'Grievance Redressal Week'
            : sub.label,
          text: sub.defaultText,
          customerId,
        }
      },
      {
        onSuccess: (data) => {
          const entry = {
            id: data.id,
            label: sub.label,
            time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            critical: data.severity === 'Critical'
          };
          setLastInjected(entry);
          setRecentLog(prev => [entry, ...prev].slice(0, 8));
        }
      }
    );
  };

  // Auto-stream: cycle through sub-channels across all priorities
  useEffect(() => {
    if (!isAutoStream) return;
    const allSubs = PRIORITY_GROUPS.flatMap(g => g.subChannels);
    let idx = 0;
    const interval = setInterval(() => {
      inject(allSubs[idx % allSubs.length]);
      idx++;
    }, 4000);
    return () => clearInterval(interval);
  }, [isAutoStream, create]);

  const handleRowClick = (id: string) => {
    setSelected(id);
    setActiveTab('workspace');
    setLocation('/workspace');
  };

  return (
    <Layout>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-[calc(100vh-10rem)]">

        {/* LEFT: Channel Simulator */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-5 flex flex-col gap-3 min-h-0"
        >
          {/* Header */}
          <div className="glass-panel px-5 py-4 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-foreground">Channel Ingestion Simulator</h2>
                <p className="text-xs text-muted-foreground">All 30+ Union Bank channels • 4 priority tiers</p>
              </div>
            </div>
            <button
              onClick={() => setIsAutoStream(!isAutoStream)}
              className={clsx(
                "px-3 py-1.5 rounded-lg text-xs font-bold border transition-all flex items-center gap-1.5",
                isAutoStream
                  ? 'bg-destructive/20 border-destructive/50 text-destructive'
                  : 'bg-primary/10 border-primary/30 text-primary hover:bg-primary/20'
              )}
            >
              <Radio className="w-3.5 h-3.5" />
              {isAutoStream ? 'Stop Auto' : 'Auto Stream'}
            </button>
          </div>

          {/* Priority Tabs */}
          <div className="grid grid-cols-4 gap-2">
            {PRIORITY_GROUPS.map(g => (
              <button
                key={g.priority}
                onClick={() => setActivePriority(g.priority)}
                className={clsx(
                  "flex flex-col items-center gap-1 p-2.5 rounded-xl border transition-all text-center",
                  activePriority === g.priority
                    ? `${g.bgColor} ${g.borderColor} ${g.color}`
                    : 'bg-secondary/30 border-border/40 text-muted-foreground hover:bg-secondary/60'
                )}
              >
                <g.icon className="w-4 h-4" />
                <span className="text-[10px] font-bold uppercase tracking-wider leading-tight">{g.label}</span>
                <span className={clsx(
                  "text-[9px] font-mono px-1.5 py-0.5 rounded",
                  activePriority === g.priority ? `${g.bgColor} ${g.color}` : 'bg-secondary text-muted-foreground'
                )}>
                  P{g.priority} · {g.subChannels.length} ch
                </span>
              </button>
            ))}
          </div>

          {/* Sub-Channel Buttons */}
          <div className={clsx("glass-panel rounded-2xl p-4 flex-1 flex flex-col gap-3 overflow-auto custom-scrollbar border", activeGroup.borderColor)}>
            <div className="flex items-center gap-2 mb-1">
              <activeGroup.icon className={clsx("w-4 h-4", activeGroup.color)} />
              <span className={clsx("text-sm font-bold", activeGroup.color)}>Priority {activePriority}: {activeGroup.label}</span>
              <span className="ml-auto text-[10px] text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
                {activeGroup.subChannels.length} channels
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {activeGroup.subChannels.map(sub => (
                <motion.button
                  key={sub.id}
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => inject(sub)}
                  disabled={create.isPending}
                  className={clsx(
                    "group flex items-start gap-3 p-3 rounded-xl border text-left transition-all",
                    `${activeGroup.bgColor} ${activeGroup.borderColor}`,
                    "hover:brightness-125 disabled:opacity-50"
                  )}
                >
                  <div className={clsx("p-1.5 rounded-lg bg-card/60 mt-0.5 flex-shrink-0", sub.color)}>
                    <sub.icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-foreground">{sub.label}</span>
                      {sub.badge && (
                        <span className={clsx(
                          "text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider",
                          sub.badge.includes('⚠') || sub.badge.includes('CRITICAL') ? 'bg-destructive/20 text-destructive' :
                          sub.badge.includes('⚖') || sub.badge.includes('RBI') ? 'bg-rose-500/20 text-rose-400' :
                          sub.badge === 'Govt Portal' || sub.badge === '45-day SLA' ? 'bg-orange-500/20 text-orange-400' :
                          sub.badge === 'Fast SLA' ? 'bg-sky-500/20 text-sky-400' :
                          sub.badge === 'VIP Priority' ? 'bg-yellow-500/20 text-yellow-400' :
                          sub.badge === 'NRI' ? 'bg-indigo-500/20 text-indigo-400' :
                          sub.badge === 'Escalated' || sub.badge === 'Zonal Level' ? 'bg-rose-500/20 text-rose-400' :
                          'bg-primary/20 text-primary'
                        )}>
                          {sub.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-0.5 truncate">{sub.defaultText.substring(0, 60)}…</p>
                  </div>
                  <Send className={clsx("w-3.5 h-3.5 flex-shrink-0 mt-1 opacity-0 group-hover:opacity-100 transition-opacity", sub.color)} />
                </motion.button>
              ))}
            </div>
          </div>

          {/* Recent Injection Log */}
          {recentLog.length > 0 && (
            <div className="glass-panel rounded-xl p-3">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2">Recent Ingestion Log</p>
              <div className="space-y-1.5">
                {recentLog.slice(0, 5).map((entry, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    <CheckCircle2 className={clsx("w-3 h-3 flex-shrink-0", entry.critical ? 'text-destructive' : 'text-success')} />
                    <span className="font-mono text-muted-foreground">{entry.time}</span>
                    <span className="font-bold text-foreground">{entry.id}</span>
                    <span className="text-muted-foreground truncate flex-1">– {entry.label}</span>
                    {entry.critical && <span className="text-[9px] bg-destructive/20 text-destructive px-1 rounded font-bold">CRITICAL</span>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>

        {/* RIGHT: Live Queue */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-7 flex flex-col min-h-0"
        >
          <div className="glass-panel rounded-2xl flex-1 overflow-hidden flex flex-col border border-border/50">
            {/* Queue Header */}
            <div className="px-5 py-4 border-b border-border/50 flex items-center justify-between bg-card/50 flex-shrink-0">
              <div>
                <h3 className="text-base font-bold text-foreground">Live Ingestion Queue</h3>
                <p className="text-xs text-muted-foreground">Aggregating from all 30+ channels · Click to open in workspace</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">
                  {complaints?.length ?? 0} complaints
                </span>
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-success"></span>
                  </span>
                  <span className="text-xs font-semibold text-success tracking-widest uppercase">Live</span>
                </div>
              </div>
            </div>

            {/* Channel Legend */}
            <div className="px-5 py-2 border-b border-border/30 bg-card/20 flex items-center gap-4 flex-wrap flex-shrink-0">
              {Object.entries(CHANNEL_COLORS).map(([ch, col]) => {
                const Icon = CHANNEL_ICONS[ch] || MessageSquare;
                return (
                  <div key={ch} className="flex items-center gap-1">
                    <Icon className={clsx("w-3 h-3", col)} />
                    <span className="text-[10px] text-muted-foreground">{ch}</span>
                  </div>
                );
              })}
            </div>

            {/* Queue Items */}
            <div className="flex-1 overflow-auto custom-scrollbar p-3">
              {isLoading ? (
                <div className="flex items-center justify-center h-full">
                  <RefreshCw className="w-8 h-8 text-primary animate-spin" />
                </div>
              ) : !complaints?.length ? (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                  <ShieldAlert className="w-12 h-12 mb-4 opacity-20" />
                  <p>Queue is empty. Click a channel button to simulate ingestion.</p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {[...(complaints ?? [])].reverse().map((comp, idx) => {
                    const ChanIcon = CHANNEL_ICONS[comp.channel] || MessageSquare;
                    const chanColor = CHANNEL_COLORS[comp.channel] || 'text-muted-foreground';
                    return (
                      <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: Math.min(idx * 0.03, 0.3) }}
                        key={comp.id}
                        onClick={() => handleRowClick(comp.id)}
                        className="group flex items-center gap-3 p-3 rounded-xl bg-secondary/20 hover:bg-secondary border border-transparent hover:border-border/80 cursor-pointer transition-all"
                      >
                        {/* Channel Icon */}
                        <div className={clsx("p-2 rounded-lg bg-card border border-border/50 flex-shrink-0")}>
                          <ChanIcon className={clsx("w-4 h-4", chanColor)} />
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                            <span className="font-mono text-xs text-muted-foreground">{comp.id}</span>
                            <span className={clsx("text-[10px] font-bold", chanColor)}>{comp.channel}</span>
                            {(comp as any).subChannel && (
                              <span className="text-[9px] bg-secondary text-muted-foreground px-1.5 py-0.5 rounded truncate max-w-[120px]">
                                {(comp as any).subChannel}
                              </span>
                            )}
                            {(comp as any).refId && (
                              <span className="text-[9px] font-mono bg-primary/10 text-primary px-1 py-0.5 rounded">
                                {(comp as any).refId}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground truncate">{comp.text}</p>
                        </div>

                        {/* Right side: SLA + severity */}
                        <div className="flex items-center gap-3 flex-shrink-0">
                          <div className="hidden sm:block">
                            <SlaTimer deadline={comp.slaDeadline} status={comp.status} />
                          </div>
                          <span className={clsx(
                            "inline-flex items-center px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider min-w-[60px] justify-center",
                            comp.severity === 'Critical' ? "bg-destructive/20 text-destructive" :
                            comp.severity === 'High' ? "bg-warning/20 text-warning" :
                            comp.severity === 'Medium' ? "bg-yellow-500/20 text-yellow-400" :
                            "bg-primary/20 text-primary"
                          )}>
                            {comp.severity}
                          </span>
                          <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </motion.div>

      </div>
    </Layout>
  );
}
