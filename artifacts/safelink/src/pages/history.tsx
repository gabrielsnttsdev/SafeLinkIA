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
import { motion, AnimatePresence } from "framer-motion";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05
    }
  }
};

const rowVariants = {
  hidden: { opacity: 0, x: -10 },
  visible: { opacity: 1, x: 0 }
};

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

  const translateType = (type: string) => {
    const types: Record<string, string> = {
      'TEXT': 'TEXTO',
      'LINK': 'LINK',
      'IMAGE': 'IMAGEM',
      'DEEPFAKE': 'DEEPFAKE'
    };
    return types[type.toUpperCase()] || type.toUpperCase();
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-mono uppercase tracking-tight flex items-center gap-2">
            <Activity className="h-8 w-8 text-primary" />
            Histórico de Análises
          </h1>
          <p className="text-muted-foreground font-mono text-sm">Registro histórico de todas as varreduras de segurança.</p>
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={typeFilter} onValueChange={(v) => { setTypeFilter(v as any); setPage(1); }}>
            <SelectTrigger className="w-[180px] font-mono text-xs uppercase bg-background/50">
              <SelectValue placeholder="FILTRAR MÓDULO" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">TODOS</SelectItem>
              <SelectItem value="text">TEXTO</SelectItem>
              <SelectItem value="link">LINK</SelectItem>
              <SelectItem value="image">IMAGEM</SelectItem>
              <SelectItem value="deepfake">DEEPFAKE</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="border border-border/50 rounded-md bg-card/30 overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/20">
            <TableRow>
              <TableHead className="font-mono text-xs tracking-widest uppercase">Data/Hora</TableHead>
              <TableHead className="font-mono text-xs tracking-widest uppercase">Módulo</TableHead>
              <TableHead className="font-mono text-xs tracking-widest uppercase">Conteúdo</TableHead>
              <TableHead className="font-mono text-xs tracking-widest uppercase">Risco</TableHead>
              <TableHead className="font-mono text-xs tracking-widest uppercase">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <AnimatePresence mode="wait">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={`skeleton-${i}`}>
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
                    Nenhum registro encontrado correspondente aos critérios.
                  </TableCell>
                </TableRow>
              ) : (
                data.analyses.map((analysis, index) => (
                  <TableRow key={analysis.id} className="group hover:bg-muted/10 transition-colors">
                    <TableCell className="p-0" colSpan={5}>
                      <motion.div
                        variants={rowVariants}
                        initial="hidden"
                        animate="visible"
                        exit="hidden"
                        transition={{ delay: index * 0.05 }}
                        className="flex w-full items-center"
                      >
                        <div className="flex-1 flex items-center h-full">
                          <div className="w-[20%] px-4 font-mono text-xs text-muted-foreground whitespace-nowrap">
                            {format(new Date(analysis.createdAt), "dd/MM/yyyy HH:mm:ss")}
                          </div>
                          <div className="w-[15%] px-4 font-mono text-xs uppercase font-bold text-primary">
                            {translateType(analysis.type)}
                          </div>
                          <div className="flex-1 px-4 max-w-xs truncate text-sm">
                            {analysis.content}
                          </div>
                          <div className="w-[20%] px-4">
                            <RiskGauge score={analysis.riskScore} size="sm" />
                          </div>
                          <div className="w-[15%] px-4">
                            <ThreatBadge level={analysis.threatLevel} />
                          </div>
                        </div>
                      </motion.div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </AnimatePresence>
          </TableBody>
        </Table>
      </div>

      {data && data.total > 0 && (
        <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
          <span>Página {page} de {Math.ceil(data.total / 10)} ({data.total} registros)</span>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="font-mono"
            >
              Anterior
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setPage(p => p + 1)}
              disabled={page >= Math.ceil(data.total / 10)}
              className="font-mono"
            >
              Próxima
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
