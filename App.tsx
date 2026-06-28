import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect, useState } from "react";

// Layout
import { Layout } from "@/components/layout";

// Pages
import NotFound from "@/pages/not-found";
import { Login } from "@/pages/login";
import { Register } from "@/pages/register";
import { Dashboard } from "@/pages/dashboard";
import { Forecast } from "@/pages/forecast";
import { Notifications } from "@/pages/notifications";
import { Settings } from "@/pages/settings";
import { Admin } from "@/pages/admin";

const queryClient = new QueryClient();

function ProtectedRoute({ component: Component, adminOnly = false }: { component: any, adminOnly?: boolean }) {
  const [location, setLocation] = useLocation();
  const token = typeof localStorage !== 'undefined' ? localStorage.getItem("wg_token") : null;
  const userStr = typeof localStorage !== 'undefined' ? localStorage.getItem("wg_user") : null;
  const user = userStr ? JSON.parse(userStr) : null;

  useEffect(() => {
    if (!token) {
      setLocation("/login");
    } else if (adminOnly && user && !user.isAdmin) {
      setLocation("/");
    }
  }, [token, location, setLocation, adminOnly, user]);

  if (!token || (adminOnly && (!user || !user.isAdmin))) return null;

  return (
    <Layout>
      <Component />
    </Layout>
  );
}

function AuthRoute({ component: Component }: { component: any }) {
  const [location, setLocation] = useLocation();
  const token = typeof localStorage !== 'undefined' ? localStorage.getItem("wg_token") : null;

  useEffect(() => {
    if (token) {
      setLocation("/");
    }
  }, [token, location, setLocation]);

  if (token) return null;

  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/login">
        <AuthRoute component={Login} />
      </Route>
      <Route path="/register">
        <AuthRoute component={Register} />
      </Route>
      
      <Route path="/">
        <ProtectedRoute component={Dashboard} />
      </Route>
      <Route path="/forecast">
        <ProtectedRoute component={Forecast} />
      </Route>
      <Route path="/notifications">
        <ProtectedRoute component={Notifications} />
      </Route>
      <Route path="/settings">
        <ProtectedRoute component={Settings} />
      </Route>
      <Route path="/admin">
        <ProtectedRoute component={Admin} adminOnly={true} />
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  useEffect(() => {
    // Inject Outfit font
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
    return () => {
      document.head.removeChild(link);
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
