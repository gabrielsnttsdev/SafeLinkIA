import { useState } from "react";
import { useListAnalyses, getListAnalysesQueryKey, ListAnalysesType } from "@workspace/api-client-react";
import { format } from "date-fns";
import { Activity, Search, Filter } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ThreatBadge } from "@/components/threat-badge";
import { RiskGauge } from "@/components/risk-gauge";
import { Skeleton } from "@/components/ui/skeleton";

export default function History() {
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const params = {
    page,
    limit: 10,
    ...(typeFilter !== "all" ? { type: typeFilter as ListAnalysesType } : {}),
  };

  const { data, isLoading } = useListAnalyses(params, {
    query: {
      queryKey: getListAnalysesQueryKey(params),
    },
  });

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-mono uppercase tracking-tight flex items-center gap-2">
            <Activity className="h-8 w-8 text-primary" />
            Analysis Logs
          </h1>
          <p className="text-muted-foreground font-mono text-sm">Historical record of all security scans.</p>
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={typeFilter} onValueChange={(v) => { setTypeFilter(v as any); setPage(1); }}>
            <SelectTrigger className="w-[180px] font-mono text-xs uppercase bg-background/50">
              <SelectValue placeholder="FILTER MODULE" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">ALL MODULES</SelectItem>
              <SelectItem value="text">TEXT</SelectItem>
              <SelectItem value="link">LINK</SelectItem>
              <SelectItem value="image">IMAGE</SelectItem>
              <SelectItem value="deepfake">DEEPFAKE</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="border border-border/50 rounded-md bg-card/30 overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/20">
            <TableRow>
              <TableHead className="font-mono text-xs tracking-widest uppercase">Timestamp</TableHead>
              <TableHead className="font-mono text-xs tracking-widest uppercase">Module</TableHead>
              <TableHead className="font-mono text-xs tracking-widest uppercase">Target / Content</TableHead>
              <TableHead className="font-mono text-xs tracking-widest uppercase">Risk</TableHead>
              <TableHead className="font-mono text-xs tracking-widest uppercase">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                </TableRow>
              ))
            ) : !data || data.analyses.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-muted-foreground font-mono">
                  No records found matching criteria.
                </TableCell>
              </TableRow>
            ) : (
              data.analyses.map((analysis) => (
                <TableRow key={analysis.id} className="hover:bg-muted/10 transition-colors">
                  <TableCell className="font-mono text-xs text-muted-foreground whitespace-nowrap">
                    {format(new Date(analysis.createdAt), "yyyy-MM-dd HH:mm:ss")}
                  </TableCell>
                  <TableCell className="font-mono text-xs uppercase font-bold text-primary">
                    {analysis.type}
                  </TableCell>
                  <TableCell className="max-w-xs truncate text-sm">
                    {analysis.content}
                  </TableCell>
                  <TableCell className="w-32">
                    <RiskGauge score={analysis.riskScore} size="sm" />
                  </TableCell>
                  <TableCell>
                    <ThreatBadge level={analysis.threatLevel} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {data && data.total > 0 && (
        <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
          <span>Showing page {page} of {Math.ceil(data.total / 10)} ({data.total} total records)</span>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="font-mono"
            >
              PREV
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setPage(p => p + 1)}
              disabled={page >= Math.ceil(data.total / 10)}
              className="font-mono"
            >
              NEXT
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
