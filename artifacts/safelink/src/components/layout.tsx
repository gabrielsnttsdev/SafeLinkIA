import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarFooter } from "@/components/ui/sidebar";
import { useAuth } from "@/hooks/use-auth";
import { Link, useLocation } from "wouter";
import { Activity, AlertTriangle, FileText, Image as ImageIcon, Link as LinkIcon, Shield, LayoutDashboard, Settings, LogOut, ShieldAlert, FileAudio, User, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Badge } from "./ui/badge";
import { useState } from "react";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  if (!user) {
    return <div className="min-h-screen bg-background">{children}</div>;
  }

  const navItems = [
    { title: "Painel", url: "/dashboard", icon: LayoutDashboard },
    { title: "Análise de Texto", url: "/analyze/text", icon: FileText },
    { title: "Scanner de Links", url: "/analyze/link", icon: LinkIcon },
    { title: "Forense de Imagens", url: "/analyze/image", icon: ImageIcon },
    { title: "Detector de Deepfake", url: "/analyze/deepfake", icon: FileAudio },
    { title: "Histórico", url: "/history", icon: Activity },
    { title: "Pontuação de Segurança", url: "/security-score", icon: Shield },
    { title: "Configurações", url: "/settings", icon: Settings },
  ];

  if (user.role === "admin") {
    navItems.push({ title: "Painel Admin", url: "/admin", icon: ShieldAlert });
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <SidebarProvider open={!collapsed} onOpenChange={(open) => setCollapsed(!open)}>
      <div className="flex min-h-screen w-full bg-background selection:bg-primary/30 scanline relative">
        <div className="fixed inset-0 grid-pattern pointer-events-none opacity-50" />
        <Sidebar 
          collapsible="icon"
          className="border-r border-white/5 bg-black/40 backdrop-blur-2xl transition-all duration-300"
        >
          <SidebarHeader className="border-b border-border/50 p-4 relative overflow-hidden">
            <motion.div 
              animate={{ opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none"
            />
            <div className="flex items-center justify-between mb-2">
              <AnimatePresence mode="wait">
                {!collapsed && (
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="flex items-center gap-3 text-primary font-mono font-bold text-xl tracking-tighter"
                  >
                    <div className="relative">
                      <Shield className="h-6 w-6" />
                      <motion.div
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full border border-background shadow-[0_0_10px_rgba(var(--primary),0.5)]"
                      />
                    </div>
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-primary/80 to-primary/50">
                      SafeLink
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setCollapsed(!collapsed)}
                className="h-8 w-8 text-muted-foreground hover:text-primary transition-colors ml-auto"
              >
                {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
              </Button>
            </div>
            {!collapsed && (
              <div className="text-[10px] text-muted-foreground tracking-[0.2em] uppercase font-mono font-medium opacity-70">
                Controle de Missão
              </div>
            )}
          </SidebarHeader>
          <SidebarContent className="px-2">
            <SidebarGroup>
              {!collapsed && (
                <SidebarGroupLabel className="uppercase tracking-[0.3em] text-[10px] text-muted-foreground/60 font-bold mb-4 px-4">
                  Módulos de Defesa
                </SidebarGroupLabel>
              )}
              <SidebarGroupContent>
                <SidebarMenu>
                  <AnimatePresence>
                    {navItems.map((item, index) => (
                      <motion.div
                        key={item.title}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <SidebarMenuItem>
                          <SidebarMenuButton
                            asChild
                            isActive={location === item.url}
                            className={`
                              group relative py-6 transition-all duration-300 rounded-lg mb-1
                              ${location === item.url ? "bg-primary/10 text-primary shadow-[inset_0_0_20px_rgba(var(--primary),0.05)]" : "hover:bg-primary/5"}
                            `}
                            tooltip={collapsed ? item.title : undefined}
                          >
                            <Link href={item.url} className="flex items-center">
                              <item.icon className={`h-5 w-5 shrink-0 transition-transform duration-300 group-hover:scale-110 ${location === item.url ? "text-primary drop-shadow-[0_0_8px_rgba(var(--primary),0.5)]" : "text-muted-foreground"}`} />
                              {!collapsed && (
                                <span className="ml-4 font-mono text-sm font-medium tracking-tight truncate">{item.title}</span>
                              )}
                              {location === item.url && (
                                <motion.div
                                  layoutId="active-indicator"
                                  className="absolute left-0 w-1 h-6 bg-primary rounded-r-full shadow-[0_0_15px_rgba(var(--primary),0.8)]"
                                />
                              )}
                            </Link>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter className="border-t border-white/5 p-4 bg-black/20">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3 px-2">
                <div className="relative group shrink-0">
                  <Avatar className="h-10 w-10 border border-primary/20 transition-all duration-300 group-hover:border-primary/50 shadow-[0_0_15px_rgba(var(--primary),0.1)]">
                    {user.avatarBase64 ? (
                      <AvatarImage src={user.avatarBase64} alt={user.name} className="object-cover" />
                    ) : (
                      <AvatarFallback className="bg-primary/10 text-primary font-mono font-bold text-base">
                        {getInitials(user.name)}
                      </AvatarFallback>
                    )}
                  </Avatar>
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-chart-1 rounded-full border-2 border-background shadow-[0_0_8px_rgba(var(--chart-1),0.5)]" />
                </div>
                {!collapsed && (
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold font-mono truncate">{user.name}</span>
                      <Badge variant="outline" className={`text-[8px] uppercase tracking-tighter h-3.5 px-1 leading-none ${user.role === 'admin' ? 'border-destructive/50 text-destructive bg-destructive/5' : 'border-primary/50 text-primary bg-primary/5'}`}>
                        {user.role === 'admin' ? 'ADMIN' : 'OP'}
                      </Badge>
                    </div>
                    <span className="text-[10px] text-muted-foreground truncate font-mono opacity-60">{user.email}</span>
                  </div>
                )}
              </div>
              <Button 
                variant="outline" 
                size={collapsed ? "icon" : "default"}
                className={`w-full ${!collapsed && 'justify-start'} text-destructive hover:text-white hover:bg-destructive transition-all duration-300 border-destructive/20 font-mono text-xs tracking-widest group shadow-[0_0_10px_rgba(var(--destructive),0.05)]`} 
                onClick={() => logout()}
              >
                <LogOut className={`h-4 w-4 ${!collapsed && 'mr-3'} transition-transform group-hover:-translate-x-1`} />
                {!collapsed && "DESCONECTAR"}
              </Button>
            </div>
          </SidebarFooter>
        </Sidebar>
        <main className="flex-1 overflow-auto relative">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(var(--primary),0.03),transparent)] pointer-events-none" />
          <div className="relative z-10">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
