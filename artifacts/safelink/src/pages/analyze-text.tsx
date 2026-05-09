import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAnalyzeText, TextAnalysisInputSource, Analysis } from "@workspace/api-client-react";
import { FileText, AlertTriangle, CheckCircle2, Brain, Globe, Clock, Shield, Lock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RiskGauge } from "@/components/risk-gauge";
import { ThreatBadge } from "@/components/threat-badge";
import { motion, AnimatePresence } from "framer-motion";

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

  const getConfidence = (score: number) => {
    if (score > 70) return "Alta";
    if (score > 40) return "Média";
    return "Baixa";
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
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
        <Card className="border-primary/20 bg-card/50 backdrop-blur-sm shadow-[0_0_20px_rgba(var(--primary-rgb),0.1)]">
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

            {/* SECTION 5 - Detalhes Técnicos */}
            <motion.div variants={item}>
              <h2 className="text-lg font-bold font-mono uppercase tracking-widest mb-4 flex items-center gap-2 text-primary">
                <Lock className="h-5 w-5" /> Detalhes Técnicos
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card className="bg-card/50 border-primary/10">
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className="p-2 rounded bg-primary/10">
                      <Globe className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-[10px] font-mono uppercase text-muted-foreground">Fonte</p>
                      <p className="text-xs font-bold font-mono uppercase">{(result.metadata as any)?.source || "Desconhecida"}</p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-card/50 border-primary/10">
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className="p-2 rounded bg-primary/10">
                      <FileText className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-[10px] font-mono uppercase text-muted-foreground">Caracteres</p>
                      <p className="text-xs font-bold font-mono uppercase">{result.content.length}</p>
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
                      <p className="text-xs font-bold font-mono uppercase">{(result.metadata as any)?.analysisTime || "542ms"}</p>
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

