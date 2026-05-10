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
      className="p-8 max-w-7xl mx-auto space-y-8"
    >
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-mono uppercase tracking-tight neon-text">Painel de Controle</h1>
          <p className="text-muted-foreground font-mono text-sm">Status do sistema e inteligência de ameaças</p>
        </div>
        <div className="flex items-center gap-4 bg-black/20 backdrop-blur-md px-4 py-2 rounded-lg border border-white/5">
          <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Status do Sistema:</span>
          <div className="flex gap-1.5">
            {[1, 2, 3, 4].map((i) => (
              <motion.div
                key={i}
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 2, repeat: Infinity, delay: i * 0.2 }}
                className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"
              />
            ))}
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div variants={itemVariants}>
          <StatCard title="Total de Verificações" value={data.totalAnalyses} icon={Activity} />
        </motion.div>
        <motion.div variants={itemVariants}>
          <StatCard title="Ameaças Detectadas" value={data.threatsDetected} icon={AlertTriangle} variant="destructive" />
        </motion.div>
        <motion.div variants={itemVariants}>
          <StatCard title="Verificações Seguras" value={data.safeChecks} icon={CheckCircle2} variant="success" />
        </motion.div>
        <motion.div variants={itemVariants}>
          <Card className="bg-black/20 backdrop-blur-xl border border-white/5 hover:border-primary/30 transition-all duration-300 group">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-mono tracking-widest uppercase text-muted-foreground">Risco Médio</CardTitle>
              <div className="p-2 rounded-full bg-primary/10 border border-primary/20 group-hover:border-primary/40 transition-colors">
                <Shield className="h-4 w-4 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex justify-center py-2">
                <RiskGauge score={Math.round(data.avgRiskScore)} size="sm" />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <Card className="h-full bg-black/20 backdrop-blur-xl border border-white/5 relative overflow-hidden group">
            <CardHeader>
              <CardTitle className="font-mono text-sm uppercase tracking-widest">Matriz de Ameaças</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <XAxis 
                      dataKey="name" 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false}
                      fontFamily="Fira Code"
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false}
                      fontFamily="Fira Code"
                    />
                    <Tooltip 
                      cursor={{ fill: 'rgba(var(--primary), 0.05)' }}
                      contentStyle={{ 
                        backgroundColor: 'rgba(0, 0, 0, 0.8)', 
                        borderColor: 'rgba(255, 255, 255, 0.1)', 
                        borderRadius: '8px',
                        backdropFilter: 'blur(12px)',
                        fontFamily: 'Fira Code'
                      }}
                    />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill="hsl(180 100% 40%)" fillOpacity={0.8} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="bg-black/20 backdrop-blur-xl border border-white/5 h-full">
            <CardHeader>
              <CardTitle className="font-mono text-sm uppercase tracking-widest">Atividade Recente</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.recentAnalyses.length === 0 ? (
                  <p className="text-sm text-muted-foreground font-mono">Nenhum dado disponível.</p>
                ) : (
                  <div className="relative space-y-4 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[1px] before:bg-white/10">
                    {data.recentAnalyses.map(analysis => (
                      <div key={analysis.id} className="relative pl-8 group">
                        <div className={`absolute left-0 top-1.5 w-6 h-6 rounded-full border border-white/10 flex items-center justify-center bg-black transition-colors group-hover:border-primary/50 shadow-[0_0_10px_rgba(0,0,0,0.5)]`}>
                          <div className={`w-2 h-2 rounded-full ${
                            analysis.threatLevel === 'safe' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' :
                            ['low', 'medium'].includes(analysis.threatLevel) ? 'bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.5)]' :
                            'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]'
                          }`} />
                        </div>
                        <div className="p-3 rounded-lg bg-white/5 border border-white/5 hover:border-white/10 transition-all">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] font-mono font-bold uppercase text-primary/70">{translateType(analysis.type)}</span>
                            <ThreatBadge level={analysis.threatLevel} />
                          </div>
                          <div className="text-sm text-muted-foreground line-clamp-1 mb-2 font-mono text-[12px]">{analysis.content}</div>
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] text-muted-foreground/50 font-mono">{format(new Date(analysis.createdAt), "dd/MM, HH:mm")}</span>
                            <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-white/5">SCORE: {analysis.riskScore}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}

function StatCard({ title, value, icon: Icon, variant = "primary" }: { title: string, value: number, icon: any, variant?: "primary" | "destructive" | "success" }) {
  const colors = {
    primary: "text-primary bg-primary/10 border-primary/20 group-hover:border-primary/40",
    destructive: "text-destructive bg-destructive/10 border-destructive/20 group-hover:border-destructive/40",
    success: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20 group-hover:border-emerald-500/40"
  };

  return (
    <Card className="bg-black/20 backdrop-blur-xl border border-white/5 hover:border-white/10 transition-all duration-300 group overflow-hidden relative">
      <motion.div 
        className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity"
      />
      <CardHeader className="flex flex-row items-center justify-between pb-2 relative z-10">
        <CardTitle className="text-[10px] font-mono tracking-[0.2em] uppercase text-muted-foreground/70">{title}</CardTitle>
        <div className={`p-2 rounded-lg border transition-all duration-300 ${colors[variant]}`}>
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent className="relative z-10">
        <div className="text-3xl font-bold font-mono tracking-tighter">
          <AnimatedNumber value={value} />
        </div>
        <div className="mt-1 h-1 w-full bg-white/5 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className={`h-full ${
              variant === 'primary' ? 'bg-primary/50' : 
              variant === 'destructive' ? 'bg-destructive/50' : 
              'bg-emerald-500/50'
            }`}
          />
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
