import { useState, useRef } from "react";
import { useAnalyzeImage, Analysis } from "@workspace/api-client-react";
import { Image as ImageIcon, UploadCloud, AlertTriangle, Fingerprint, Search, Brain, CheckCircle2, Clock, Shield, Lock, FileDigit, Scan, Zap, Layers, Activity } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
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

  const metadata = result?.metadata as Record<string, any> | undefined;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
        >
          <Card className="glass border-primary/20 bg-black/20 shadow-lg h-full">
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
                  onChange={(e) => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }} 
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
              <Card className="glass bg-black/10 border-primary/20 border-dashed flex items-center justify-center h-full min-h-[400px]">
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
              {/* SECTION 1 — Relatório Forense */}
              <motion.div variants={item}>
                <Card className="glass bg-black/20 border-white/10 shadow-lg overflow-hidden">
                  <CardContent className="p-6 space-y-6">
                    <div className="flex flex-col items-center gap-4 py-2">
                      <RiskGauge score={result.riskScore} size="lg" />
                      <ThreatBadge level={result.threatLevel} className="px-6 py-1" />
                    </div>
                    
                    <div className="space-y-4">
                      {[
                        { label: "Prob. Manipulação", value: metadata?.manipulationProbability || 0, color: (metadata?.manipulationProbability || 0) > 60 ? "bg-destructive" : (metadata?.manipulationProbability || 0) > 30 ? "bg-yellow-500" : "bg-green-500" },
                        { label: "Score de Autenticidade", value: metadata?.authenticityScore || 0, color: (metadata?.authenticityScore || 0) < 40 ? "bg-destructive" : (metadata?.authenticityScore || 0) < 70 ? "bg-yellow-500" : "bg-green-500" },
                        { label: "Confiança IA", value: metadata?.aiConfidence || 0, color: "bg-primary" },
                      ].map((bar, i) => (
                        <div key={i} className="space-y-1.5">
                          <div className="flex justify-between text-[10px] font-mono uppercase tracking-wider font-bold">
                            <span>{bar.label}</span>
                            <span>{bar.value}%</span>
                          </div>
                          <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${bar.value}%` }}
                              transition={{ duration: 1 }}
                              className={`h-full ${bar.color}`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* SECTION 2 — Análise da IA */}
              <motion.div variants={item}>
                <Card className="glass bg-black/20 border-white/10 shadow-lg">
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      <Brain className="h-5 w-5 text-primary shrink-0 mt-1" />
                      <div className="border-l-2 border-primary/30 pl-4">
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
          className="space-y-8"
        >
          {/* SECTION 3 — Anomalias Forenses Detectadas */}
          {metadata?.detectedAnomalies && metadata.detectedAnomalies.length > 0 && (
            <motion.div variants={item}>
              <h2 className="text-lg font-bold font-mono uppercase tracking-widest mb-4 flex items-center gap-2 text-destructive">
                <AlertTriangle className="h-5 w-5" /> Anomalias Forenses Detectadas
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {metadata.detectedAnomalies.map((anomaly: string, i: number) => (
                  <Card key={i} className="glass bg-destructive/5 border-destructive/20 p-4 flex items-center gap-3">
                    <div className="p-2 rounded bg-destructive/20">
                      <Scan className="h-4 w-4 text-destructive" />
                    </div>
                    <span className="text-sm font-mono">{anomaly}</span>
                  </Card>
                ))}
              </div>
            </motion.div>
          )}

          {/* SECTION 4 — Detalhes da Análise */}
          <motion.div variants={item}>
            <h2 className="text-lg font-bold font-mono uppercase tracking-widest mb-4 flex items-center gap-2 text-primary">
              <Activity className="h-5 w-5" /> Detalhes da Análise
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { label: "Integridade de Metadados", value: metadata?.metadataIntegrity, icon: Layers },
                { label: "Artefatos de Compressão", value: metadata?.compressionArtifacts, icon: Zap },
                { label: "Risco de Esteganografia", value: metadata?.steganographyRisk, icon: Shield },
                { label: "Autenticidade do Doc.", value: metadata?.documentAuthenticity, icon: FileDigit },
                { label: "Software de Edição", value: metadata?.editingSoftwareDetected, icon: Lock },
                { label: "Padrão de Ruído", value: metadata?.noisePattern, icon: Activity },
              ].map((detail, i) => (
                <Card key={i} className="glass bg-black/20 border-white/10 p-4 flex items-center gap-4">
                  <div className="p-2 rounded bg-primary/10">
                    <detail.icon className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-[10px] font-mono uppercase text-muted-foreground">{detail.label}</p>
                    <p className="text-xs font-bold font-mono uppercase">{detail.value || "Normal"}</p>
                  </div>
                </Card>
              ))}
            </div>
          </motion.div>

          {/* SECTION 5 — Detalhes Forenses */}
          <motion.div variants={item}>
            <h2 className="text-lg font-bold font-mono uppercase tracking-widest mb-4 flex items-center gap-2 text-primary">
              <Search className="h-5 w-5" /> Detalhes Forenses
            </h2>
            <Card className="glass bg-black/20 border-white/10">
              <CardContent className="p-6">
                <pre className="text-xs font-mono whitespace-pre-wrap text-foreground/80 leading-relaxed">
                  {metadata?.forensicDetails || "Nenhum detalhe forense adicional disponível."}
                </pre>
              </CardContent>
            </Card>
          </motion.div>

          {/* SECTION 6 — Indicadores + Recomendações */}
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

          {/* SECTION 7 — Info do Arquivo */}
          <motion.div variants={item}>
            <h2 className="text-lg font-bold font-mono uppercase tracking-widest mb-4 flex items-center gap-2 text-primary">
              <Lock className="h-5 w-5" /> Informações do Arquivo
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { icon: ImageIcon, label: "Arquivo", value: metadata?.filename || filename || "Imagem" },
                { icon: Shield, label: "Tamanho", value: metadata?.sizeKB ? `${metadata.sizeKB} KB` : "1.2 MB" },
                { icon: Clock, label: "Tempo de Análise", value: metadata?.analysisTime || "842ms" },
              ].map((detail, i) => (
                <Card key={i} className="glass bg-black/20 border-white/10 p-4 flex items-center gap-4">
                  <div className="p-2 rounded bg-primary/10">
                    <detail.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-[10px] font-mono uppercase text-muted-foreground">{detail.label}</p>
                    <p className="text-xs font-bold font-mono uppercase truncate max-w-[150px]">{detail.value}</p>
                  </div>
                </Card>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
