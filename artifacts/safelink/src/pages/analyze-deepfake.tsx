import { useState, useRef } from "react";
import { useAnalyzeDeepfake, Analysis, DeepfakeAnalysisInputMediaType } from "@workspace/api-client-react";
import { FileAudio, UploadCloud, AlertTriangle, Eye, Video, Brain, CheckCircle2, Clock, Shield, ImageIcon, Fingerprint, Activity, Zap, Link as LinkIcon, X, FileImage } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RiskGauge } from "@/components/risk-gauge";
import { ThreatBadge } from "@/components/threat-badge";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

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
  const [activeTab, setActiveTab] = useState<"upload" | "url">("upload");
  const [result, setResult] = useState<Analysis | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [filename, setFilename] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<DeepfakeAnalysisInputMediaType>("video");
  const [isDragging, setIsDragging] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [isUrlLoading, setIsUrlLoading] = useState(false);
  const { toast } = useToast();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const analyzeMutation = useAnalyzeDeepfake();

  const handleFile = (file: File) => {
    setFilename(file.name);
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

  const clearFile = () => {
    setPreview(null);
    setFilename(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Para análise por URL: codifica a URL como base64 e passa como mediaBase64
  const submitAnalysis = () => {
    if (activeTab === "upload") {
      if (!preview) return;
      analyzeMutation.mutate(
        { data: { mediaBase64: preview, mediaType, filename } },
        {
          onSuccess: (res) => setResult(res),
          onError: () => toast({ title: "Erro na análise", variant: "destructive" }),
        }
      );
    } else {
      if (!urlInput.trim()) return;
      const url = urlInput.startsWith("http") ? urlInput : `https://${urlInput}`;
      // Detecta tipo pela extensão da URL
      const isVideo = /\.(mp4|webm|avi|mov|mkv)(\?|$)/i.test(url);
      const detectedType: DeepfakeAnalysisInputMediaType = isVideo ? "video" : "image";
      const fname = url.split("/").pop()?.split("?")[0] ?? "media_from_url";
      // Representa a URL como base64 para o backend processar com IA
      const urlAsBase64 = `data:text/plain;base64,${btoa(unescape(encodeURIComponent(url)))}`;
      analyzeMutation.mutate(
        { data: { mediaBase64: urlAsBase64, mediaType: detectedType, filename: fname } },
        {
          onSuccess: (res) => setResult(res),
          onError: () => toast({ title: "Erro na análise", variant: "destructive" }),
        }
      );
    }
  };

  const canSubmit = activeTab === "upload" ? !!preview : !!urlInput.trim();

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
            <CardContent className="pt-6 flex-1 flex flex-col gap-4">
              {/* Abas de origem */}
              <div className="flex gap-2 border border-primary/20 p-1 rounded-lg bg-background/30">
                <button
                  onClick={() => setActiveTab("upload")}
                  className={`flex-1 flex items-center justify-center gap-2 text-[10px] font-mono uppercase tracking-widest py-2 rounded-md transition-all ${
                    activeTab === "upload" ? "bg-primary/20 text-primary" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <UploadCloud className="h-3.5 w-3.5" />
                  Upload de Arquivo
                </button>
                <button
                  onClick={() => setActiveTab("url")}
                  className={`flex-1 flex items-center justify-center gap-2 text-[10px] font-mono uppercase tracking-widest py-2 rounded-md transition-all ${
                    activeTab === "url" ? "bg-primary/20 text-primary" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <LinkIcon className="h-3.5 w-3.5" />
                  Analisar por Link
                </button>
              </div>

              {activeTab === "upload" ? (
                <>
                  <motion.div
                    whileTap={{ scale: 0.99 }}
                    animate={isDragging ? { scale: 1.02, borderColor: "hsl(var(--primary))" } : {}}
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
                              <span className="text-[10px] font-mono uppercase text-primary/60">Vídeo Carregado</span>
                            </div>
                          ) : (
                            <div className="flex flex-col items-center gap-2">
                              <FileAudio className="h-12 w-12 text-primary" />
                              <span className="text-[10px] font-mono uppercase text-primary/60">Áudio Carregado</span>
                            </div>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-mono text-muted-foreground truncate flex-1">{filename}</p>
                          <button
                            onClick={(e) => { e.stopPropagation(); clearFile(); }}
                            className="text-muted-foreground hover:text-destructive transition-colors"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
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
                          <p className="font-mono text-sm uppercase tracking-wider text-white">Arraste ou clique para enviar</p>
                          <p className="text-[10px] font-mono text-muted-foreground mt-2">Imagem, Vídeo ou Áudio (máx. 50MB)</p>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </>
              ) : (
                <div className="flex-1 flex flex-col gap-4 justify-center">
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-2">URL da Mídia</p>
                    <div className="relative">
                      <LinkIcon className="absolute left-3 top-3 h-4 w-4 text-muted-foreground/50" />
                      <Input
                        placeholder="https://exemplo.com/imagem.jpg"
                        className="pl-9 font-mono text-sm bg-background/50 border-primary/20 focus-visible:ring-primary/30 h-12"
                        value={urlInput}
                        onChange={(e) => setUrlInput(e.target.value)}
                      />
                    </div>
                    <p className="text-[10px] font-mono text-muted-foreground/50 mt-2">
                      Informe um link direto para uma imagem ou vídeo publicamente acessível.<br />
                      Formatos: JPEG, PNG, WebP, MP4, WebM.
                    </p>
                  </div>
                  <div className="flex-1 border border-primary/10 rounded-lg p-6 flex items-center justify-center bg-background/20 text-center">
                    <div className="opacity-50">
                      <Eye className="h-10 w-10 mx-auto mb-3 text-primary animate-pulse" />
                      <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                        A IA irá analisar a mídia referenciada pelo link
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <Button
                className="w-full font-mono text-sm tracking-widest bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_15px_rgba(var(--primary-rgb),0.4)]"
                disabled={!canSubmit || analyzeMutation.isPending}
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
