import { Badge } from "@/components/ui/badge";
import { AnalysisThreatLevel } from "@workspace/api-client-react";

export function ThreatBadge({ level, className }: { level: AnalysisThreatLevel | string, className?: string }) {
  const getBadgeVariant = (level: string) => {
    switch (level) {
      case "safe": return "outline";
      case "low": return "secondary";
      case "medium": return "default";
      case "high": return "destructive";
      case "critical": return "destructive";
      default: return "outline";
    }
  };

  const getColorClass = (level: string) => {
    switch (level) {
      case "safe": return "border-chart-1 text-chart-1 bg-chart-1/10";
      case "low": return "border-chart-2 text-chart-2 bg-chart-2/10";
      case "medium": return "border-chart-3 text-chart-3 bg-chart-3/10";
      case "high": return "border-chart-4 text-chart-4 bg-chart-4/10";
      case "critical": return "border-chart-5 text-chart-5 bg-chart-5/10";
      default: return "";
    }
  };

  return (
    <Badge variant={getBadgeVariant(level)} className={`${getColorClass(level)} uppercase tracking-widest text-[10px] ${className}`}>
      {level}
    </Badge>
  );
}
