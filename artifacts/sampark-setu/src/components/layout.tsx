import { Link, useLocation } from 'wouter';
import { useAppStore } from '@/store/use-store';
import { AuditLog } from './audit-log';
import { clsx } from 'clsx';
import { 
  Bot, 
  LayoutDashboard, 
  LineChart, 
  MessageSquare, 
  ShieldAlert, 
  Activity,
  Layers,
  Search,
  Settings
} from 'lucide-react';

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const setActiveTab = useAppStore(state => state.setActiveTab);

  const navItems = [
    { id: 'ingestion', label: 'Ingestion Sim', icon: MessageSquare, href: '/' },
    { id: 'workspace', label: 'Agent Workspace', icon: LayoutDashboard, href: '/workspace' },
    { id: 'analytics', label: 'Analytics', icon: LineChart, href: '/analytics' }
  ];

  const getIsActive = (href: string) => {
    if (href === '/') return location === '/';
    return location.startsWith(href);
  };

  const features = [
    { label: "Omni-Channel", icon: Layers },
    { label: "AI Enrichment", icon: Bot },
    { label: "360° View", icon: Search },
    { label: "Predictive Analytics", icon: Activity },
    { label: "Regulatory", icon: ShieldAlert }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background pb-16">
      <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-xl border-b border-border shadow-sm">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="font-display font-bold text-xl tracking-tight text-foreground leading-none">Sampark Setu</h1>
                <p className="text-[10px] font-medium text-muted-foreground tracking-wider uppercase">AI Complaint OS</p>
              </div>
            </div>

            {/* Main Navigation */}
            <nav className="hidden md:flex items-center gap-1 bg-background/50 p-1 rounded-xl border border-border/50">
              {navItems.map(item => (
                <Link key={item.id} href={item.href}>
                  <button
                    onClick={() => setActiveTab(item.id as any)}
                    className={clsx(
                      "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                      getIsActive(item.href)
                        ? "bg-primary/10 text-primary shadow-sm border border-primary/20" 
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                    )}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </button>
                </Link>
              ))}
            </nav>

            {/* Utility */}
            <div className="flex items-center gap-4">
              <div className="hidden lg:flex items-center gap-2">
                {features.map((f, i) => (
                  <div key={i} className="flex items-center gap-1.5 px-2 py-1 bg-secondary/30 rounded border border-border/50 text-xs text-muted-foreground" title={f.label}>
                    <f.icon className="w-3 h-3 text-primary" />
                    <span className="sr-only xl:not-sr-only">{f.label}</span>
                  </div>
                ))}
              </div>
              <button className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors border border-border">
                <Settings className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1600px] w-full mx-auto p-4 sm:p-6 lg:p-8">
        {children}
      </main>

      <AuditLog />
    </div>
  );
}
