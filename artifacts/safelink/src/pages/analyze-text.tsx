import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAnalyzeText, TextAnalysisInputSource, Analysis } from "@workspace/api-client-react";
import { FileText, AlertTriangle, CheckCircle2, Brain, Clock, Shield, Lock, MessageSquare, User, Activity, Zap, Info } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RiskGauge } from "@/components/risk-gauge";
import { ThreatBadge } from "@/components/threat-badge";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/ui/badge";

const schema = z.object({
  content: z.string().min(1, "O conteúdo do texto é obrigatório"),
  source: z.nativeEnum(TextAnalysisInputSource).optional(),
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

export default function TextAnalyzer() {
  const [result, setResult] = useState<Analysis | null>(null);
  const analyzeMutation = useAnalyzeText();

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { content: "", source: undefined },
  });

  const onSubmit = (data: z.infer<typeof schema>) => {
    analyzeMutation.mutate({ data }, {
      onSuccess: (res) => setResult(res),
    });
  };

  const metadata = result?.metadata as Record<string, any> | undefined;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <motion.div 
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
      >
        <h1 className="text-3xl font-bold font-mono uppercase tracking-tight flex items-center gap-2">
          <FileText className="h-8 w-8 text-primary" />
          Analisar Texto
        </h1>
        <p className="text-muted-foreground font-mono text-sm">Detecte phishing, golpes e engenharia social em mensagens.</p>
      </motion.div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <Card className="glass border-primary/20 bg-black/20 shadow-lg">
          <CardContent className="pt-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="source"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Select onValueChange={field.onChange} value={field.value || ""}>
                          <SelectTrigger className="w-full sm:w-[250px] font-mono text-xs uppercase bg-background/50 border-primary/20">
                            <SelectValue placeholder="SELECIONAR FONTE (OPCIONAL)" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="sms">SMS</SelectItem>
                            <SelectItem value="email">E-mail</SelectItem>
                            <SelectItem value="whatsapp">WhatsApp</SelectItem>
                            <SelectItem value="telegram">Telegram</SelectItem>
                            <SelectItem value="social">Rede Social</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Textarea 
                          placeholder="Cole o texto suspeito aqui..." 
                          className="min-h-[200px] font-mono resize-none bg-background/50 border-primary/20 focus-visible:ring-primary/50" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" className="w-full font-mono text-sm tracking-widest bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_15px_rgba(var(--primary-rgb),0.4)]" disabled={analyzeMutation.isPending}>
                  {analyzeMutation.isPending ? "VERIFICANDO..." : "INICIAR VERIFICAÇÃO"}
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
            {/* SECTION 1 — Visão Geral */}
            <motion.div variants={item}>
              <h2 className="text-lg font-bold font-mono uppercase tracking-widest mb-4 flex items-center gap-2 text-primary">
                <Shield className="h-5 w-5" /> Visão Geral da Ameaça
              </h2>
              <Card className="glass bg-black/20 border-white/10 overflow-hidden">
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
                        <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden border border-white/10">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${result.riskScore}%` }}
                            transition={{ duration: 1, ease: "easeOut" }}
                            className={`h-full rounded-full ${
                              result.riskScore > 60 ? "bg-destructive shadow-[0_0_15px_rgba(239,68,68,0.5)]" : 
                              result.riskScore > 30 ? "bg-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.5)]" : 
                              "bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.5)]"
                            }`}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                          { label: "Prob. Phishing", value: `${metadata?.phishingProbability || 0}%` },
                          { label: "Prob. Golpe", value: `${metadata?.scamProbability || 0}%` },
                          { label: "Confiança IA", value: `${metadata?.aiConfidence || 0}%` },
                          { label: "Categoria", value: metadata?.fraudCategory || "Geral" }
                        ].map((stat, i) => (
                          <div key={i} className="p-4 rounded-lg bg-white/5 border border-white/10">
                            <p className="text-[10px] font-mono uppercase text-muted-foreground mb-1">{stat.label}</p>
                            <p className="text-sm font-bold font-mono text-primary uppercase">{stat.value}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* SECTION 2 — Análise da IA */}
            <motion.div variants={item}>
              <h2 className="text-lg font-bold font-mono uppercase tracking-widest mb-4 flex items-center gap-2 text-primary">
                <Brain className="h-5 w-5" /> Análise da IA
              </h2>
              <Card className="glass bg-black/20 border-white/10">
                <CardContent className="p-6 space-y-6">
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
                  <div className="flex flex-wrap gap-2">
                    <Badge variant={metadata?.containsLinks ? "destructive" : "outline"} className="font-mono text-[10px] uppercase">
                      {metadata?.containsLinks ? "Contém Links" : "Sem Links"}
                    </Badge>
                    <Badge variant={metadata?.containsPersonalDataRequest ? "destructive" : "outline"} className="font-mono text-[10px] uppercase">
                      {metadata?.containsPersonalDataRequest ? "Solicita Dados Pessoais" : "Sem Solicitação de Dados"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* SECTION 3 — Probabilidades */}
            <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { label: "Probabilidade de Phishing", value: metadata?.phishingProbability || 0, color: (metadata?.phishingProbability || 0) > 60 ? "bg-destructive" : (metadata?.phishingProbability || 0) > 30 ? "bg-yellow-500" : "bg-green-500" },
                { label: "Probabilidade de Golpe", value: metadata?.scamProbability || 0, color: (metadata?.scamProbability || 0) > 60 ? "bg-destructive" : (metadata?.scamProbability || 0) > 30 ? "bg-yellow-500" : "bg-green-500" },
                { label: "Confiança da IA", value: metadata?.aiConfidence || 0, color: "bg-primary" },
              ].map((bar, i) => (
                <Card key={i} className="glass bg-black/20 border-white/10 p-4">
                  <div className="space-y-3">
                    <div className="flex justify-between text-[10px] font-mono uppercase tracking-wider font-bold">
                      <span>{bar.label}</span>
                      <span>{bar.value}%</span>
                    </div>
                    <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${bar.value}%` }}
                        transition={{ duration: 1, delay: i * 0.1 }}
                        className={`h-full rounded-full ${bar.color}`}
                      />
                    </div>
                  </div>
                </Card>
              ))}
            </motion.div>

            {/* SECTION 4 — Técnicas de Engenharia Social */}
            {metadata?.socialEngineeringTechniques && metadata.socialEngineeringTechniques.length > 0 && (
              <motion.div variants={item}>
                <h2 className="text-lg font-bold font-mono uppercase tracking-widest mb-4 flex items-center gap-2 text-purple-500">
                  <Zap className="h-5 w-5" /> Técnicas de Engenharia Social
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {metadata.socialEngineeringTechniques.map((tech: string, i: number) => (
                    <Card key={i} className="glass bg-purple-500/5 border-purple-500/20 p-4 flex items-center gap-3">
                      <div className="p-2 rounded bg-purple-500/20">
                        <Zap className="h-4 w-4 text-purple-500" />
                      </div>
                      <span className="text-sm font-mono">{tech}</span>
                    </Card>
                  ))}
                </div>
              </motion.div>
            )}

            {/* SECTION 5 — Indicadores de Urgência */}
            {metadata?.urgencyIndicators && metadata.urgencyIndicators.length > 0 && (
              <motion.div variants={item}>
                <h2 className="text-lg font-bold font-mono uppercase tracking-widest mb-4 flex items-center gap-2 text-orange-500">
                  <Activity className="h-5 w-5" /> Indicadores de Urgência Artificial
                </h2>
                <div className="flex flex-wrap gap-2">
                  {metadata.urgencyIndicators.map((phrase: string, i: number) => (
                    <Badge key={i} className="bg-orange-500/10 text-orange-500 border-orange-500/30 hover:bg-orange-500/20 font-mono py-1.5 px-3">
                      {phrase}
                    </Badge>
                  ))}
                </div>
              </motion.div>
            )}

            {/* SECTION 6 — Indicadores de Risco + Recomendações */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <motion.div variants={item} className="space-y-4">
                <h2 className="text-lg font-bold font-mono uppercase tracking-widest flex items-center gap-2 text-destructive">
                  <AlertTriangle className="h-5 w-5" /> Indicadores de Risco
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

            {/* SECTION 7 — Detalhes Técnicos */}
            <motion.div variants={item}>
              <h2 className="text-lg font-bold font-mono uppercase tracking-widest mb-4 flex items-center gap-2 text-primary">
                <Lock className="h-5 w-5" /> Detalhes Técnicos
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { icon: MessageSquare, label: "Fonte", value: metadata?.source || "Desconhecida" },
                  { icon: FileText, label: "Caracteres", value: metadata?.charCount || result.content.length },
                  { icon: User, label: "Entidade Imitada", value: metadata?.impersonatedEntity || "Nenhuma" },
                  { icon: User, label: "Público-Alvo", value: metadata?.targetAudience || "Geral" },
                  { icon: Info, label: "Sentimento", value: metadata?.sentimentAnalysis || "Neutro" },
                  { icon: Clock, label: "Tempo de Análise", value: metadata?.analysisTime || "542ms" },
                ].map((detail, i) => (
                  <Card key={i} className="glass bg-black/20 border-white/10 p-4 flex items-center gap-4">
                    <div className="p-2 rounded bg-primary/10">
                      <detail.icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-[10px] font-mono uppercase text-muted-foreground">{detail.label}</p>
                      <p className="text-xs font-bold font-mono uppercase">{detail.value}</p>
                    </div>
                  </Card>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
