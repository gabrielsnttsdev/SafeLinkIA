import { useState, useRef } from "react";
import { useAnalyzeDeepfake, Analysis, DeepfakeAnalysisInputMediaType } from "@workspace/api-client-react";
import { FileAudio, UploadCloud, AlertTriangle, Eye, Video, Brain, CheckCircle2, Clock, Shield, Lock, ImageIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RiskGauge } from "@/components/risk-gauge";
import { ThreatBadge } from "@/components/threat-badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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

export default function DeepfakeDetector() {
  const [result, setResult] = useState<Analysis | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [filename, setFilename] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<DeepfakeAnalysisInputMediaType>("video");
  const [isDragging, setIsDragging] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const analyzeMutation = useAnalyzeDeepfake();

  const handleFile = (file: File) => {
    setFilename(file.name);
    
    // Auto-detect type
    if (file.type.startsWith("image/")) setMediaType("image");
    else if (file.type.startsWith("video/")) setMediaType("video");
    else if (file.type.startsWith("audio/")) setMediaType("audio");
    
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
      { data: { mediaBase64: preview, mediaType, filename } },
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
          <Eye className="h-8 w-8 text-primary" />
          Detector de Deepfake
        </h1>
        <p className="text-muted-foreground font-mono text-sm">Análise espectral e temporal de mídia sintética para detecção de deepfakes.</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
        >
          <Card className="border-primary/20 bg-card/50 backdrop-blur-sm shadow-[0_0_20px_rgba(var(--primary-rgb),0.1)] flex flex-col h-full">
            <CardContent className="pt-6 flex-1 flex flex-col">
              <div className="mb-4">
                <Select value={mediaType} onValueChange={(val) => setMediaType(val as any)}>
                  <SelectTrigger className="font-mono text-xs uppercase bg-background/50 border-primary/20">
                    <SelectValue placeholder="Selecione o tipo de mídia" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="image">Frame de Imagem</SelectItem>
                    <SelectItem value="video">Sequência de Vídeo</SelectItem>
                    <SelectItem value="audio">Faixa de Áudio</SelectItem>
                  </SelectContent>
                </Select>
              </div>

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
                  accept="image/*,video/*,audio/*" 
                  onChange={(e) => e.target.files && handleFile(e.target.files[0])} 
                />
                
                {preview ? (
                  <div className="space-y-4 w-full">
                    <div className="relative w-full aspect-video rounded overflow-hidden border border-primary/20 bg-black/50 flex items-center justify-center shadow-inner">
                      {mediaType === "image" ? (
                         <img src={preview} alt="Preview" className="w-full h-full object-contain" />
                      ) : mediaType === "video" ? (
                         <Video className="h-12 w-12 text-primary" />
                      ) : (
                         <FileAudio className="h-12 w-12 text-primary" />
                      )}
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
                      <p className="font-mono text-sm uppercase tracking-wider">Carregar mídia para inspeção</p>
                    </div>
                  </div>
                )}
              </motion.div>

              <Button 
                className="w-full mt-6 font-mono text-sm tracking-widest bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_15px_rgba(var(--primary-rgb),0.4)]" 
                disabled={!preview || analyzeMutation.isPending}
                onClick={submitAnalysis}
              >
                {analyzeMutation.isPending ? "PROCESSANDO..." : "INICIAR DETECÇÃO"}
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
                  <Eye className="h-12 w-12 mx-auto mb-4 text-primary animate-pulse" />
                  <p className="font-mono text-sm text-muted-foreground uppercase tracking-widest">Sistema Operacional</p>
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
                      <Shield className="h-4 w-4" /> Relatório de Mídia Sintética
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex flex-col items-center gap-4 py-2">
                      <RiskGauge score={result.riskScore} size="lg" />
                      <ThreatBadge level={result.threatLevel} className="px-4 py-1" />
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-[10px] font-mono uppercase tracking-wider">
                        <span>Probabilidade Sintética</span>
                        <span>{result.riskScore}%</span>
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
                        <p className="text-[9px] font-mono uppercase text-muted-foreground">Autenticidade</p>
                        <p className="text-xs font-bold font-mono text-primary uppercase">{result.riskScore > 50 ? "Sintético" : "Genuíno"}</p>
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
              <AlertTriangle className="h-5 w-5" /> Artefatos Sintéticos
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
                <p className="text-sm font-mono text-muted-foreground italic">Nenhum artefato sintético detectado.</p>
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
                <p className="text-sm font-mono text-muted-foreground italic">Nenhuma recomendação adicional.</p>
              )}
            </div>
          </motion.div>

          {/* SECTION 5 - Detalhes Técnicos */}
          <motion.div variants={item} className="md:col-span-2">
            <h2 className="text-lg font-bold font-mono uppercase tracking-widest mb-4 flex items-center gap-2 text-primary">
              <Lock className="h-5 w-5" /> Detalhes Técnicos
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <Card className="bg-card/50 border-primary/10">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="p-2 rounded bg-primary/10">
                    <ImageIcon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-[10px] font-mono uppercase text-muted-foreground">Tipo de Mídia</p>
                    <p className="text-xs font-bold font-mono uppercase">{mediaType}</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-card/50 border-primary/10">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="p-2 rounded bg-primary/10">
                    <Shield className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-[10px] font-mono uppercase text-muted-foreground">Prob. Sintética</p>
                    <p className="text-xs font-bold font-mono uppercase">{result.riskScore}%</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-card/50 border-primary/10">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="p-2 rounded bg-primary/10">
                    <Lock className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-[10px] font-mono uppercase text-muted-foreground">Autenticidade</p>
                    <p className="text-xs font-bold font-mono uppercase">{result.riskScore < 30 ? "Genuína" : result.riskScore < 70 ? "Suspeita" : "Sintética"}</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-card/50 border-primary/10">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="p-2 rounded bg-primary/10">
                    <Clock className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-[10px] font-mono uppercase text-muted-foreground">Tempo Análise</p>
                    <p className="text-xs font-bold font-mono uppercase">{(result.metadata as any)?.analysisTime || "1.2s"}</p>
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

