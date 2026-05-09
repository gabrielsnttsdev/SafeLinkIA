import { useGetUserDashboard, getGetUserDashboardQueryKey } from "@workspace/api-client-react";
import { Shield, AlertTriangle, Activity, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RiskGauge } from "@/components/risk-gauge";
import { ThreatBadge } from "@/components/threat-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { motion, useSpring, useTransform, animate } from "framer-motion";
import { useEffect, useState } from "react";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 100
    } as const
  }
};

function AnimatedNumber({ value }: { value: number }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const controls = animate(0, value, {
      duration: 1.5,
      ease: "easeOut",
      onUpdate: (latest) => setDisplayValue(Math.floor(latest))
    });
    return () => controls.stop();
  }, [value]);

  return <>{displayValue.toLocaleString()}</>;
}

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

  const translateType = (type: string) => {
    const types: Record<string, string> = {
      'TEXT': 'TEXTO',
      'LINK': 'LINK',
      'IMAGE': 'IMAGEM',
      'DEEPFAKE': 'DEEPFAKE'
    };
    return types[type.toUpperCase()] || type.toUpperCase();
  };

  const chartData = data.threatBreakdown.map(item => ({
    name: translateType(item.type),
    count: item.count
  }));

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="p-6 max-w-7xl mx-auto space-y-6"
    >
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-mono uppercase tracking-tight">Painel de Controle</h1>
          <p className="text-muted-foreground font-mono text-sm">Status do sistema e inteligência de ameaças</p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div variants={itemVariants}>
          <StatCard title="Total de Verificações" value={data.totalAnalyses} icon={Activity} />
        </motion.div>
        <motion.div variants={itemVariants}>
          <StatCard title="Ameaças Detectadas" value={data.threatsDetected} icon={AlertTriangle} className="text-destructive" />
        </motion.div>
        <motion.div variants={itemVariants}>
          <StatCard title="Verificações Seguras" value={data.safeChecks} icon={CheckCircle2} className="text-chart-1" />
        </motion.div>
        <motion.div variants={itemVariants}>
          <Card className="bg-card/50 border-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-mono tracking-widest uppercase text-muted-foreground">Risco Médio</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <RiskGauge score={Math.round(data.avgRiskScore)} size="sm" />
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <Card className="h-full bg-card/50 border-border/50 relative overflow-hidden group">
            <div className="absolute inset-0 border-2 border-primary/20 pointer-events-none group-hover:border-primary/40 transition-colors" />
            <motion.div 
              className="absolute inset-0 pointer-events-none"
              animate={{
                boxShadow: ["inset 0 0 20px rgba(var(--primary), 0)", "inset 0 0 20px rgba(var(--primary), 0.1)", "inset 0 0 20px rgba(var(--primary), 0)"]
              }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            />
            <CardHeader>
              <CardTitle className="font-mono text-sm uppercase tracking-widest">Matriz de Ameaças</CardTitle>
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
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="font-mono text-sm uppercase tracking-widest">Logs Recentes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.recentAnalyses.length === 0 ? (
                  <p className="text-sm text-muted-foreground font-mono">Nenhum dado disponível.</p>
                ) : (
                  data.recentAnalyses.map(analysis => (
                    <div key={analysis.id} className="flex flex-col gap-2 p-3 rounded bg-background/50 border border-border/30">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold uppercase">{translateType(analysis.type)}</span>
                        <ThreatBadge level={analysis.threatLevel} />
                      </div>
                      <div className="text-sm text-muted-foreground line-clamp-1">{analysis.content}</div>
                      <div className="flex justify-between items-center mt-1">
                        <span className="text-[10px] text-muted-foreground/70">{format(new Date(analysis.createdAt), "dd/MM, HH:mm")}</span>
                        <span className="text-[10px] font-mono font-bold">RISCO: {analysis.riskScore}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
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
        <div className="text-2xl font-bold font-mono">
          <AnimatedNumber value={value} />
        </div>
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
