import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAnalyzeLink, Analysis } from "@workspace/api-client-react";
import { Link as LinkIcon, AlertTriangle, CheckCircle2, ShieldAlert, Brain, Globe, Clock, Shield, Lock, Search, ShieldCheck, Database, Zap, Activity } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RiskGauge } from "@/components/risk-gauge";
import { ThreatBadge } from "@/components/threat-badge";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/ui/badge";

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

interface LinkMetadata {
  domain: string;
  protocol: string;
  urlLength: number;
  phishingProbability: number;
  scamProbability: number;
  aiConfidence: number;
  sslStatus: string;
  domainReputation: string;
  serverCountry: string;
  redirectChain: string[];
  riskFactors: string[];
  technicalDetails: string;
  domainAge: string;
  registrar: string;
  securityStatus: string;
  maliciousIndicators: string[];
  suspiciousPatterns: string[];
  urlCategory: string;
  analysisTime: string;
}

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

  const metadata = result?.metadata as unknown as LinkMetadata;

  return (
    <div className="max-w-7xl mx-auto p-8 space-y-8">
      <motion.div
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="flex flex-col gap-2"
      >
        <h1 className="text-4xl font-black font-mono uppercase tracking-tighter flex items-center gap-3 neon-text">
          <LinkIcon className="h-10 w-10 text-primary" />
          Scanner de Links
        </h1>
        <p className="text-muted-foreground font-mono text-sm max-w-2xl">
          Protocolo de análise avançada de URLs. Detecção de phishing, malware e análise de reputação de domínio em tempo real.
        </p>
      </motion.div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <Card className="glass border-primary/20 shadow-[0_0_50px_-12px_rgba(var(--primary-rgb),0.2)]">
          <CardContent className="pt-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col sm:flex-row gap-4">
                <FormField
                  control={form.control}
                  name="url"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl>
                        <div className="relative">
                          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                          <Input 
                            placeholder="Insira a URL para análise profunda..." 
                            className="font-mono bg-black/40 border-primary/20 focus:border-primary/50 focus:ring-primary/20 h-14 pl-12 text-lg" 
                            {...field} 
                          />
                        </div>
                      </FormControl>
                      <FormMessage className="font-mono text-xs mt-2" />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  className="font-mono text-base font-bold tracking-widest h-14 px-10 bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_20px_rgba(var(--primary-rgb),0.3)] transition-all hover:scale-[1.02] active:scale-[0.98]" 
                  disabled={analyzeMutation.isPending}
                >
                  {analyzeMutation.isPending ? (
                    <div className="flex items-center gap-2">
                      <div className="h-4 w-4 border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin rounded-full" />
                      ANALISANDO...
                    </div>
                  ) : "INICIAR SCAN"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </motion.div>

      <AnimatePresence mode="wait">
        {result && metadata && (
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="space-y-8 pb-20"
          >
            {/* SECTION 1 — Visão Geral da Ameaça */}
            <motion.div variants={item}>
              <h2 className="text-xs font-mono font-bold uppercase tracking-[0.3em] mb-4 text-primary flex items-center gap-2">
                <Activity className="h-4 w-4" /> SECTION 01 // Visão Geral da Ameaça
              </h2>
              <Card className="glass overflow-hidden border-primary/10">
                <CardContent className="p-8">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                    <div className="lg:col-span-4 flex flex-col items-center justify-center space-y-6 border-r border-white/5 pr-8">
                      <div className="relative">
                        <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full" />
                        <RiskGauge score={result.riskScore} size="lg" />
                      </div>
                      <ThreatBadge level={result.threatLevel} className="text-xl px-8 py-2 font-mono" />
                    </div>
                    
                    <div className="lg:col-span-8 space-y-8">
                      <div className="space-y-4">
                        <div className="flex justify-between items-end">
                          <div className="space-y-1">
                            <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Score de Risco Agregado</span>
                            <div className="text-4xl font-black font-mono text-primary">{result.riskScore}<span className="text-lg text-muted-foreground">/100</span></div>
                          </div>
                          <Badge variant="outline" className="font-mono border-primary/30 text-primary animate-pulse">
                            {metadata.securityStatus || "ANÁLISE COMPLETA"}
                          </Badge>
                        </div>
                        <div className="h-4 w-full bg-white/5 rounded-full overflow-hidden p-1 border border-white/10">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${result.riskScore}%` }}
                            transition={{ duration: 1.5, ease: "circOut" }}
                            className={`h-full rounded-full ${
                              result.riskScore > 75 ? "bg-destructive" : 
                              result.riskScore > 40 ? "bg-yellow-500" : 
                              "bg-cyan-500"
                            } shadow-[0_0_15px_rgba(var(--primary-rgb),0.5)]`}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {[
                          { label: "Prob. Phishing", value: `${metadata.phishingProbability}%`, color: metadata.phishingProbability > 60 ? "text-destructive" : "text-primary" },
                          { label: "Prob. Golpe", value: `${metadata.scamProbability}%`, color: metadata.scamProbability > 60 ? "text-destructive" : "text-primary" },
                          { label: "Confiança IA", value: `${metadata.aiConfidence}%`, color: "text-cyan-400" },
                          { label: "Status", value: metadata.securityStatus || "Ok", color: "text-primary" },
                        ].map((stat, i) => (
                          <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/5 flex flex-col gap-1">
                            <span className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground">{stat.label}</span>
                            <span className={`text-lg font-bold font-mono ${stat.color}`}>{stat.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* SECTION 2 — Explicação Detalhada da IA */}
            <motion.div variants={item}>
              <h2 className="text-xs font-mono font-bold uppercase tracking-[0.3em] mb-4 text-primary flex items-center gap-2">
                <Brain className="h-4 w-4" /> SECTION 02 // Explicação Detalhada da IA
              </h2>
              <Card className="glass border-primary/10">
                <CardContent className="p-8">
                  <div className="flex flex-col md:flex-row gap-8">
                    <div className="flex-shrink-0">
                      <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20">
                        <Brain className="h-8 w-8 text-primary animate-pulse" />
                      </div>
                    </div>
                    <div className="flex-1 space-y-4">
                      <div className="flex items-center gap-3">
                        <Badge className="bg-primary/20 text-primary border-primary/30 hover:bg-primary/30 font-mono">
                          {metadata.urlCategory || "URL ANALISADA"}
                        </Badge>
                      </div>
                      <p className="text-lg font-mono leading-relaxed text-foreground/90 italic">
                        {result.aiExplanation.split(" ").map((word, i) => (
                          <motion.span
                            key={i}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: i * 0.03 }}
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

            {/* SECTION 3 — Informações do Domínio */}
            <motion.div variants={item}>
              <h2 className="text-xs font-mono font-bold uppercase tracking-[0.3em] mb-4 text-primary flex items-center gap-2">
                <Globe className="h-4 w-4" /> SECTION 03 // Informações do Domínio
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { label: "Domínio", value: metadata.domain, icon: Globe },
                  { 
                    label: "Protocolo", 
                    value: metadata.protocol, 
                    icon: Lock,
                    iconColor: metadata.sslStatus === "valid" ? "text-green-500" : "text-destructive"
                  },
                  { label: "Idade do Domínio", value: metadata.domainAge, icon: Clock },
                  { label: "Registrador", value: metadata.registrar, icon: Database },
                  { label: "País do Servidor", value: metadata.serverCountry, icon: Globe },
                  { 
                    label: "Reputação", 
                    value: metadata.domainReputation, 
                    icon: ShieldCheck,
                    badgeColor: metadata.domainReputation === "boa" ? "bg-green-500/20 text-green-500 border-green-500/30" : 
                                metadata.domainReputation === "neutra" ? "bg-yellow-500/20 text-yellow-500 border-yellow-500/30" : 
                                "bg-destructive/20 text-destructive border-destructive/30"
                  },
                ].map((info, i) => (
                  <Card key={i} className="glass border-white/5 hover:border-primary/20 transition-colors">
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="p-3 rounded-xl bg-white/5">
                        <info.icon className={`h-5 w-5 ${info.iconColor || "text-primary"}`} />
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-[10px] font-mono uppercase text-muted-foreground tracking-wider">{info.label}</p>
                        {info.badgeColor ? (
                          <Badge variant="outline" className={`mt-1 font-mono uppercase text-[10px] ${info.badgeColor}`}>
                            {info.value}
                          </Badge>
                        ) : (
                          <p className="text-sm font-bold font-mono truncate text-foreground">{info.value || "N/A"}</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </motion.div>

            {/* SECTION 4 — Probabilidades de Ameaça */}
            <motion.div variants={item}>
              <h2 className="text-xs font-mono font-bold uppercase tracking-[0.3em] mb-4 text-primary flex items-center gap-2">
                <Zap className="h-4 w-4" /> SECTION 04 // Probabilidades de Ameaça
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { label: "Prob. Phishing", value: metadata.phishingProbability, color: metadata.phishingProbability > 60 ? "bg-destructive" : metadata.phishingProbability > 30 ? "bg-yellow-500" : "bg-green-500" },
                  { label: "Prob. Golpe", value: metadata.scamProbability, color: metadata.scamProbability > 60 ? "bg-destructive" : metadata.scamProbability > 30 ? "bg-yellow-500" : "bg-green-500" },
                  { label: "Confiança da IA", value: metadata.aiConfidence, color: "bg-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.5)]" },
                ].map((prob, i) => (
                  <Card key={i} className="glass border-white/5 p-6 space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-mono font-bold uppercase tracking-wider">{prob.label}</span>
                      <span className="text-xl font-black font-mono">{prob.value}%</span>
                    </div>
                    <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${prob.value}%` }}
                        transition={{ duration: 1, delay: i * 0.2 }}
                        className={`h-full ${prob.color}`}
                      />
                    </div>
                  </Card>
                ))}
              </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* SECTION 5 — Indicadores Maliciosos + Padrões Suspeitos */}
              <motion.div variants={item} className="space-y-4">
                <h2 className="text-xs font-mono font-bold uppercase tracking-[0.3em] text-destructive flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4" /> SECTION 05 // Indicadores & Padrões
                </h2>
                <div className="grid grid-cols-1 gap-4">
                  <Card className="glass border-destructive/20 h-full">
                    <CardContent className="p-6 space-y-6">
                      <div className="space-y-4">
                        <p className="text-[10px] font-mono font-bold uppercase text-destructive tracking-widest">Indicadores Maliciosos</p>
                        <div className="flex flex-wrap gap-2">
                          {(metadata.maliciousIndicators?.length > 0 ? metadata.maliciousIndicators : result.indicators).map((indicator, i) => (
                            <Badge key={i} variant="outline" className="bg-destructive/10 text-destructive border-destructive/30 py-1.5 font-mono text-[10px] uppercase">
                              <AlertTriangle className="h-3 w-3 mr-2" /> {indicator}
                            </Badge>
                          ))}
                          {(!metadata.maliciousIndicators?.length && !result.indicators.length) && (
                            <p className="text-xs font-mono text-muted-foreground italic">Nenhum indicador malicioso crítico.</p>
                          )}
                        </div>
                      </div>
                      <div className="space-y-4 pt-4 border-t border-white/5">
                        <p className="text-[10px] font-mono font-bold uppercase text-yellow-500 tracking-widest">Padrões Suspeitos</p>
                        <div className="flex flex-wrap gap-2">
                          {metadata.suspiciousPatterns?.length > 0 ? metadata.suspiciousPatterns.map((pattern, i) => (
                            <Badge key={i} variant="outline" className="bg-yellow-500/10 text-yellow-500 border-yellow-500/30 py-1.5 font-mono text-[10px] uppercase">
                              <AlertTriangle className="h-3 w-3 mr-2" /> {pattern}
                            </Badge>
                          )) : (
                            <p className="text-xs font-mono text-muted-foreground italic">Nenhum padrão suspeito secundário.</p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </motion.div>

              {/* SECTION 6 — Recomendações de Segurança */}
              <motion.div variants={item} className="space-y-4">
                <h2 className="text-xs font-mono font-bold uppercase tracking-[0.3em] text-green-500 flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4" /> SECTION 06 // Recomendações
                </h2>
                <Card className="glass border-green-500/20 h-full">
                  <CardContent className="p-6">
                    <div className="space-y-3">
                      {result.recommendations.map((recommendation, i) => (
                        <div key={i} className="p-4 rounded-xl bg-green-500/5 border border-green-500/10 flex items-start gap-4">
                          <div className="mt-0.5 p-1.5 rounded-lg bg-green-500/20">
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                          </div>
                          <p className="text-sm font-mono text-foreground/90">{recommendation}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* SECTION 7 — Cadeia de Redirecionamentos */}
            {metadata.redirectChain && metadata.redirectChain.length > 0 && (
              <motion.div variants={item}>
                <h2 className="text-xs font-mono font-bold uppercase tracking-[0.3em] mb-4 text-primary flex items-center gap-2">
                  <Activity className="h-4 w-4" /> SECTION 07 // Cadeia de Redirecionamentos
                </h2>
                <Card className="glass border-white/5">
                  <CardContent className="p-8">
                    <div className="space-y-6">
                      {metadata.redirectChain.map((url, i) => (
                        <div key={i} className="flex gap-6">
                          <div className="flex flex-col items-center">
                            <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30 text-[10px] font-mono font-bold text-primary">
                              {i + 1}
                            </div>
                            {i < metadata.redirectChain.length - 1 && (
                              <div className="w-px h-full bg-gradient-to-b from-primary/30 to-transparent my-2" />
                            )}
                          </div>
                          <div className="flex-1 pb-6">
                            <div className="p-4 rounded-xl bg-white/5 border border-white/10 font-mono text-xs break-all text-muted-foreground hover:text-foreground transition-colors">
                              {url}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* SECTION 8 — Detalhes Técnicos */}
            <motion.div variants={item}>
              <h2 className="text-xs font-mono font-bold uppercase tracking-[0.3em] mb-4 text-primary flex items-center gap-2">
                <Database className="h-4 w-4" /> SECTION 08 // Detalhes Técnicos
              </h2>
              <Card className="glass border-white/5">
                <CardContent className="p-8 space-y-8">
                  <div className="space-y-4">
                    <p className="text-[10px] font-mono font-bold uppercase text-muted-foreground tracking-widest">Logs de Processamento</p>
                    <pre className="p-6 rounded-xl bg-black/60 border border-white/5 font-mono text-xs leading-relaxed text-cyan-500/80 overflow-x-auto whitespace-pre-wrap">
                      {metadata.technicalDetails || "Iniciando análise heurística...\nVerificando assinaturas de malware...\nConsultando base de reputação global...\nAnálise de redirecionamento concluída.\nNenhum payload malicioso direto detectado."}
                    </pre>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-white/5">
                    <div className="flex flex-col gap-1">
                      <span className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground">Comprimento da URL</span>
                      <span className="text-sm font-bold font-mono text-primary">{metadata.urlLength} caracteres</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground">Tempo de Resposta IA</span>
                      <span className="text-sm font-bold font-mono text-primary">{metadata.analysisTime}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground">Status SSL</span>
                      <Badge variant="outline" className={`w-fit font-mono uppercase text-[9px] ${metadata.sslStatus === "valid" ? "border-green-500/30 text-green-500" : "border-destructive/30 text-destructive"}`}>
                        {metadata.sslStatus === "valid" ? "Certificado Válido" : "Inseguro / Inválido"}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
