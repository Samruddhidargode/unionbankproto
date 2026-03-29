import { useState } from 'react';
import { useAppStore } from '@/store/use-store';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, ChevronUp, ChevronDown, Activity, ShieldCheck } from 'lucide-react';
import { format } from 'date-fns';

export function AuditLog() {
  const [isOpen, setIsOpen] = useState(false);
  const logs = useAppStore(state => state.localAuditLog);

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 pointer-events-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pointer-events-auto">
        <div className="bg-card/95 backdrop-blur-lg border border-border/50 rounded-t-2xl shadow-2xl overflow-hidden flex flex-col transition-all">
          
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="w-full flex items-center justify-between px-6 py-3 bg-secondary/30 hover:bg-secondary/50 transition-colors border-b border-border/30"
          >
            <div className="flex items-center gap-3">
              <Terminal className="w-4 h-4 text-primary" />
              <span className="font-display font-semibold text-sm">System Audit Trail</span>
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-[10px] text-primary">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                LIVE
              </div>
            </div>
            {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>

          <AnimatePresence>
            {isOpen && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: '300px', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-y-auto bg-black/40 font-mono text-xs p-4 flex flex-col gap-2 custom-scrollbar"
              >
                {logs.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground opacity-50">
                    <Activity className="w-8 h-8 mb-2" />
                    <p>No system events recorded yet.</p>
                  </div>
                ) : (
                  logs.map((log) => (
                    <div key={log.id} className="flex items-start gap-4 p-2 rounded hover:bg-white/5 border border-transparent hover:border-white/10 transition-colors">
                      <div className="text-muted-foreground whitespace-nowrap pt-0.5">
                        [{format(new Date(log.timestamp), 'HH:mm:ss.SSS')}]
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-semibold">{log.action}</span>
                          <span className="text-muted-foreground">→</span>
                          <span className="text-foreground">{log.complaintId}</span>
                        </div>
                        <div className="text-muted-foreground mt-1">{log.details}</div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <div className="flex items-center gap-1 text-[10px] text-accent opacity-80">
                          <ShieldCheck className="w-3 h-3" />
                          <span>{log.hash}</span>
                        </div>
                        <div className="text-[10px] text-muted-foreground">{log.actor}</div>
                      </div>
                    </div>
                  ))
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
