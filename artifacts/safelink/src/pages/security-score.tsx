import { useGetUserSecurityScore, getGetUserSecurityScoreQueryKey } from "@workspace/api-client-react";
import { Shield, Brain, Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";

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
    transition: { type: "spring", stiffness: 100 } as const
  }
};

export default function SecurityScore() {
  const { data, isLoading } = useGetUserSecurityScore({
    query: { queryKey: getGetUserSecurityScoreQueryKey() }
  });

  if (isLoading) {
    return (
      <div className="p-6 max-w-5xl mx-auto space-y-6">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!data) return null;

  const getGradeColor = (grade: string) => {
    if (grade.startsWith("A")) return "text-chart-1";
    if (grade.startsWith("B")) return "text-chart-2";
    if (grade.startsWith("C")) return "text-chart-3";
    if (grade.startsWith("D")) return "text-chart-4";
    return "text-chart-5";
  };

  const translateType = (type: string) => {
    const types: Record<string, string> = {
      'TEXT': 'Texto',
      'LINK': 'Link',
      'IMAGE': 'Imagem',
      'DEEPFAKE': 'Deepfake'
    };
    return types[type.toUpperCase()] || type;
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="p-6 max-w-5xl mx-auto space-y-6"
    >
      <motion.div variants={itemVariants}>
        <h1 className="text-3xl font-bold font-mono uppercase tracking-tight flex items-center gap-2">
          <Shield className="h-8 w-8 text-primary" />
          Pontuação de Segurança
        </h1>
        <p className="text-muted-foreground font-mono text-sm">Avaliação de Risco Global baseada no seu histórico de análises.</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div variants={itemVariants} className="md:col-span-1">
          <Card className="h-full bg-card/50 border-border/50 text-center flex flex-col justify-center py-8 relative overflow-hidden group">
            <motion.div 
              className="absolute inset-0 pointer-events-none opacity-20"
              animate={{
                boxShadow: ["inset 0 0 40px rgba(var(--primary), 0)", "inset 0 0 40px rgba(var(--primary), 0.5)", "inset 0 0 40px rgba(var(--primary), 0)"]
              }}
              transition={{ duration: 3, repeat: Infinity }}
            />
            <CardHeader>
              <CardTitle className="font-mono text-sm uppercase tracking-widest text-muted-foreground">Nota Geral</CardTitle>
            </CardHeader>
            <CardContent className="relative">
              <div className="relative inline-block">
                <svg className="w-48 h-48 -rotate-90">
                  <circle
                    cx="96"
                    cy="96"
                    r="88"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    className="text-muted/20"
                  />
                  <motion.circle
                    cx="96"
                    cy="96"
                    r="88"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray={2 * Math.PI * 88}
                    initial={{ strokeDashoffset: 2 * Math.PI * 88 }}
                    animate={{ strokeDashoffset: 2 * Math.PI * 88 * (1 - data.score / 100) }}
                    transition={{ duration: 2, ease: "easeOut" }}
                    className={getGradeColor(data.grade)}
                  />
                </svg>
                <motion.div 
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.5, type: "spring" }}
                  className={`absolute inset-0 flex flex-col items-center justify-center ${getGradeColor(data.grade)} drop-shadow-[0_0_15px_currentColor]`}
                >
                  <span className="text-6xl font-black font-mono">{data.grade}</span>
                  <span className="text-lg font-mono font-bold opacity-70">{data.score}/100</span>
                </motion.div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants} className="md:col-span-2">
          <Card className="h-full bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="font-mono text-sm uppercase tracking-widest flex items-center gap-2">
                <Brain className="h-4 w-4" /> Insights da IA
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-4">
                {data.insights.map((insight, i) => (
                  <motion.li 
                    key={i} 
                    initial={{ x: 20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.8 + i * 0.1 }}
                    className="flex gap-3 text-sm leading-relaxed bg-background/50 p-3 rounded border border-border/50"
                  >
                    <Activity className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span>{insight}</span>
                  </motion.li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <motion.h2 variants={itemVariants} className="text-lg font-bold font-mono uppercase tracking-widest mt-8 mb-4 border-b border-border/50 pb-2">Análise por Módulo</motion.h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {data.riskByType.map((item, index) => (
          <motion.div key={item.type} variants={itemVariants}>
            <Card className="bg-card border-border hover:border-primary/50 transition-colors">
              <CardHeader className="pb-2">
                <CardTitle className="font-mono text-xs uppercase tracking-widest text-muted-foreground flex justify-between">
                  {translateType(item.type)}
                  <span className="text-[10px] text-muted-foreground/50">{item.count} scans</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-end gap-2">
                  <span className="text-2xl font-mono font-bold">{Math.round(item.avgRisk)}</span>
                  <span className="text-xs text-muted-foreground mb-1 font-mono">/100 RISCO MÉDIO</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
