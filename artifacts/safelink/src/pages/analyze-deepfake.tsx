import { useState, useRef } from "react";
import { useAnalyzeDeepfake, Analysis, DeepfakeAnalysisInputMediaType } from "@workspace/api-client-react";
import { FileAudio, UploadCloud, AlertTriangle, Eye, Video } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RiskGauge } from "@/components/risk-gauge";
import { ThreatBadge } from "@/components/threat-badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-mono uppercase tracking-tight flex items-center gap-2">
          <Eye className="h-8 w-8 text-primary" />
          Deepfake Detection
        </h1>
        <p className="text-muted-foreground font-mono text-sm">Spectral and temporal analysis for synthetic media detection.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-primary/20 bg-card/50 flex flex-col">
          <CardContent className="pt-6 flex-1 flex flex-col">
            <div className="mb-4">
              <Select value={mediaType} onValueChange={(val) => setMediaType(val as any)}>
                <SelectTrigger className="font-mono text-xs uppercase bg-background/50">
                  <SelectValue placeholder="Select media type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="image">Image Frame</SelectItem>
                  <SelectItem value="video">Video Sequence</SelectItem>
                  <SelectItem value="audio">Audio Track</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div 
              className={`flex-1 border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-colors ${
                isDragging ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"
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
                  <div className="relative w-full aspect-video rounded overflow-hidden border border-border bg-black/50 flex items-center justify-center">
                    {mediaType === "image" ? (
                       <img src={preview} alt="Preview" className="w-full h-full object-contain" />
                    ) : mediaType === "video" ? (
                       <Video className="h-12 w-12 text-muted-foreground" />
                    ) : (
                       <FileAudio className="h-12 w-12 text-muted-foreground" />
                    )}
                  </div>
                  <p className="text-xs font-mono text-muted-foreground truncate">{filename}</p>
                </div>
              ) : (
                <div className="space-y-4 py-8">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                    <UploadCloud className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <p className="font-mono text-sm">Load media for inspection</p>
                  </div>
                </div>
              )}
            </div>

            <Button 
              className="w-full mt-6 font-mono text-sm tracking-widest" 
              disabled={!preview || analyzeMutation.isPending}
              onClick={submitAnalysis}
            >
              {analyzeMutation.isPending ? "PROCESSING NEURAL NET..." : "START DETECTION"}
            </Button>
          </CardContent>
        </Card>

        {result ? (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500 h-full">
            <Card className="bg-card border-border shadow-lg h-full">
              <CardHeader>
                <CardTitle className="text-sm font-mono uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                  <Eye className="h-4 w-4" /> Synthetics Report
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between border-b border-border/50 pb-4">
                  <span className="font-mono text-xs text-muted-foreground uppercase">Synthetic Probability</span>
                  <ThreatBadge level={result.threatLevel} className="px-3" />
                </div>
                
                <RiskGauge score={result.riskScore} size="lg" />

                <p className="text-sm leading-relaxed pt-2">{result.aiExplanation}</p>
                
                {result.indicators.length > 0 && (
                  <div>
                    <h4 className="text-xs font-mono font-bold uppercase text-chart-4 mb-2 flex items-center gap-2">
                      <AlertTriangle className="h-3 w-3" /> Synthetic Artifacts
                    </h4>
                    <ul className="list-disc list-inside text-sm space-y-1 text-muted-foreground pl-4">
                      {result.indicators.map((ind, i) => <li key={i}>{ind}</li>)}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        ) : (
          <Card className="bg-card/20 border-border/20 border-dashed flex items-center justify-center h-full min-h-[400px]">
            <div className="text-center p-8 opacity-50">
              <Eye className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="font-mono text-sm text-muted-foreground uppercase tracking-widest">System Ready</p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
