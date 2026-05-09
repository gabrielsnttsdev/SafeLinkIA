
export function RiskGauge({ score, size = "md" }: { score: number, size?: "sm" | "md" | "lg" }) {
  const getColor = (score: number) => {
    if (score < 20) return "bg-chart-1";
    if (score < 40) return "bg-chart-2";
    if (score < 60) return "bg-chart-3";
    if (score < 80) return "bg-chart-4";
    return "bg-chart-5";
  };

  const getTextColor = (score: number) => {
    if (score < 20) return "text-chart-1";
    if (score < 40) return "text-chart-2";
    if (score < 60) return "text-chart-3";
    if (score < 80) return "text-chart-4";
    return "text-chart-5";
  };

  const heights = {
    sm: "h-1",
    md: "h-2",
    lg: "h-4"
  };

  return (
    <div className="flex flex-col gap-1 w-full">
      <div className="flex justify-between items-center text-xs font-mono">
        <span className="text-muted-foreground">RISK</span>
        <span className={`font-bold ${getTextColor(score)}`}>{score}/100</span>
      </div>
      <div className={`relative w-full rounded-full bg-muted overflow-hidden ${heights[size]}`}>
        <div
          className={`h-full rounded-full transition-all ${getColor(score)}`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}
