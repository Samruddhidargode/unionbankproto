import { Layout } from '@/components/layout';
import { useLiveTrends, useLiveRootCause, useLiveWordCloud, useLiveKnowledgeGraph } from '@/hooks/use-polling';
import { WordCloud } from '@/components/charts/word-cloud';
import { KnowledgeGraph } from '@/components/charts/knowledge-graph';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ComposedChart
} from 'recharts';
import { Download, TrendingUp, AlertCircle, Clock, CheckCircle2 } from 'lucide-react';
import { getDownloadRegulatoryReportUrl } from '@workspace/api-client-react';

export default function AnalyticsDashboard() {
  const { data: trends } = useLiveTrends();
  const { data: rootCause } = useLiveRootCause();
  const { data: wordCloud } = useLiveWordCloud();
  const { data: graphData } = useLiveKnowledgeGraph();

  const handleDownload = () => {
    // Direct link to the API endpoint for CSV download
    window.location.href = getDownloadRegulatoryReportUrl();
  };

  const statCards = [
    { label: 'Total Today', value: trends?.totalToday || 0, icon: TrendingUp, color: 'text-blue-400' },
    { label: 'Resolved', value: trends?.resolvedToday || 0, icon: CheckCircle2, color: 'text-success' },
    { label: 'Avg Resolution (m)', value: trends?.avgResolutionTime.toFixed(1) || 0, icon: Clock, color: 'text-amber-400' },
    { label: 'Active Escalations', value: 12, icon: AlertCircle, color: 'text-destructive' } // Mock static metric
  ];

  return (
    <Layout>
      <div className="space-y-6">
        
        {/* Header & Stats */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Analytics & Root Cause</h2>
            <p className="text-muted-foreground">Real-time insights and regulatory reporting</p>
          </div>
          <button 
            onClick={handleDownload}
            className="flex items-center gap-2 bg-secondary hover:bg-secondary/80 text-foreground px-4 py-2 rounded-xl border border-border transition-colors font-medium text-sm"
          >
            <Download className="w-4 h-4" /> Download RBI Report
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {statCards.map((stat, i) => (
            <div key={i} className="glass-panel p-4 rounded-2xl flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">{stat.label}</p>
                <h4 className="text-2xl font-display font-bold text-foreground">{stat.value}</h4>
              </div>
              <div className={`p-3 rounded-xl bg-card border border-border/50 ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
            </div>
          ))}
        </div>

        {/* Row 1: Trends */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 glass-panel p-6 rounded-2xl h-[350px] flex flex-col">
            <h3 className="text-sm font-bold text-muted-foreground uppercase mb-4">Live Volume by Product</h3>
            <div className="flex-1 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trends?.timeSeries || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Line type="monotone" dataKey="UPI" stroke="hsl(var(--primary))" strokeWidth={3} dot={false} />
                  <Line type="monotone" dataKey="CreditCard" stroke="hsl(var(--accent))" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div className="glass-panel p-6 rounded-2xl h-[350px] flex flex-col">
            <h3 className="text-sm font-bold text-muted-foreground uppercase mb-4">Channel Breakdown</h3>
            <div className="flex-1 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trends?.channelBreakdown || []} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                  <XAxis type="number" hide />
                  <YAxis dataKey="channel" type="category" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} width={80} />
                  <Tooltip cursor={{fill: 'hsl(var(--secondary))'}} contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}/>
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Row 2: Root Cause & Word Cloud */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-panel p-6 rounded-2xl h-[400px] flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-muted-foreground uppercase">Pareto Analysis (Root Causes)</h3>
              <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded font-bold">{rootCause?.topProduct || 'UPI'} Focus</span>
            </div>
            <div className="flex-1 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={rootCause?.paretoData || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="cause" scale="band" stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} angle={-45} textAnchor="end" height={60} />
                  <YAxis yAxisId="left" stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis yAxisId="right" orientation="right" stroke="hsl(var(--accent))" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }} />
                  <Bar yAxisId="left" dataKey="count" fill="hsl(var(--secondary))" radius={[4, 4, 0, 0]} />
                  <Line yAxisId="right" type="monotone" dataKey="percentage" stroke="hsl(var(--accent))" strokeWidth={3} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl h-[400px] flex flex-col">
            <h3 className="text-sm font-bold text-muted-foreground uppercase mb-4">AI Issue Extraction Cloud</h3>
            <div className="flex-1 relative">
              {wordCloud ? <WordCloud words={wordCloud} /> : <div className="animate-pulse bg-secondary/50 w-full h-full rounded-xl"></div>}
            </div>
          </div>
        </div>

        {/* Row 3: Graph */}
        <div className="glass-panel p-6 rounded-2xl h-[500px] flex flex-col mb-10">
          <h3 className="text-sm font-bold text-muted-foreground uppercase mb-4">Entity Relationship Graph</h3>
          <div className="flex-1 relative bg-black/40 rounded-xl border border-border/50">
             {graphData ? <KnowledgeGraph nodes={graphData.nodes} links={graphData.links} width={800} height={400} /> : null}
          </div>
        </div>

      </div>
    </Layout>
  );
}
