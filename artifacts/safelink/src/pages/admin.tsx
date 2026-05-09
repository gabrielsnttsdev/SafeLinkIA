import { useState } from "react";
import { 
  useGetAdminStats, getGetAdminStatsQueryKey, 
  useListAdminUsers, getListAdminUsersQueryKey,
  useBlockUser
} from "@workspace/api-client-react";
import { ShieldAlert, Users, Activity, Shield, Lock, Unlock, ChevronLeft, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

export default function AdminPanel() {
  const [userPage, setUserPage] = useState(1);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const { data: stats, isLoading: statsLoading } = useGetAdminStats({
    query: { queryKey: getGetAdminStatsQueryKey() }
  });
  
  const adminUsersParams = { page: userPage, limit: 10 };
  const { data: usersData, isLoading: usersLoading } = useListAdminUsers(adminUsersParams, {
    query: { queryKey: getListAdminUsersQueryKey(adminUsersParams) }
  });

  const blockMutation = useBlockUser();

  const toggleUserStatus = (id: number, currentStatus: boolean) => {
    blockMutation.mutate({ id, data: { isActive: !currentStatus } }, {
      onSuccess: () => {
        toast({ title: "Status Atualizado", description: "Direitos de acesso do usuário modificados." });
        queryClient.invalidateQueries({ queryKey: getListAdminUsersQueryKey({ page: userPage, limit: 10 }) });
      }
    });
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-destructive/30 pb-6 shadow-[0_4px_20px_-10px_rgba(220,38,38,0.2)]"
      >
        <div>
          <h1 className="text-3xl font-bold font-mono uppercase tracking-tighter flex items-center gap-3 text-destructive drop-shadow-[0_0_8px_rgba(220,38,38,0.5)]">
            <ShieldAlert className="h-9 w-9" />
            Painel Administrativo
          </h1>
          <p className="text-muted-foreground font-mono text-sm mt-1">
            Acesso restrito — controle total da plataforma
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-destructive/10 text-destructive border border-destructive/30 rounded-full font-mono text-xs font-bold uppercase animate-pulse shadow-[0_0_15px_rgba(220,38,38,0.2)] w-fit">
          <div className="h-2 w-2 rounded-full bg-destructive shadow-[0_0_8px_rgba(220,38,38,1)]" />
          Admin Ativo
        </div>
      </motion.div>

      {statsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-28 w-full rounded-xl bg-muted/50" />)}
        </div>
      ) : stats ? (
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <StatCard title="Total de Usuários" value={stats.totalUsers} icon={Users} variants={itemVariants} />
          <StatCard title="Total de Análises" value={stats.totalAnalyses} icon={Activity} variants={itemVariants} />
          <StatCard title="Análises Hoje" value={stats.analysesToday} icon={Activity} className="text-primary" variants={itemVariants} />
          <StatCard title="Ameaças Críticas" value={stats.threatsByLevel.critical || 0} icon={ShieldAlert} className="text-destructive" variants={itemVariants} />
        </motion.div>
      ) : null}

      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.4 }}
      >
        <Card className="border-border/50 bg-card/30 backdrop-blur-sm overflow-hidden">
          <CardHeader className="bg-muted/10 border-b border-border/50">
            <CardTitle className="font-mono text-xs uppercase tracking-[0.2em] flex items-center gap-2 text-primary">
              <Users className="h-4 w-4" /> Registro de Operadores
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted/5">
                  <TableRow className="hover:bg-transparent border-border/50">
                    <TableHead className="font-mono text-[10px] tracking-widest uppercase py-4 px-6 text-muted-foreground">ID</TableHead>
                    <TableHead className="font-mono text-[10px] tracking-widest uppercase py-4 px-6 text-muted-foreground">Nome</TableHead>
                    <TableHead className="font-mono text-[10px] tracking-widest uppercase py-4 px-6 text-muted-foreground">Função</TableHead>
                    <TableHead className="font-mono text-[10px] tracking-widest uppercase py-4 px-6 text-muted-foreground">Status</TableHead>
                    <TableHead className="font-mono text-[10px] tracking-widest uppercase py-4 px-6 text-muted-foreground text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <AnimatePresence mode="popLayout">
                    {usersLoading ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-20 border-none">
                          <div className="flex flex-col items-center gap-3">
                            <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                            <span className="font-mono text-xs text-muted-foreground uppercase tracking-widest">Carregando Operadores...</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : !usersData ? null : (
                      usersData.users.map((u, index) => (
                        <motion.tr
                          key={u.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 10 }}
                          transition={{ delay: index * 0.05 }}
                          className="group hover:bg-muted/10 transition-colors border-border/50"
                        >
                          <TableCell className="font-mono text-xs text-muted-foreground px-6 py-4">{u.id}</TableCell>
                          <TableCell className="px-6 py-4">
                            <div className="flex flex-col">
                              <span className="font-semibold text-sm group-hover:text-primary transition-colors">{u.name}</span>
                              <span className="text-xs text-muted-foreground font-mono">{u.email}</span>
                            </div>
                          </TableCell>
                          <TableCell className="px-6 py-4">
                            <Badge variant={u.role === "admin" ? "default" : "secondary"} className="font-mono text-[9px] uppercase tracking-wider rounded-sm px-2">
                              {u.role === "admin" ? "Administrador" : "Usuário"}
                            </Badge>
                          </TableCell>
                          <TableCell className="px-6 py-4">
                            {u.isActive ? 
                              <Badge variant="outline" className="border-chart-1/30 text-chart-1 bg-chart-1/5 font-mono text-[9px] uppercase tracking-wider rounded-sm px-2">
                                Ativo
                              </Badge> : 
                              <Badge variant="outline" className="border-destructive/30 text-destructive bg-destructive/5 font-mono text-[9px] uppercase tracking-wider rounded-sm px-2">
                                Bloqueado
                              </Badge>
                            }
                          </TableCell>
                          <TableCell className="text-right px-6 py-4">
                            {u.role !== "admin" && (
                              <Button 
                                variant={u.isActive ? "destructive" : "outline"} 
                                size="sm" 
                                className={`font-mono text-[10px] uppercase h-8 px-4 transition-all ${u.isActive ? "hover:shadow-[0_0_15px_rgba(239,68,68,0.4)]" : "hover:border-primary hover:text-primary hover:bg-primary/5"}`}
                                onClick={() => toggleUserStatus(u.id, u.isActive)}
                                disabled={blockMutation.isPending}
                              >
                                {u.isActive ? (
                                  <><Lock className="w-3.5 h-3.5 mr-2" /> Bloquear</>
                                ) : (
                                  <><Unlock className="w-3.5 h-3.5 mr-2" /> Desbloquear</>
                                )}
                              </Button>
                            )}
                          </TableCell>
                        </motion.tr>
                      ))
                    )}
                  </AnimatePresence>
                </TableBody>
              </Table>
            </div>
            
            {usersData && (
               <div className="flex items-center justify-between px-6 py-4 border-t border-border/50 bg-muted/5">
                  <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
                    Mostrando {usersData.users.length} de {usersData.total} operadores
                  </p>
                  <div className="flex items-center gap-3">
                    <Button 
                      variant="outline" 
                      size="icon" 
                      onClick={() => setUserPage(p=>p-1)} 
                      disabled={userPage===1} 
                      className="h-8 w-8 rounded-full hover:border-primary hover:text-primary transition-all"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                      Página {userPage}
                    </span>
                    <Button 
                      variant="outline" 
                      size="icon" 
                      onClick={() => setUserPage(p=>p+1)} 
                      disabled={userPage >= Math.ceil(usersData.total/10)} 
                      className="h-8 w-8 rounded-full hover:border-primary hover:text-primary transition-all"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
               </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, className = "", variants }: { title: string, value: number, icon: any, className?: string, variants: any }) {
  return (
    <motion.div variants={variants}>
      <Card className="bg-card/20 border-border/50 hover:border-primary/30 transition-all group overflow-hidden relative">
        <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
          <Icon className="h-12 w-12" />
        </div>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-[10px] font-mono tracking-[0.2em] uppercase text-muted-foreground">{title}</CardTitle>
          <Icon className={`h-4 w-4 ${className} group-hover:scale-110 transition-transform`} />
        </CardHeader>
        <CardContent>
          <motion.div 
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-3xl font-bold font-mono tracking-tight"
          >
            {value.toLocaleString()}
          </motion.div>
          <div className="mt-1 h-1 w-full bg-muted/20 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: "70%" }}
              transition={{ delay: 0.5, duration: 1 }}
              className={`h-full bg-gradient-to-r from-transparent to-current ${className || "text-primary"}`}
            />
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
