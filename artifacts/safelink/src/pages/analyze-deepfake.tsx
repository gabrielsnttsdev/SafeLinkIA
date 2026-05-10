import { useState, useRef } from "react";
import { useAnalyzeDeepfake, Analysis, DeepfakeAnalysisInputMediaType } from "@workspace/api-client-react";
import { FileAudio, UploadCloud, AlertTriangle, Eye, Video, Brain, CheckCircle2, Clock, Shield, Lock, ImageIcon, Fingerprint, Activity, Zap, Cpu } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RiskGauge } from "@/components/risk-gauge";
import { ThreatBadge } from "@/components/threat-badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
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

  const metadata = (result?.metadata as Record<string, any>) || {};

  const getStatusColor = (value: string) => {
    const v = value?.toLowerCase() || "";
    if (v.includes("normal") || v.includes("genuíno") || v.includes("sincronizado") || v.includes("consistente")) return "bg-green-500/20 text-green-500 border-green-500/30";
    if (v.includes("suspeito") || v.includes("irregular") || v.includes("baixo")) return "bg-yellow-500/20 text-yellow-500 border-yellow-500/30";
    if (v.includes("inconsistente") || v.includes("sintético") || v.includes("anomalia") || v.includes("deepfake")) return "bg-destructive/20 text-destructive border-destructive/30";
    return "bg-muted text-muted-foreground border-border";
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <motion.div
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
      >
        <h1 className="text-3xl font-bold font-mono uppercase tracking-tight flex items-center gap-2 text-white">
          <Eye className="h-8 w-8 text-primary" />
          Detector de Deepfake
        </h1>
        <p className="text-muted-foreground font-mono text-sm uppercase">Análise espectral e temporal de mídia sintética para detecção de deepfakes.</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
        >
          <Card className="glass border-primary/20 flex flex-col h-full overflow-hidden">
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
                         <div className="flex flex-col items-center gap-2">
                           <Video className="h-12 w-12 text-primary" />
                           <span className="text-[10px] font-mono uppercase text-primary/60">Vídeo Detectado</span>
                         </div>
                      ) : (
                         <div className="flex flex-col items-center gap-2">
                           <FileAudio className="h-12 w-12 text-primary" />
                           <span className="text-[10px] font-mono uppercase text-primary/60">Áudio Detectado</span>
                         </div>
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
                      <p className="font-mono text-sm uppercase tracking-wider text-white">Carregar mídia para inspeção</p>
                      <p className="text-[10px] font-mono text-muted-foreground mt-2 uppercase tracking-tighter">Arraste arquivos ou clique para selecionar</p>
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
              <Card className="bg-card/20 border-primary/20 border-dashed flex items-center justify-center h-full min-h-[400px] glass">
                <div className="text-center p-8 opacity-50">
                  <Eye className="h-12 w-12 mx-auto mb-4 text-primary animate-pulse" />
                  <p className="font-mono text-sm text-muted-foreground uppercase tracking-widest">Aguardando Mídia para Análise</p>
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
              {/* SECTION 1 - Relatório de Mídia Sintética */}
              <motion.div variants={item}>
                <Card className="glass border-primary/20 overflow-hidden">
                  <CardHeader className="pb-2 border-b border-white/5">
                    <CardTitle className="text-xs font-mono uppercase text-primary tracking-widest flex items-center gap-2">
                      <Shield className="h-4 w-4" /> SECTION 1 — RELATÓRIO DE MÍDIA SINTÉTICA
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6 space-y-6">
                    <div className="flex flex-col items-center gap-4 py-2">
                      <RiskGauge score={result.riskScore} size="lg" />
                      <ThreatBadge level={result.threatLevel} className="px-6 py-1 text-sm" />
                    </div>
                    
                    <div className="space-y-6">
                      {/* Probabilidade Deepfake */}
                      <div className="space-y-2">
                        <div className="flex justify-between text-[10px] font-mono uppercase tracking-wider text-white">
                          <span>Prob. Deepfake</span>
                          <span className={metadata.deepfakeProbability > 60 ? "text-destructive" : ""}>{metadata.deepfakeProbability || result.riskScore}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${metadata.deepfakeProbability || result.riskScore}%` }}
                            transition={{ duration: 1 }}
                            className={`h-full ${
                              (metadata.deepfakeProbability || result.riskScore) > 60 ? "bg-destructive shadow-[0_0_10px_rgba(239,68,68,0.5)]" : 
                              (metadata.deepfakeProbability || result.riskScore) > 30 ? "bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.5)]" : 
                              "bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]"
                            }`}
                          />
                        </div>
                      </div>

                      {/* Score de Autenticidade */}
                      <div className="space-y-2">
                        <div className="flex justify-between text-[10px] font-mono uppercase tracking-wider text-white">
                          <span>Score de Autenticidade</span>
                          <span className={metadata.authenticityScore > 70 ? "text-green-500" : ""}>{metadata.authenticityScore || (100 - result.riskScore)}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${metadata.authenticityScore || (100 - result.riskScore)}%` }}
                            transition={{ duration: 1 }}
                            className={`h-full ${
                              (metadata.authenticityScore || (100 - result.riskScore)) > 70 ? "bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]" : 
                              (metadata.authenticityScore || (100 - result.riskScore)) > 40 ? "bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.5)]" : 
                              "bg-destructive shadow-[0_0_10px_rgba(239,68,68,0.5)]"
                            }`}
                          />
                        </div>
                      </div>

                      {/* Confiança da IA */}
                      <div className="space-y-2">
                        <div className="flex justify-between text-[10px] font-mono uppercase tracking-wider text-white">
                          <span>Confiança da IA</span>
                          <span className="text-primary">{metadata.aiConfidence || 95}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${metadata.aiConfidence || 95}%` }}
                            transition={{ duration: 1 }}
                            className="h-full bg-primary shadow-[0_0_10px_rgba(var(--primary-rgb),0.5)]"
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* SECTION 2 - Análise da IA */}
              <motion.div variants={item}>
                <Card className="glass border-primary/20 overflow-hidden">
                  <CardHeader className="pb-2 border-b border-white/5">
                    <CardTitle className="text-xs font-mono uppercase text-primary tracking-widest flex items-center gap-2">
                      <Brain className="h-4 w-4" /> SECTION 2 — ANÁLISE DA IA
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6 space-y-4">
                    <div className="flex gap-4">
                      <div className="border-l-2 border-primary/30 pl-4 py-1">
                        <p className="text-sm font-mono leading-relaxed italic text-white/90">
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
                    
                    <div className="flex items-center gap-2 pt-2">
                      <span className="text-[10px] font-mono uppercase text-muted-foreground">Modelo Generativo:</span>
                      <Badge variant="outline" className="font-mono text-[10px] border-primary/30 text-primary bg-primary/5 uppercase">
                        {metadata.generativeModel || "N/A"}
                      </Badge>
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
          className="space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* SECTION 3 - Análise Biométrica */}
            <motion.div variants={item}>
              <Card className="glass border-primary/20 h-full">
                <CardHeader className="pb-2 border-b border-white/5">
                  <CardTitle className="text-xs font-mono uppercase text-primary tracking-widest flex items-center gap-2">
                    <Activity className="h-4 w-4" /> SECTION 3 — ANÁLISE BIOMÉTRICA
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { label: "Consistência Facial", value: metadata.facialConsistency },
                      { label: "Coerência Temporal", value: metadata.temporalCoherence },
                      { label: "Sincronização A/V", value: metadata.audioVisualSync },
                      { label: "Padrão de Piscadas", value: metadata.blinkPatterns },
                      { label: "Textura da Pele", value: metadata.skinTextureAnalysis },
                      { label: "Consistência do Fundo", value: metadata.backgroundConsistency },
                    ].map((feat, i) => (
                      <div key={i} className="space-y-1.5">
                        <p className="text-[10px] font-mono uppercase text-muted-foreground">{feat.label}</p>
                        <Badge 
                          variant="outline" 
                          className={`w-full justify-center font-mono text-[10px] uppercase py-1 ${getStatusColor(feat.value)}`}
                        >
                          {feat.value || "Normal"}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <div className="space-y-6">
              {/* SECTION 4 - Artefatos Sintéticos Detectados */}
              {metadata.syntheticArtifacts?.length > 0 && (
                <motion.div variants={item}>
                  <Card className="glass border-purple-500/20 bg-purple-500/5">
                    <CardHeader className="pb-2 border-b border-purple-500/10">
                      <CardTitle className="text-xs font-mono uppercase text-purple-400 tracking-widest flex items-center gap-2">
                        <Zap className="h-4 w-4" /> SECTION 4 — ARTEFATOS SINTÉTICOS
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4">
                      <div className="flex flex-wrap gap-2">
                        {metadata.syntheticArtifacts.map((artifact: string, i: number) => (
                          <Badge 
                            key={i} 
                            variant="outline" 
                            className="bg-purple-500/10 text-purple-300 border-purple-500/30 font-mono text-[10px] uppercase"
                          >
                            {artifact}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* SECTION 5 - Impressão Digital de Compressão */}
              <motion.div variants={item}>
                <Card className="glass border-primary/20">
                  <CardHeader className="pb-2 border-b border-white/5">
                    <CardTitle className="text-xs font-mono uppercase text-primary tracking-widest flex items-center gap-2">
                      <Fingerprint className="h-4 w-4" /> SECTION 5 — IMPRESSÃO DIGITAL DE COMPRESSÃO
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      <div className="p-3 rounded-lg bg-black/40 border border-white/5 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-mono uppercase text-muted-foreground">Fingerprint de Compressão:</span>
                          <span className="text-[10px] font-mono text-primary truncate ml-4 max-w-[200px]">{metadata.compressionFingerprint || "SHA-256: 8f3c...2a1b"}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-mono uppercase text-muted-foreground">Método de Detecção:</span>
                          <span className="text-[10px] font-mono text-white uppercase">{metadata.detectionMethod || "Análise de Redes Neurais"}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-mono uppercase text-muted-foreground">Modelo Detectado:</span>
                          <span className="text-[10px] font-mono text-white uppercase">{metadata.generativeModel || "Desconhecido"}</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>

          {/* SECTION 6 - Indicadores de Risco + Recomendações */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <motion.div variants={item} className="space-y-4">
              <h2 className="text-xs font-mono uppercase tracking-[0.2em] flex items-center gap-2 text-destructive pl-1">
                <AlertTriangle className="h-4 w-4" /> SECTION 6 — INDICADORES DE RISCO
              </h2>
              <div className="space-y-3">
                {result.indicators.length > 0 ? (
                  result.indicators.map((indicator, i) => (
                    <div 
                      key={i}
                      className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 flex items-start gap-3 glass"
                    >
                      <AlertTriangle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
                      <span className="text-xs font-mono uppercase tracking-tight leading-relaxed text-white">{indicator}</span>
                    </div>
                  ))
                ) : (
                  <div className="p-4 rounded-lg bg-white/5 border border-white/10 flex items-start gap-3 glass">
                    <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                    <span className="text-xs font-mono uppercase text-muted-foreground italic">Nenhum indicador de risco detectado.</span>
                  </div>
                )}
              </div>
            </motion.div>

            <motion.div variants={item} className="space-y-4">
              <h2 className="text-xs font-mono uppercase tracking-[0.2em] flex items-center gap-2 text-green-500 pl-1">
                <Shield className="h-4 w-4" /> SECTION 6 — RECOMENDAÇÕES DE SEGURANÇA
              </h2>
              <div className="space-y-3">
                {result.recommendations.length > 0 ? (
                  result.recommendations.map((recommendation, i) => (
                    <div 
                      key={i}
                      className="p-4 rounded-lg bg-green-500/10 border border-green-500/20 flex items-start gap-3 glass"
                    >
                      <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                      <span className="text-xs font-mono uppercase tracking-tight leading-relaxed text-white">{recommendation}</span>
                    </div>
                  ))
                ) : (
                  <div className="p-4 rounded-lg bg-white/5 border border-white/10 flex items-start gap-3 glass">
                    <Shield className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                    <span className="text-xs font-mono uppercase text-muted-foreground italic">Nenhuma recomendação adicional gerada.</span>
                  </div>
                )}
              </div>
            </motion.div>
          </div>

          {/* SECTION 7 — Info da Mídia */}
          <motion.div variants={item}>
            <Card className="glass border-primary/20">
              <CardContent className="p-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
                  <div className="space-y-1">
                    <p className="text-[10px] font-mono uppercase text-muted-foreground">Tipo de Mídia</p>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="font-mono text-[10px] uppercase bg-primary/5 text-primary border-primary/20">
                        {mediaType === "image" ? "Imagem" : mediaType === "video" ? "Vídeo" : "Áudio"}
                      </Badge>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-mono uppercase text-muted-foreground">Arquivo</p>
                    <p className="text-xs font-bold font-mono text-white truncate max-w-[150px]">{filename || "N/A"}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-mono uppercase text-muted-foreground">Tamanho</p>
                    <p className="text-xs font-bold font-mono text-white uppercase">{metadata.sizeKB ? `${metadata.sizeKB} KB` : "N/A"}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-mono uppercase text-muted-foreground">Tempo Análise</p>
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3 w-3 text-primary" />
                      <p className="text-xs font-bold font-mono text-white uppercase">{metadata.analysisTime || "1.8s"}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
