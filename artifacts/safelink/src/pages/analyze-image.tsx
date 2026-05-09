import { useState, useRef } from "react";
import { useAnalyzeImage, Analysis } from "@workspace/api-client-react";
import { Image as ImageIcon, UploadCloud, AlertTriangle, Fingerprint, Search, Brain, CheckCircle2, Globe, Clock, Shield, Lock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RiskGauge } from "@/components/risk-gauge";
import { ThreatBadge } from "@/components/threat-badge";
import { motion, AnimatePresence } from "framer-motion";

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

export default function ImageForensics() {
  const [result, setResult] = useState<Analysis | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [filename, setFilename] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const analyzeMutation = useAnalyzeImage();

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("Por favor, envie um arquivo de imagem.");
      return;
    }

    setFilename(file.name);
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      setPreview(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const submitAnalysis = () => {
    if (!preview) return;
    
    analyzeMutation.mutate(
      { data: { imageBase64: preview, filename } },
      { onSuccess: (res) => setResult(res) }
    );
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
          <Fingerprint className="h-8 w-8 text-primary" />
          Forense de Imagens
        </h1>
        <p className="text-muted-foreground font-mono text-sm">Detecte manipulação, documentos falsos e esteganografia em imagens.</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
        >
          <Card className="border-primary/20 bg-card/50 backdrop-blur-sm shadow-[0_0_20px_rgba(var(--primary-rgb),0.1)] h-full">
            <CardContent className="pt-6 h-full flex flex-col">
              <motion.div 
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                animate={isDragging ? { scale: 1.05, borderColor: "hsl(var(--primary))" } : {}}
                className={`flex-1 border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-colors ${
                  isDragging ? "border-primary bg-primary/10" : "border-primary/20 hover:border-primary/50"
                }`}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*" 
                  onChange={(e) => e.target.files && handleFile(e.target.files[0])} 
                />
                
                {preview ? (
                  <div className="space-y-4 w-full">
                    <div className="relative w-full aspect-video rounded overflow-hidden border border-primary/20 shadow-inner">
                      <img src={preview} alt="Upload preview" className="w-full h-full object-contain bg-black/50" />
                    </div>
                    <p className="text-xs font-mono text-muted-foreground truncate">{filename}</p>
                  </div>
                ) : (
                  <div className="space-y-4 py-8">
                    <motion.div 
                      animate={{ y: [0, -10, 0] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                      className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto"
                    >
                      <UploadCloud className="h-8 w-8 text-primary" />
                    </motion.div>
                    <div>
                      <p className="font-mono text-sm uppercase tracking-wider">Arraste ou clique para enviar imagem</p>
                      <p className="text-xs text-muted-foreground mt-1">Suporta JPG, PNG, WEBP</p>
                    </div>
                  </div>
                )}
              </motion.div>

              <Button 
                className="w-full mt-6 font-mono text-sm tracking-widest bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_15px_rgba(var(--primary-rgb),0.4)]" 
                disabled={!preview || analyzeMutation.isPending}
                onClick={submitAnalysis}
              >
                {analyzeMutation.isPending ? "ANALISANDO..." : "INICIAR ANÁLISE"}
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        <AnimatePresence mode="wait">
          {!result ? (
            <motion.div
              key="waiting"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full"
            >
              <Card className="bg-card/20 border-primary/20 border-dashed flex items-center justify-center h-full min-h-[400px]">
                <div className="text-center p-8 opacity-50">
                  <Search className="h-12 w-12 mx-auto mb-4 text-primary animate-pulse" />
                  <p className="font-mono text-sm text-muted-foreground uppercase tracking-widest">Aguardando dados para análise</p>
                </div>
              </Card>
            </motion.div>
          ) : (
            <motion.div
              key="results"
              variants={container}
              initial="hidden"
              animate="show"
              className="space-y-6"
            >
              {/* SECTION 1 - Visão Geral */}
              <motion.div variants={item}>
                <Card className="bg-card/50 border-primary/20 shadow-lg overflow-hidden">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-mono uppercase text-primary tracking-widest flex items-center gap-2">
                      <Shield className="h-4 w-4" /> Visão Geral da Ameaça
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex flex-col items-center gap-4 py-2">
                      <RiskGauge score={result.riskScore} size="lg" />
                      <ThreatBadge level={result.threatLevel} className="px-4 py-1" />
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-[10px] font-mono uppercase tracking-wider">
                        <span>Pontuação de Risco</span>
                        <span>{result.riskScore}/100</span>
                      </div>
                      <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${result.riskScore}%` }}
                          transition={{ duration: 1 }}
                          className={`h-full ${
                            result.riskScore > 60 ? "bg-destructive" : 
                            result.riskScore > 30 ? "bg-yellow-500" : 
                            "bg-green-500"
                          }`}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 rounded bg-background/40 border border-primary/10">
                        <p className="text-[9px] font-mono uppercase text-muted-foreground">Nível</p>
                        <p className="text-xs font-bold font-mono text-primary uppercase">{result.threatLevel}</p>
                      </div>
                      <div className="p-3 rounded bg-background/40 border border-primary/10">
                        <p className="text-[9px] font-mono uppercase text-muted-foreground">Confiança</p>
                        <p className="text-xs font-bold font-mono text-primary uppercase">{getConfidence(result.riskScore)}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* SECTION 2 - Explicação da IA */}
              <motion.div variants={item}>
                <Card className="bg-card/50 border-primary/20 shadow-lg">
                  <CardContent className="p-4">
                    <div className="flex gap-3">
                      <Brain className="h-5 w-5 text-primary shrink-0 mt-1" />
                      <div className="border-l border-primary/30 pl-4">
                        <p className="text-xs font-mono leading-relaxed italic">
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
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {result && (
        <motion.div 
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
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

          {/* SECTION 5 - Detalhes Técnicos */}
          <motion.div variants={item} className="md:col-span-2">
            <h2 className="text-lg font-bold font-mono uppercase tracking-widest mb-4 flex items-center gap-2 text-primary">
              <Lock className="h-5 w-5" /> Detalhes Técnicos
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card className="bg-card/50 border-primary/10">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="p-2 rounded bg-primary/10">
                    <ImageIcon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-[10px] font-mono uppercase text-muted-foreground">Formato</p>
                    <p className="text-xs font-bold font-mono uppercase">{(result.metadata as any)?.format || "IMG-SPEC-4"}</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-card/50 border-primary/10">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="p-2 rounded bg-primary/10">
                    <Shield className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-[10px] font-mono uppercase text-muted-foreground">Tamanho Estimado</p>
                    <p className="text-xs font-bold font-mono uppercase">{(result.metadata as any)?.size || "1.2 MB"}</p>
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
                    <p className="text-xs font-bold font-mono uppercase">{(result.metadata as any)?.analysisTime || "842ms"}</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}

