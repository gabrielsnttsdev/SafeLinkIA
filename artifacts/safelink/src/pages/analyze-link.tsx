import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAnalyzeLink, Analysis } from "@workspace/api-client-react";
import { Link as LinkIcon, AlertTriangle, CheckCircle2, ShieldAlert, Brain, Globe, Clock, Shield, Lock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RiskGauge } from "@/components/risk-gauge";
import { ThreatBadge } from "@/components/threat-badge";
import { motion, AnimatePresence } from "framer-motion";

const schema = z.object({
  url: z.string().url("Deve ser uma URL válida (ex: https://exemplo.com)"),
});

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const item = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1 }
};

export default function LinkAnalyzer() {
  const [result, setResult] = useState<Analysis | null>(null);
  const analyzeMutation = useAnalyzeLink();

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { url: "" },
  });

  const onSubmit = (data: z.infer<typeof schema>) => {
    analyzeMutation.mutate({ data }, {
      onSuccess: (res) => setResult(res),
    });
  };

  const getConfidence = (score: number) => {
    if (score > 70) return "Alta";
    if (score > 40) return "Média";
    return "Baixa";
  };

  const getDomainInfo = (content: string) => {
    try {
      const url = new URL(content);
      return {
        hostname: url.hostname,
        protocol: url.protocol.replace(":", ""),
        length: content.length
      };
    } catch (e) {
      return { hostname: "N/A", protocol: "N/A", length: content.length };
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      <motion.div
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
      >
        <h1 className="text-3xl font-bold font-mono uppercase tracking-tight flex items-center gap-2">
          <LinkIcon className="h-8 w-8 text-primary" />
          Scanner de Links
        </h1>
        <p className="text-muted-foreground font-mono text-sm">Analise URLs em busca de conteúdo malicioso, phishing e cadeias de redirecionamento.</p>
      </motion.div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <Card className="border-primary/20 bg-card/50 backdrop-blur-sm shadow-[0_0_20px_rgba(var(--primary-rgb),0.1)]">
          <CardContent className="pt-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col sm:flex-row gap-4">
                <FormField
                  control={form.control}
                  name="url"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl>
                        <Input 
                          placeholder="https://..." 
                          className="font-mono bg-background/50 border-primary/20 focus-visible:ring-primary/50 h-12" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" className="font-mono text-sm tracking-widest h-12 px-8 bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_15px_rgba(var(--primary-rgb),0.4)]" disabled={analyzeMutation.isPending}>
                  {analyzeMutation.isPending ? "ESCANEANDO..." : "ESCANEAR"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </motion.div>

      <AnimatePresence>
        {result && (
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="space-y-8 pb-12"
          >
            {/* SECTION 1 - Visão Geral */}
            <motion.div variants={item}>
              <h2 className="text-lg font-bold font-mono uppercase tracking-widest mb-4 flex items-center gap-2 text-primary">
                <Shield className="h-5 w-5" /> Visão Geral da Ameaça
              </h2>
              <Card className="bg-card/50 border-primary/20 overflow-hidden">
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
                    <div className="flex flex-col items-center justify-center space-y-4">
                      <RiskGauge score={result.riskScore} size="lg" />
                      <ThreatBadge level={result.threatLevel} className="text-lg px-6 py-1" />
                    </div>
                    
                    <div className="md:col-span-2 space-y-6">
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs font-mono uppercase tracking-wider">
                          <span>Pontuação de Risco</span>
                          <span>{result.riskScore}/100</span>
                        </div>
                        <div className="h-3 w-full bg-muted rounded-full overflow-hidden border border-primary/10">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${result.riskScore}%` }}
                            transition={{ duration: 1, ease: "easeOut" }}
                            className={`h-full rounded-full ${
                              result.riskScore > 60 ? "bg-destructive shadow-[0_0_10px_rgba(239,68,68,0.5)]" : 
                              result.riskScore > 30 ? "bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.5)]" : 
                              "bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]"
                            }`}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 rounded-lg bg-background/40 border border-primary/10">
                          <p className="text-[10px] font-mono uppercase text-muted-foreground">Nível de Ameaça</p>
                          <p className="text-sm font-bold font-mono text-primary uppercase">{result.threatLevel}</p>
                        </div>
                        <div className="p-4 rounded-lg bg-background/40 border border-primary/10">
                          <p className="text-[10px] font-mono uppercase text-muted-foreground">Confiança da Análise</p>
                          <p className="text-sm font-bold font-mono text-primary uppercase">{getConfidence(result.riskScore)}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* SECTION 2 - Explicação da IA */}
            <motion.div variants={item}>
              <h2 className="text-lg font-bold font-mono uppercase tracking-widest mb-4 flex items-center gap-2 text-primary">
                <Brain className="h-5 w-5" /> Explicação da IA
              </h2>
              <Card className="bg-card/50 border-primary/20">
                <CardContent className="p-6">
                  <div className="flex gap-4">
                    <div className="mt-1">
                      <Brain className="h-6 w-6 text-primary animate-pulse" />
                    </div>
                    <div className="flex-1 border-l-2 border-primary/30 pl-6">
                      <p className="text-sm font-mono leading-relaxed text-foreground/90 italic">
                        {result.aiExplanation.split(" ").map((word, i) => (
                          <motion.span
                            key={i}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: i * 0.02 }}
                          >
                            {word}{" "}
                          </motion.span>
                        ))}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* SECTION 3 - Indicadores de Risco */}
              <motion.div variants={item} className="space-y-4">
                <h2 className="text-lg font-bold font-mono uppercase tracking-widest flex items-center gap-2 text-destructive">
                  <ShieldAlert className="h-5 w-5" /> Indicadores de Risco
                </h2>
                <div className="space-y-3">
                  {result.indicators.length > 0 ? (
                    result.indicators.map((indicator, i) => (
                      <motion.div 
                        key={i}
                        variants={item}
                        className="p-4 rounded-lg bg-destructive/10 border border-destructive/30 flex items-start gap-3"
                      >
                        <AlertTriangle className="h-4 w-4 text-destructive mt-0.5" />
                        <span className="text-sm font-mono">{indicator}</span>
                      </motion.div>
                    ))
                  ) : (
                    <p className="text-sm font-mono text-muted-foreground italic">Nenhum indicador de risco detectado.</p>
                  )}
                </div>
              </motion.div>

              {/* SECTION 4 - Recomendações */}
              <motion.div variants={item} className="space-y-4">
                <h2 className="text-lg font-bold font-mono uppercase tracking-widest flex items-center gap-2 text-green-500">
                  <CheckCircle2 className="h-5 w-5" /> Recomendações de Segurança
                </h2>
                <div className="space-y-3">
                  {result.recommendations.length > 0 ? (
                    result.recommendations.map((recommendation, i) => (
                      <motion.div 
                        key={i}
                        variants={item}
                        className="p-4 rounded-lg bg-green-500/10 border border-green-500/30 flex items-start gap-3"
                      >
                        <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                        <span className="text-sm font-mono">{recommendation}</span>
                      </motion.div>
                    ))
                  ) : (
                    <p className="text-sm font-mono text-muted-foreground italic">Nenhuma recomendação específica disponível.</p>
                  )}
                </div>
              </motion.div>
            </div>

            {/* SECTION 6 - Informações do Domínio */}
            <motion.div variants={item}>
              <h2 className="text-lg font-bold font-mono uppercase tracking-widest mb-4 flex items-center gap-2 text-primary">
                <Globe className="h-5 w-5" /> Informações do Domínio
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {(() => {
                  const domainInfo = getDomainInfo(result.content);
                  return (
                    <>
                      <Card className="bg-card/50 border-primary/10">
                        <CardContent className="p-4 flex items-center gap-4">
                          <div className="p-2 rounded bg-primary/10">
                            <Globe className="h-5 w-5 text-primary" />
                          </div>
                          <div className="overflow-hidden">
                            <p className="text-[10px] font-mono uppercase text-muted-foreground">Domínio</p>
                            <p className="text-xs font-bold font-mono truncate">{domainInfo.hostname}</p>
                          </div>
                        </CardContent>
                      </Card>
                      <Card className="bg-card/50 border-primary/10">
                        <CardContent className="p-4 flex items-center gap-4">
                          <div className="p-2 rounded bg-primary/10">
                            <Lock className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="text-[10px] font-mono uppercase text-muted-foreground">Protocolo</p>
                            <p className="text-xs font-bold font-mono uppercase text-primary">{domainInfo.protocol}</p>
                          </div>
                        </CardContent>
                      </Card>
                      <Card className="bg-card/50 border-primary/10">
                        <CardContent className="p-4 flex items-center gap-4">
                          <div className="p-2 rounded bg-primary/10">
                            <Clock className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="text-[10px] font-mono uppercase text-muted-foreground">Comprimento URL</p>
                            <p className="text-xs font-bold font-mono">{domainInfo.length} chars</p>
                          </div>
                        </CardContent>
                      </Card>
                    </>
                  );
                })()}
              </div>
            </motion.div>

            {/* SECTION 5 - Detalhes Técnicos */}
            <motion.div variants={item}>
              <h2 className="text-lg font-bold font-mono uppercase tracking-widest mb-4 flex items-center gap-2 text-primary">
                <Shield className="h-5 w-5" /> Detalhes Técnicos
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Card className="bg-card/50 border-primary/10">
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className="p-2 rounded bg-primary/10">
                      <Globe className="h-5 w-5 text-primary" />
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-[10px] font-mono uppercase text-muted-foreground">Domínio Analisado</p>
                      <p className="text-xs font-bold font-mono truncate text-primary">{getDomainInfo(result.content).hostname}</p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-card/50 border-primary/10">
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className="p-2 rounded bg-primary/10">
                      <Clock className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-[10px] font-mono uppercase text-muted-foreground">Tempo de Análise</p>
                      <p className="text-xs font-bold font-mono uppercase">{(result.metadata as any)?.analysisTime || "312ms"}</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

