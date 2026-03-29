import { useState } from 'react';
import { Layout } from '@/components/layout';
import { useComplaintDetail, useLiveComplaints, useComplaintActions } from '@/hooks/use-polling';
import { useAppStore } from '@/store/use-store';
import { SlaTimer } from '@/components/sla-timer';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { 
  User, Shield, History, BrainCircuit, Sparkles, Send, Edit3, ShieldAlert,
  AlertTriangle, CheckCircle2, ChevronRight, Copy
} from 'lucide-react';
import { RespondRequestAction } from '@workspace/api-client-react';

export default function AgentWorkspace() {
  const selectedId = useAppStore(state => state.selectedComplaintId);
  const setSelectedId = useAppStore(state => state.setSelectedComplaintId);
  
  const { data: queue } = useLiveComplaints();
  const { data: detail, isLoading } = useComplaintDetail(selectedId);
  const { respond, escalate } = useComplaintActions();

  const [draftResponse, setDraftResponse] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  // Sync draft when detail loads
  if (detail?.aiDraft && draftResponse === '' && !isEditing) {
    setDraftResponse(detail.aiDraft);
  }

  const handleRespond = (action: 'accept' | 'edit') => {
    if (!detail) return;
    respond.mutate({
      id: detail.id,
      data: {
        action: action as RespondRequestAction,
        response: draftResponse
      }
    });
    setIsEditing(false);
  };

  const handleEscalate = () => {
    if (!detail) return;
    escalate.mutate({
      id: detail.id,
      data: {
        team: 'Fraud Detection',
        reason: 'SLA Risk / High Severity'
      }
    });
  };

  return (
    <Layout>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-12rem)]">
        
        {/* Left: Mini Queue */}
        <div className="hidden lg:flex lg:col-span-3 flex-col gap-4">
          <div className="glass-panel p-4 rounded-2xl flex-1 overflow-hidden flex flex-col">
            <h3 className="font-bold text-sm text-muted-foreground uppercase tracking-wider mb-4 px-2">Assigned Queue</h3>
            <div className="flex-1 overflow-y-auto space-y-2 custom-scrollbar pr-2">
              {queue?.filter(q => q.status !== 'Resolved').map(comp => (
                <div 
                  key={comp.id}
                  onClick={() => { setSelectedId(comp.id); setIsEditing(false); setDraftResponse(''); }}
                  className={clsx(
                    "p-3 rounded-xl border cursor-pointer transition-all",
                    selectedId === comp.id 
                      ? "bg-primary/10 border-primary" 
                      : "bg-secondary/30 border-border/50 hover:bg-secondary/60 hover:border-border"
                  )}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-mono text-xs text-foreground font-bold">{comp.id}</span>
                    <SlaTimer deadline={comp.slaDeadline} status={comp.status} />
                  </div>
                  <div className="text-xs text-muted-foreground line-clamp-2">{comp.text}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: 360 View */}
        <div className="lg:col-span-9 flex flex-col">
          {!selectedId ? (
            <div className="glass-panel rounded-2xl flex-1 flex flex-col items-center justify-center text-muted-foreground">
              <Sparkles className="w-16 h-16 mb-4 opacity-20" />
              <p className="text-lg">Select a complaint from the queue to begin</p>
            </div>
          ) : isLoading ? (
            <div className="glass-panel rounded-2xl flex-1 flex items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
          ) : detail ? (
            <AnimatePresence mode="wait">
              <motion.div 
                key={detail.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-panel rounded-2xl flex-1 flex flex-col overflow-hidden relative"
              >
                {/* Header Banner */}
                <div className="bg-gradient-to-r from-secondary to-background border-b border-border/50 p-6 flex flex-wrap gap-4 items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-card border-2 border-primary/50 flex items-center justify-center">
                      <User className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-foreground flex items-center gap-3">
                        {detail.customer.name}
                        <span className={clsx(
                          "px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider",
                          detail.customer.segment === 'VIP' ? "bg-amber-500/20 text-amber-500" :
                          detail.customer.segment === 'Premium' ? "bg-slate-300/20 text-slate-300" :
                          "bg-blue-500/20 text-blue-500"
                        )}>
                          {detail.customer.segment}
                        </span>
                      </h2>
                      <p className="font-mono text-sm text-muted-foreground flex items-center gap-2">
                        {detail.customer.cif} <Copy className="w-3 h-3 cursor-pointer hover:text-foreground" />
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    {detail.customer.riskFlags.map(flag => (
                      <span key={flag} className="flex items-center gap-1 px-3 py-1 rounded-full bg-destructive/10 border border-destructive/20 text-destructive text-xs font-medium">
                        <AlertTriangle className="w-3 h-3" />
                        {flag}
                      </span>
                    ))}
                    <div className="px-4 py-2 rounded-xl bg-card border border-border/50 flex flex-col items-end">
                      <span className="text-[10px] uppercase text-muted-foreground font-bold">Past Complaints</span>
                      <span className="text-lg font-bold text-foreground leading-none">{detail.customer.pastComplaintsCount}</span>
                    </div>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-6 custom-scrollbar">
                  
                  {/* Complaint Details Column */}
                  <div className="space-y-6">
                    {detail.duplicateOf && (
                      <div className="bg-warning/10 border border-warning/30 rounded-xl p-4 flex items-start gap-3">
                        <Copy className="w-5 h-5 text-warning shrink-0" />
                        <div>
                          <h4 className="text-warning font-semibold text-sm">Potential Duplicate</h4>
                          <p className="text-xs text-warning/80 mt-1">This looks similar to active complaint {detail.duplicateOf}.</p>
                        </div>
                      </div>
                    )}

                    <div>
                      <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-2">Original Message ({detail.channel})</h3>
                      <div className="bg-card/50 border border-border/50 rounded-xl p-4 text-foreground/90 text-sm leading-relaxed">
                        "{detail.text}"
                      </div>
                      {detail.translatedText && detail.translatedText !== detail.text && (
                        <div className="mt-2 pl-4 border-l-2 border-primary/30">
                          <span className="text-[10px] text-primary uppercase font-bold">Translated</span>
                          <p className="text-sm text-muted-foreground italic">"{detail.translatedText}"</p>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-secondary/30 rounded-xl p-4">
                        <span className="text-xs text-muted-foreground block mb-1">Status</span>
                        <span className="font-semibold text-foreground">{detail.status}</span>
                      </div>
                      <div className="bg-secondary/30 rounded-xl p-4">
                        <span className="text-xs text-muted-foreground block mb-1">SLA Deadline</span>
                        <SlaTimer deadline={detail.slaDeadline} status={detail.status} />
                      </div>
                    </div>
                  </div>

                  {/* AI Enrichment & Response Column */}
                  <div className="space-y-6">
                    <div className="bg-gradient-to-br from-primary/10 to-transparent border border-primary/20 rounded-xl p-5 relative overflow-hidden">
                      <BrainCircuit className="absolute top-[-10px] right-[-10px] w-24 h-24 text-primary/5" />
                      <h3 className="text-sm font-bold text-primary flex items-center gap-2 mb-4 relative z-10">
                        <Sparkles className="w-4 h-4" /> AI Enrichment Analysis
                      </h3>
                      
                      <div className="grid grid-cols-2 gap-4 relative z-10">
                        <div>
                          <span className="text-[10px] uppercase text-muted-foreground font-bold">Category</span>
                          <p className="font-semibold text-foreground">{detail.type}</p>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase text-muted-foreground font-bold">Sentiment</span>
                          <div className="flex items-center gap-2">
                            <span className={clsx(
                              "font-semibold",
                              detail.sentimentScore < 0 ? "text-destructive" : "text-success"
                            )}>
                              {detail.sentiment}
                            </span>
                            <div className="h-1.5 w-16 bg-card rounded-full overflow-hidden">
                              <div 
                                className={clsx("h-full rounded-full", detail.sentimentScore < 0 ? "bg-destructive" : "bg-success")}
                                style={{ width: `${Math.abs(detail.sentimentScore * 100)}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 relative z-10">
                        <span className="text-[10px] uppercase text-muted-foreground font-bold block mb-2">Key Extracted Issues</span>
                        <div className="flex flex-wrap gap-2">
                          {detail.keyIssues.map(issue => (
                            <span key={issue} className="px-2.5 py-1 rounded bg-card text-xs text-foreground border border-border/50 shadow-sm">
                              {issue}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col h-full min-h-[200px]">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider">AI Draft Response</h3>
                        {!isEditing && detail.status !== 'Resolved' && (
                          <button onClick={() => setIsEditing(true)} className="text-xs text-primary hover:underline flex items-center gap-1">
                            <Edit3 className="w-3 h-3" /> Edit Draft
                          </button>
                        )}
                      </div>
                      
                      <textarea
                        value={draftResponse}
                        onChange={(e) => setDraftResponse(e.target.value)}
                        disabled={!isEditing || detail.status === 'Resolved'}
                        className={clsx(
                          "w-full flex-1 min-h-[150px] p-4 rounded-xl resize-none text-sm transition-all focus:outline-none focus:ring-2",
                          isEditing 
                            ? "bg-input border-primary/50 ring-primary/20 text-foreground" 
                            : "bg-secondary/50 border-border/50 text-muted-foreground cursor-not-allowed"
                        )}
                      />
                    </div>
                  </div>

                </div>

                {/* Footer Actions */}
                {detail.status !== 'Resolved' && (
                  <div className="bg-card/80 border-t border-border/50 p-4 px-6 flex items-center justify-between">
                    <button
                      onClick={handleEscalate}
                      disabled={escalate.isPending}
                      className="text-destructive hover:text-destructive-foreground hover:bg-destructive/90 px-4 py-2 rounded-lg font-semibold text-sm transition-colors flex items-center gap-2"
                    >
                      <ShieldAlert className="w-4 h-4" /> Escalate to Fraud
                    </button>
                    
                    <div className="flex gap-3">
                      {isEditing ? (
                        <button
                          onClick={() => handleRespond('edit')}
                          disabled={respond.isPending}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-lg shadow-primary/20 flex items-center gap-2"
                        >
                          <Send className="w-4 h-4" /> Send Updated Response
                        </button>
                      ) : (
                        <button
                          onClick={() => handleRespond('accept')}
                          disabled={respond.isPending}
                          className="bg-gradient-to-r from-success to-emerald-500 hover:from-success/90 hover:to-emerald-500/90 text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-lg shadow-success/20 flex items-center gap-2"
                        >
                          <CheckCircle2 className="w-4 h-4" /> Accept & Send Draft
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          ) : null}
        </div>
      </div>
    </Layout>
  );
}
