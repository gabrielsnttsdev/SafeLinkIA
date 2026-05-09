import { useGetUserDashboard, getGetUserDashboardQueryKey } from "@workspace/api-client-react";
import { Shield, AlertTriangle, Activity, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RiskGauge } from "@/components/risk-gauge";
import { ThreatBadge } from "@/components/threat-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

export default function Dashboard() {
  const { data, isLoading } = useGetUserDashboard({
    query: {
      queryKey: getGetUserDashboardQueryKey()
    }
  });

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (!data) return null;

  const chartData = data.threatBreakdown.map(item => ({
    name: item.type.toUpperCase(),
    count: item.count
  }));

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-mono uppercase tracking-tight">Overview</h1>
          <p className="text-muted-foreground font-mono text-sm">System status and threat intelligence</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Scans" value={data.totalAnalyses} icon={Activity} />
        <StatCard title="Threats Neutralized" value={data.threatsDetected} icon={AlertTriangle} className="text-destructive" />
        <StatCard title="Safe Assets" value={data.safeChecks} icon={CheckCircle2} className="text-chart-1" />
        <Card className="bg-card/50 border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-mono tracking-widest uppercase text-muted-foreground">Avg Risk Level</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <RiskGauge score={Math.round(data.avgRiskScore)} size="sm" />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="font-mono text-sm uppercase tracking-widest">Threat Matrix</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    cursor={{ fill: 'hsl(var(--muted)/0.5)' }}
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '4px' }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill="hsl(var(--primary))" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="font-mono text-sm uppercase tracking-widest">Recent Logs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.recentAnalyses.length === 0 ? (
                <p className="text-sm text-muted-foreground font-mono">No data available.</p>
              ) : (
                data.recentAnalyses.map(analysis => (
                  <div key={analysis.id} className="flex flex-col gap-2 p-3 rounded bg-background/50 border border-border/30">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold uppercase">{analysis.type}</span>
                      <ThreatBadge level={analysis.threatLevel} />
                    </div>
                    <div className="text-sm text-muted-foreground line-clamp-1">{analysis.content}</div>
                    <div className="flex justify-between items-center mt-1">
                      <span className="text-[10px] text-muted-foreground/70">{format(new Date(analysis.createdAt), "MMM d, HH:mm")}</span>
                      <span className="text-[10px] font-mono font-bold">RISK: {analysis.riskScore}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, className = "" }: { title: string, value: number, icon: any, className?: string }) {
  return (
    <Card className="bg-card/50 border-border/50">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-xs font-mono tracking-widest uppercase text-muted-foreground">{title}</CardTitle>
        <Icon className={`h-4 w-4 ${className}`} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold font-mono">{value}</div>
      </CardContent>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <Skeleton className="h-10 w-48" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1,2,3,4].map(i => <Skeleton key={i} className="h-28 w-full" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Skeleton className="lg:col-span-2 h-[400px] w-full" />
        <Skeleton className="h-[400px] w-full" />
      </div>
    </div>
  );
}
