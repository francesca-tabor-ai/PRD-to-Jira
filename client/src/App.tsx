import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Header } from "@/components/layout/header";
import NotFound from "@/pages/not-found";
import UploadPage from "@/pages/upload";
import ReviewPage from "@/pages/review";
import TraceabilityPage from "@/pages/traceability";
import ExportPage from "@/pages/export";

function Router() {
  return (
    <Switch>
      <Route path="/" component={UploadPage} />
      <Route path="/review" component={ReviewPage} />
      <Route path="/traceability" component={TraceabilityPage} />
      <Route path="/export" component={ExportPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background">
          <Header />
          <main>
            <Router />
          </main>
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
