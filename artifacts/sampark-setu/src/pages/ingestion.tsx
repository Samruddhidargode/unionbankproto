import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import { Layout } from '@/components/layout';
import { useComplaintActions, useLiveComplaints } from '@/hooks/use-polling';
import { SlaTimer } from '@/components/sla-timer';
import { 
  MessageSquare, Smartphone, Mail, Twitter, Building2, 
  Send, RefreshCw, Zap, ShieldAlert, CheckCircle2, ChevronRight 
} from 'lucide-react';
import { useLocation } from 'wouter';
import { useAppStore } from '@/store/use-store';

const CHANNELS = [
  { id: 'App', icon: Smartphone, color: 'text-blue-400' },
  { id: 'Email', icon: Mail, color: 'text-emerald-400' },
  { id: 'Twitter', icon: Twitter, color: 'text-sky-400' },
  { id: 'WhatsApp', icon: MessageSquare, color: 'text-green-500' },
  { id: 'Branch', icon: Building2, color: 'text-amber-500' },
];

const PRODUCTS = ['UPI', 'Credit Card', 'Net Banking', 'Loans', 'Demat'];

const TEMPLATES: Record<string, string[]> = {
  'UPI': [
    "My UPI transaction of Rs 500 failed but money was deducted from my account.",
    "Unable to link bank account for UPI. App crashes every time.",
    "Scanner not working at merchant shop, payment pending."
  ],
  'Credit Card': [
    "Unrecognized transaction of Rs 5000 on my credit card ending 4455.",
    "Card blocked internationally despite enabling it in the app.",
    "Did not receive reward points for last month's purchases."
  ],
  'Net Banking': [
    "Unable to login to net banking, getting error 404.",
    "OTP not receiving for adding new beneficiary.",
    "Account statement download is failing repeatedly."
  ]
};

export default function IngestionSimulator() {
  const [channel, setChannel] = useState('App');
  const [product, setProduct] = useState('UPI');
  const [text, setText] = useState('');
  const [isAutoStream, setIsAutoStream] = useState(false);
  
  const { data: complaints, isLoading } = useLiveComplaints();
  const { create } = useComplaintActions();
  const [, setLocation] = useLocation();
  const setSelected = useAppStore(state => state.setSelectedComplaintId);
  const setActiveTab = useAppStore(state => state.setActiveTab);

  // Pre-fill template when product changes
  useEffect(() => {
    if (TEMPLATES[product]) {
      setText(TEMPLATES[product][0]);
    } else {
      setText(`Issue regarding my ${product} account...`);
    }
  }, [product]);

  // Auto-stream effect
  useEffect(() => {
    if (!isAutoStream) return;
    
    const interval = setInterval(() => {
      const randomProd = PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)];
      const randomChan = CHANNELS[Math.floor(Math.random() * CHANNELS.length)].id;
      const tpls = TEMPLATES[randomProd] || [`Generic issue with ${randomProd}`];
      
      create.mutate({
        data: {
          channel: randomChan,
          text: tpls[Math.floor(Math.random() * tpls.length)],
          customerId: `CIF${Math.floor(Math.random() * 900) + 100}`
        }
      });
    }, 5000);
    
    return () => clearInterval(interval);
  }, [isAutoStream, create]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    create.mutate({
      data: {
        channel,
        text,
        customerId: `CIF${Math.floor(Math.random() * 900) + 100}`
      }
    });
    // Add brief animation or feedback here
  };

  const handleRowClick = (id: string) => {
    setSelected(id);
    setActiveTab('workspace');
    setLocation('/workspace');
  };

  const ChannelIcon = CHANNELS.find(c => c.id === channel)?.icon || MessageSquare;

  return (
    <Layout>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-12rem)]">
        
        {/* Left Panel: Simulator */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-4 flex flex-col gap-4"
        >
          <div className="glass-panel p-6 rounded-2xl flex-1 flex flex-col">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground">Ingestion Simulator</h2>
                <p className="text-sm text-muted-foreground">Generate test data streams</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5 flex-1">
              
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Incoming Channel</label>
                <div className="grid grid-cols-5 gap-2">
                  {CHANNELS.map(c => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setChannel(c.id)}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${
                        channel === c.id 
                          ? 'bg-primary/20 border-primary text-primary' 
                          : 'bg-secondary/50 border-border/50 text-muted-foreground hover:bg-secondary hover:text-foreground'
                      }`}
                      title={c.id}
                    >
                      <c.icon className="w-5 h-5 mb-1" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Product Context</label>
                <select 
                  value={product}
                  onChange={(e) => setProduct(e.target.value)}
                  className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  {PRODUCTS.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>

              <div className="space-y-1.5 flex-1 flex flex-col">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium text-foreground">Complaint Message</label>
                  <span className="text-[10px] text-muted-foreground bg-secondary px-2 py-0.5 rounded">Mixed Hindi/English supported</span>
                </div>
                <textarea 
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="w-full flex-1 min-h-[120px] bg-input border border-border rounded-xl px-4 py-3 text-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="Enter complaint text..."
                />
              </div>

              <div className="flex items-center gap-4 mt-auto pt-4">
                <button
                  type="submit"
                  disabled={create.isPending}
                  className="flex-1 bg-gradient-to-r from-primary to-accent text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {create.isPending ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                  Inject Complaint
                </button>
                
                <button
                  type="button"
                  onClick={() => setIsAutoStream(!isAutoStream)}
                  className={`px-4 py-3 border rounded-xl font-semibold transition-colors flex items-center gap-2 ${
                    isAutoStream 
                      ? 'bg-destructive/10 border-destructive/50 text-destructive' 
                      : 'bg-secondary border-border text-foreground hover:bg-secondary/80'
                  }`}
                >
                  {isAutoStream ? 'Stop Stream' : 'Auto (5s)'}
                </button>
              </div>
            </form>
          </div>
        </motion.div>

        {/* Right Panel: Queue */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-8 flex flex-col"
        >
          <div className="glass-panel rounded-2xl flex-1 overflow-hidden flex flex-col border border-border/50">
            <div className="px-6 py-4 border-b border-border/50 flex items-center justify-between bg-card/50">
              <div>
                <h3 className="text-lg font-bold text-foreground">Live Ingestion Queue</h3>
                <p className="text-xs text-muted-foreground">Aggregating from all channels</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-success"></span>
                </span>
                <span className="text-xs font-semibold text-success tracking-widest uppercase">Streaming</span>
              </div>
            </div>

            <div className="flex-1 overflow-auto custom-scrollbar p-2">
              {isLoading ? (
                <div className="flex items-center justify-center h-full">
                  <RefreshCw className="w-8 h-8 text-primary animate-spin" />
                </div>
              ) : !complaints?.length ? (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                  <ShieldAlert className="w-12 h-12 mb-4 opacity-20" />
                  <p>Queue is empty. Generate a complaint to start.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {complaints.map((comp, idx) => {
                    const ChanIcon = CHANNELS.find(c => c.id === comp.channel)?.icon || MessageSquare;
                    return (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        key={comp.id}
                        onClick={() => handleRowClick(comp.id)}
                        className="group flex items-center gap-4 p-3 pr-4 rounded-xl bg-secondary/20 hover:bg-secondary border border-transparent hover:border-border/80 cursor-pointer transition-all"
                      >
                        <div className={`p-2 rounded-lg bg-card border border-border/50`}>
                          <ChanIcon className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-xs text-muted-foreground">{comp.id}</span>
                            <span className="text-sm font-bold text-foreground truncate">{comp.product}</span>
                          </div>
                          <p className="text-xs text-muted-foreground truncate">{comp.text}</p>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="hidden sm:block">
                            <SlaTimer deadline={comp.slaDeadline} status={comp.status} />
                          </div>
                          
                          <div className="w-24">
                            <span className={clsx(
                              "inline-flex items-center px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider w-full justify-center",
                              comp.severity === 'Critical' ? "bg-destructive/20 text-destructive" :
                              comp.severity === 'High' ? "bg-warning/20 text-warning" :
                              "bg-primary/20 text-primary"
                            )}>
                              {comp.severity}
                            </span>
                          </div>
                          
                          <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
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
