import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";

import Dashboard from "@/pages/Dashboard";
import Tasks from "@/pages/Tasks";
import Pomodoro from "@/pages/Pomodoro";
import Analytics from "@/pages/Analytics";
import Settings from "@/pages/Settings";
import Calendar from "@/pages/Calendar";

import { LoadingProvider } from "@/components/providers/loading-provider";

import Sidebar from "@/components/layout/Sidebar";
import MobileHeader from "@/components/layout/MobileHeader";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/tasks" component={Tasks} />
      <Route path="/pomodoro" component={Pomodoro} />
      <Route path="/calendar" component={Calendar} />
      <Route path="/analytics" component={Analytics} />
      <Route path="/settings" component={Settings} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [location] = useLocation();

  return (
    <QueryClientProvider client={queryClient}>
      <LoadingProvider>
        <div className="flex h-screen overflow-hidden bg-[#F9FBFC]">
          <Sidebar currentPath={location} />
          <div className="flex flex-col flex-1 w-0 overflow-hidden">
            <MobileHeader currentPath={location} />
            <main className="relative flex-1 overflow-y-auto focus:outline-none">
              <Router />
            </main>
          </div>
        </div>
        <Toaster />
      </LoadingProvider>
    </QueryClientProvider>
  );
}

export default App;
