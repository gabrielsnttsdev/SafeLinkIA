import { useState } from "react";
import { 
  useGetAdminStats, getGetAdminStatsQueryKey, 
  useListAdminUsers, getListAdminUsersQueryKey,
  useBlockUser
} from "@workspace/api-client-react";
import { ShieldAlert, Users, Activity, Shield, Lock, Unlock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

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
        toast({ title: "Status Updated", description: "User access rights modified." });
        queryClient.invalidateQueries({ queryKey: getListAdminUsersQueryKey({ page: userPage, limit: 10 }) });
      }
    });
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between border-b border-border/50 pb-4">
        <div>
          <h1 className="text-3xl font-bold font-mono uppercase tracking-tight flex items-center gap-2 text-destructive">
            <ShieldAlert className="h-8 w-8" />
            Global Command
          </h1>
          <p className="text-muted-foreground font-mono text-sm">God-mode access. Restricted clearance only.</p>
        </div>
        <div className="px-3 py-1 bg-destructive/10 text-destructive border border-destructive/20 rounded font-mono text-xs font-bold uppercase animate-pulse">
          Admin Active
        </div>
      </div>

      {statsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-24 w-full" />)}
        </div>
      ) : stats ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatCard title="Total Operators" value={stats.totalUsers} icon={Users} />
          <StatCard title="Active Scans" value={stats.totalAnalyses} icon={Activity} />
          <StatCard title="Scans (24h)" value={stats.analysesToday} icon={Activity} className="text-primary" />
          <StatCard title="Critical Threats" value={stats.threatsByLevel.critical || 0} icon={ShieldAlert} className="text-destructive" />
        </div>
      ) : null}

      <Card className="border-border bg-card/50">
        <CardHeader>
          <CardTitle className="font-mono text-sm uppercase tracking-widest flex items-center gap-2">
            <Users className="h-4 w-4" /> Operator Registry
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader className="bg-muted/20">
              <TableRow>
                <TableHead className="font-mono text-xs tracking-widest uppercase">ID</TableHead>
                <TableHead className="font-mono text-xs tracking-widest uppercase">Designation</TableHead>
                <TableHead className="font-mono text-xs tracking-widest uppercase">Clearance</TableHead>
                <TableHead className="font-mono text-xs tracking-widest uppercase">Status</TableHead>
                <TableHead className="font-mono text-xs tracking-widest uppercase text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {usersLoading ? (
                 <TableRow><TableCell colSpan={5} className="text-center py-8"><Skeleton className="h-4 w-32 mx-auto" /></TableCell></TableRow>
              ) : !usersData ? null : (
                usersData.users.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-mono text-xs text-muted-foreground">{u.id}</TableCell>
                    <TableCell>
                      <div className="font-medium text-sm">{u.name}</div>
                      <div className="text-xs text-muted-foreground">{u.email}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={u.role === "admin" ? "default" : "secondary"} className="font-mono text-[10px] uppercase">
                        {u.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {u.isActive ? 
                        <Badge variant="outline" className="border-chart-1 text-chart-1 font-mono text-[10px] uppercase">Active</Badge> : 
                        <Badge variant="outline" className="border-destructive text-destructive font-mono text-[10px] uppercase">Locked</Badge>
                      }
                    </TableCell>
                    <TableCell className="text-right">
                      {u.role !== "admin" && (
                        <Button 
                          variant={u.isActive ? "destructive" : "outline"} 
                          size="sm" 
                          className="font-mono text-[10px] uppercase h-7"
                          onClick={() => toggleUserStatus(u.id, u.isActive)}
                          disabled={blockMutation.isPending}
                        >
                          {u.isActive ? <><Lock className="w-3 h-3 mr-1" /> Block</> : <><Unlock className="w-3 h-3 mr-1" /> Unblock</>}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          
          {usersData && (
             <div className="flex justify-end gap-2 mt-4">
                <Button variant="outline" size="sm" onClick={() => setUserPage(p=>p-1)} disabled={userPage===1} className="font-mono text-xs">PREV</Button>
                <Button variant="outline" size="sm" onClick={() => setUserPage(p=>p+1)} disabled={userPage >= Math.ceil(usersData.total/10)} className="font-mono text-xs">NEXT</Button>
             </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, className = "" }: { title: string, value: number, icon: any, className?: string }) {
  return (
    <Card className="bg-card/50 border-border/50">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-xs font-mono tracking-widest uppercase text-muted-foreground">{title}</CardTitle>
        <Icon className={`h-4 w-4 ${className}`} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold font-mono">{value}</div>
      </CardContent>
    </Card>
  );
}
