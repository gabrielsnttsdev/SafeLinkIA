import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarFooter } from "@/components/ui/sidebar";
import { useAuth } from "@/hooks/use-auth";
import { Link, useLocation } from "wouter";
import { Activity, AlertTriangle, FileText, Image as ImageIcon, Link as LinkIcon, Shield, LayoutDashboard, Settings, LogOut, ShieldAlert, FileAudio, User } from "lucide-react";
import { Button } from "./ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Badge } from "./ui/badge";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();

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
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background selection:bg-primary/30">
        <Sidebar className="border-r border-border/50 bg-sidebar/50 backdrop-blur-xl">
          <SidebarHeader className="border-b border-border/50 p-6">
            <div className="flex items-center gap-3 text-primary font-mono font-bold text-2xl tracking-tighter">
              <div className="relative">
                <Shield className="h-8 w-8" />
                <motion.div
                  animate={{ opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute -top-1 -right-1 w-3 h-3 bg-primary rounded-full border-2 border-background shadow-[0_0_10px_rgba(var(--primary),0.5)]"
                />
              </div>
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-primary/80 to-primary/50">
                SafeLink IA
              </span>
            </div>
            <div className="text-[10px] text-muted-foreground mt-2 tracking-[0.2em] uppercase font-mono font-medium opacity-70">
              Controle de Missão
            </div>
          </SidebarHeader>
          <SidebarContent className="px-2">
            <SidebarGroup>
              <SidebarGroupLabel className="uppercase tracking-[0.3em] text-[10px] text-muted-foreground/60 font-bold mb-4 px-4">
                Módulos de Defesa
              </SidebarGroupLabel>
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
                          >
                            <Link href={item.url} className="flex items-center gap-4">
                              <item.icon className={`h-5 w-5 transition-transform duration-300 group-hover:scale-110 ${location === item.url ? "text-primary drop-shadow-[0_0_8px_rgba(var(--primary),0.5)]" : "text-muted-foreground"}`} />
                              <span className="font-mono text-sm font-medium tracking-tight">{item.title}</span>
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
          <SidebarFooter className="border-t border-border/50 p-6 bg-background/20">
            <div className="flex flex-col gap-6">
              <div className="flex items-center gap-4 px-2">
                <div className="relative group">
                  <Avatar className="h-12 w-12 border-2 border-primary/20 transition-all duration-300 group-hover:border-primary/50 shadow-[0_0_15px_rgba(var(--primary),0.1)]">
                    {user.avatarBase64 ? (
                      <AvatarImage src={user.avatarBase64} alt={user.name} className="object-cover" />
                    ) : (
                      <AvatarFallback className="bg-primary/10 text-primary font-mono font-bold text-lg">
                        {getInitials(user.name)}
                      </AvatarFallback>
                    )}
                  </Avatar>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-chart-1 rounded-full border-2 border-background shadow-[0_0_8px_rgba(var(--chart-1),0.5)]" />
                </div>
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold font-mono truncate">{user.name}</span>
                    <Badge variant="outline" className={`text-[9px] uppercase tracking-tighter h-4 px-1 leading-none ${user.role === 'admin' ? 'border-destructive/50 text-destructive bg-destructive/5' : 'border-primary/50 text-primary bg-primary/5'}`}>
                      {user.role === 'admin' ? 'ADMIN' : 'OP'}
                    </Badge>
                  </div>
                  <span className="text-xs text-muted-foreground truncate font-mono opacity-60">{user.email}</span>
                </div>
              </div>
              <Button 
                variant="outline" 
                className="w-full justify-start text-destructive hover:text-white hover:bg-destructive transition-all duration-300 border-destructive/20 font-mono text-xs tracking-widest group shadow-[0_0_10px_rgba(var(--destructive),0.05)]" 
                onClick={() => logout()}
              >
                <LogOut className="h-4 w-4 mr-3 transition-transform group-hover:-translate-x-1" />
                DESCONECTAR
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
