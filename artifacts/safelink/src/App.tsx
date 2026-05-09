import { AppLayout } from "./components/layout";
import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { useEffect } from "react";
import NotFound from "@/pages/not-found";

import Landing from "@/pages/landing";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Dashboard from "@/pages/dashboard";
import TextAnalyzer from "@/pages/analyze-text";
import LinkAnalyzer from "@/pages/analyze-link";
import ImageForensics from "@/pages/analyze-image";
import DeepfakeDetector from "@/pages/analyze-deepfake";
import History from "@/pages/history";
import Settings from "@/pages/settings";
import AdminPanel from "@/pages/admin";
import SecurityScore from "@/pages/security-score";

const queryClient = new QueryClient();

function ProtectedRoute({ component: Component, adminOnly = false }: { component: any, adminOnly?: boolean }) {
  const { user, isLoading } = useAuth();
  
  if (isLoading) return <div className="flex h-screen w-full items-center justify-center font-mono text-primary animate-pulse">AUTHENTICATING...</div>;
  
  if (!user) return <Redirect to="/login" />;
  
  if (adminOnly && user.role !== "admin") return <Redirect to="/dashboard" />;

  return <Component />;
}

function PublicOnlyRoute({ component: Component }: { component: any }) {
  const { user, isLoading } = useAuth();
  
  if (isLoading) return <div className="flex h-screen w-full items-center justify-center font-mono text-primary animate-pulse">AUTHENTICATING...</div>;
  
  if (user) {
    return <Redirect to={user.role === "admin" ? "/admin" : "/dashboard"} />;
  }
  
  return <Component />;
}

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Landing} />
        <Route path="/login"><PublicOnlyRoute component={Login} /></Route>
        <Route path="/register"><PublicOnlyRoute component={Register} /></Route>
        
        <Route path="/dashboard"><ProtectedRoute component={Dashboard} /></Route>
        <Route path="/analyze/text"><ProtectedRoute component={TextAnalyzer} /></Route>
        <Route path="/analyze/link"><ProtectedRoute component={LinkAnalyzer} /></Route>
        <Route path="/analyze/image"><ProtectedRoute component={ImageForensics} /></Route>
        <Route path="/analyze/deepfake"><ProtectedRoute component={DeepfakeDetector} /></Route>
        <Route path="/history"><ProtectedRoute component={History} /></Route>
        <Route path="/settings"><ProtectedRoute component={Settings} /></Route>
        <Route path="/security-score"><ProtectedRoute component={SecurityScore} /></Route>
        
        <Route path="/admin"><ProtectedRoute component={AdminPanel} adminOnly={true} /></Route>
        
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;