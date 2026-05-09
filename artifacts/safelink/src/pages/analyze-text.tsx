import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAnalyzeText, TextAnalysisInputSource, Analysis } from "@workspace/api-client-react";
import { FileText, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RiskGauge } from "@/components/risk-gauge";
import { ThreatBadge } from "@/components/threat-badge";

const schema = z.object({
  content: z.string().min(1, "Text content is required"),
  source: z.nativeEnum(TextAnalysisInputSource).optional(),
});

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

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-mono uppercase tracking-tight flex items-center gap-2">
          <FileText className="h-8 w-8 text-primary" />
          Text Analysis
        </h1>
        <p className="text-muted-foreground font-mono text-sm">Scan messages for phishing, scam, and social engineering patterns.</p>
      </div>

      <Card className="border-primary/20 bg-card/50">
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
                        <SelectTrigger className="w-full sm:w-[200px] font-mono text-xs uppercase bg-background/50">
                          <SelectValue placeholder="SELECT SOURCE (OPTIONAL)" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="sms">SMS</SelectItem>
                          <SelectItem value="email">Email</SelectItem>
                          <SelectItem value="whatsapp">WhatsApp</SelectItem>
                          <SelectItem value="telegram">Telegram</SelectItem>
                          <SelectItem value="social">Social Media</SelectItem>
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
                        placeholder="Paste suspicious text here..." 
                        className="min-h-[200px] font-mono resize-none bg-background/50 border-border/50 focus-visible:ring-primary/50" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" className="w-full font-mono text-sm tracking-widest" disabled={analyzeMutation.isPending}>
                {analyzeMutation.isPending ? "SCANNING..." : "INITIATE SCAN"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {result && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <h2 className="text-lg font-bold font-mono uppercase tracking-widest mb-4 mt-8 flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" /> Scan Results
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="md:col-span-1 bg-card border-border shadow-lg">
              <CardHeader>
                <CardTitle className="text-sm font-mono uppercase text-muted-foreground tracking-widest">Threat Level</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-center justify-center gap-4 py-6">
                <ThreatBadge level={result.threatLevel} className="text-lg px-4 py-1" />
                <div className="w-full mt-4">
                  <RiskGauge score={result.riskScore} size="lg" />
                </div>
              </CardContent>
            </Card>

            <Card className="md:col-span-2 bg-card border-border shadow-lg">
              <CardHeader>
                <CardTitle className="text-sm font-mono uppercase text-muted-foreground tracking-widest">AI Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed mb-6">{result.aiExplanation}</p>
                
                <div className="space-y-4">
                  {result.indicators.length > 0 && (
                    <div>
                      <h4 className="text-xs font-mono font-bold uppercase text-destructive mb-2 flex items-center gap-2">
                        <AlertTriangle className="h-3 w-3" /> Indicators of Compromise
                      </h4>
                      <ul className="list-disc list-inside text-sm space-y-1 text-muted-foreground pl-4">
                        {result.indicators.map((ind, i) => <li key={i}>{ind}</li>)}
                      </ul>
                    </div>
                  )}

                  {result.recommendations.length > 0 && (
                    <div>
                      <h4 className="text-xs font-mono font-bold uppercase text-chart-1 mb-2 flex items-center gap-2">
                        <CheckCircle2 className="h-3 w-3" /> Recommendations
                      </h4>
                      <ul className="list-disc list-inside text-sm space-y-1 text-muted-foreground pl-4">
                        {result.recommendations.map((rec, i) => <li key={i}>{rec}</li>)}
                      </ul>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

function Activity(props: any) { return <AlertTriangle {...props} />; }
