import { useGetUserSecurityScore, getGetUserSecurityScoreQueryKey } from "@workspace/api-client-react";
import { Shield, Brain, Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function SecurityScore() {
  const { data, isLoading } = useGetUserSecurityScore({
    query: { queryKey: getGetUserSecurityScoreQueryKey() }
  });

  if (isLoading) {
    return (
      <div className="p-6 max-w-5xl mx-auto space-y-6">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!data) return null;

  const getGradeColor = (grade: string) => {
    if (grade.startsWith("A")) return "text-chart-1";
    if (grade.startsWith("B")) return "text-chart-2";
    if (grade.startsWith("C")) return "text-chart-3";
    if (grade.startsWith("D")) return "text-chart-4";
    return "text-chart-5";
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-mono uppercase tracking-tight flex items-center gap-2">
          <Shield className="h-8 w-8 text-primary" />
          Security Posture
        </h1>
        <p className="text-muted-foreground font-mono text-sm">Overall risk assessment based on your analysis history.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-1 bg-card/50 border-border/50 text-center flex flex-col justify-center py-8">
          <CardHeader>
            <CardTitle className="font-mono text-sm uppercase tracking-widest text-muted-foreground">Overall Grade</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-8xl font-black font-mono ${getGradeColor(data.grade)} drop-shadow-[0_0_15px_rgba(var(--primary),0.3)]`}>
              {data.grade}
            </div>
            <div className="mt-4 text-2xl font-mono font-bold text-muted-foreground">
              {data.score}/100
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2 bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="font-mono text-sm uppercase tracking-widest flex items-center gap-2">
              <Brain className="h-4 w-4" /> AI Insights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-4">
              {data.insights.map((insight, i) => (
                <li key={i} className="flex gap-3 text-sm leading-relaxed bg-background/50 p-3 rounded border border-border/50">
                  <Activity className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span>{insight}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <h2 className="text-lg font-bold font-mono uppercase tracking-widest mt-8 mb-4 border-b border-border/50 pb-2">Module Risk Breakdown</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {data.riskByType.map((item) => (
          <Card key={item.type} className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="font-mono text-xs uppercase tracking-widest text-muted-foreground flex justify-between">
                {item.type}
                <span className="text-[10px] text-muted-foreground/50">{item.count} scans</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end gap-2">
                <span className="text-2xl font-mono font-bold">{Math.round(item.avgRisk)}</span>
                <span className="text-xs text-muted-foreground mb-1 font-mono">/100 AVG RISK</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
