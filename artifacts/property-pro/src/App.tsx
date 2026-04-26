import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Home from "@/pages/home";
import Recommendations from "@/pages/recommendations";
import RecommendationDetail from "@/pages/recommendation-detail";
import SubmitProperty from "@/pages/submit";
import PropertyResult from "@/pages/property-result";

import AdminDashboard from "@/pages/admin/dashboard";
import AdminPropertiesList from "@/pages/admin/properties-list";
import AdminRecommendationsList from "@/pages/admin/recommendations-list";
import AdminRecommendationForm from "@/pages/admin/recommendation-form";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/recommendations" component={Recommendations} />
      <Route path="/recommendations/:id" component={RecommendationDetail} />
      <Route path="/submit" component={SubmitProperty} />
      <Route path="/properties/:id" component={PropertyResult} />
      
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/properties" component={AdminPropertiesList} />
      <Route path="/admin/recommendations" component={AdminRecommendationsList} />
      <Route path="/admin/recommendations/new" component={AdminRecommendationForm} />
      <Route path="/admin/recommendations/:id/edit" component={AdminRecommendationForm} />
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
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
