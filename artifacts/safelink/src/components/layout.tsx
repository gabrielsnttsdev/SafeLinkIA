import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarFooter } from "@/components/ui/sidebar";
import { useAuth } from "@/hooks/use-auth";
import { Link, useLocation } from "wouter";
import { Activity, AlertTriangle, FileText, Image as ImageIcon, Link as LinkIcon, Shield, LayoutDashboard, Settings, LogOut, ShieldAlert, FileAudio } from "lucide-react";
import { Button } from "./ui/button";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  if (!user) {
    return <div className="min-h-screen bg-background">{children}</div>;
  }

  const navItems = [
    { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
    { title: "Text Analysis", url: "/analyze/text", icon: FileText },
    { title: "Link Scanner", url: "/analyze/link", icon: LinkIcon },
    { title: "Image Forensics", url: "/analyze/image", icon: ImageIcon },
    { title: "Deepfake Detection", url: "/analyze/deepfake", icon: FileAudio },
    { title: "Analysis History", url: "/history", icon: Activity },
    { title: "Security Score", url: "/security-score", icon: Shield },
    { title: "Settings", url: "/settings", icon: Settings },
  ];

  if (user.role === "admin") {
    navItems.push({ title: "Admin Panel", url: "/admin", icon: ShieldAlert });
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <Sidebar className="border-r border-border bg-sidebar">
          <SidebarHeader className="border-b border-border p-4">
            <div className="flex items-center gap-2 text-primary font-mono font-bold text-xl tracking-tight">
              <Shield className="h-6 w-6" />
              <span>SafeLink IA</span>
            </div>
            <div className="text-xs text-muted-foreground mt-1 tracking-wider uppercase">Mission Control</div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel className="uppercase tracking-widest text-[10px] text-muted-foreground">Modules</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {navItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton asChild isActive={location === item.url}>
                        <Link href={item.url} className="flex items-center gap-3">
                          <item.icon className="h-4 w-4" />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter className="border-t border-border p-4">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col">
                <span className="text-sm font-medium">{user.name}</span>
                <span className="text-xs text-muted-foreground truncate">{user.email}</span>
              </div>
              <Button variant="outline" className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/20" onClick={() => logout()}>
                <LogOut className="h-4 w-4 mr-2" />
                Disconnect
              </Button>
            </div>
          </SidebarFooter>
        </Sidebar>
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
