import { useState, useRef } from "react";
import { useAnalyzeImage, Analysis } from "@workspace/api-client-react";
import { Image as ImageIcon, UploadCloud, AlertTriangle, Fingerprint, Search } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RiskGauge } from "@/components/risk-gauge";
import { ThreatBadge } from "@/components/threat-badge";

export default function ImageForensics() {
  const [result, setResult] = useState<Analysis | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [filename, setFilename] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const analyzeMutation = useAnalyzeImage();

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file.");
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

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-mono uppercase tracking-tight flex items-center gap-2">
          <Fingerprint className="h-8 w-8 text-primary" />
          Image Forensics
        </h1>
        <p className="text-muted-foreground font-mono text-sm">Analyze images for manipulation, steganography, and tampering.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-primary/20 bg-card/50">
          <CardContent className="pt-6">
            <div 
              className={`border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-colors ${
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
                accept="image/*" 
                onChange={(e) => e.target.files && handleFile(e.target.files[0])} 
              />
              
              {preview ? (
                <div className="space-y-4 w-full">
                  <div className="relative w-full aspect-video rounded overflow-hidden border border-border">
                    <img src={preview} alt="Upload preview" className="w-full h-full object-contain bg-black/50" />
                  </div>
                  <p className="text-xs font-mono text-muted-foreground truncate">{filename}</p>
                </div>
              ) : (
                <div className="space-y-4 py-8">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                    <UploadCloud className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <p className="font-mono text-sm">Click or drag image here</p>
                    <p className="text-xs text-muted-foreground mt-1">Supports JPG, PNG, WEBP</p>
                  </div>
                </div>
              )}
            </div>

            <Button 
              className="w-full mt-6 font-mono text-sm tracking-widest" 
              disabled={!preview || analyzeMutation.isPending}
              onClick={submitAnalysis}
            >
              {analyzeMutation.isPending ? "PERFORMING FORENSICS..." : "INITIATE ANALYSIS"}
            </Button>
          </CardContent>
        </Card>

        {result ? (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-6">
            <Card className="bg-card border-border shadow-lg">
              <CardHeader>
                <CardTitle className="text-sm font-mono uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                  <Search className="h-4 w-4" /> Forensics Report
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between border-b border-border/50 pb-4">
                  <span className="font-mono text-xs text-muted-foreground uppercase">Threat Level</span>
                  <ThreatBadge level={result.threatLevel} className="px-3" />
                </div>
                
                <RiskGauge score={result.riskScore} size="lg" />

                <p className="text-sm leading-relaxed pt-2">{result.aiExplanation}</p>
                
                {result.indicators.length > 0 && (
                  <div>
                    <h4 className="text-xs font-mono font-bold uppercase text-destructive mb-2 flex items-center gap-2">
                      <AlertTriangle className="h-3 w-3" /> Anomalies Detected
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
          <Card className="bg-card/20 border-border/20 border-dashed flex items-center justify-center">
            <div className="text-center p-8 opacity-50">
              <Search className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="font-mono text-sm text-muted-foreground uppercase tracking-widest">Awaiting subject data</p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
