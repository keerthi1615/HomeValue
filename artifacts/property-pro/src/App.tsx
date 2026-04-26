import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import { RequireAuth, RequireAdmin } from "@/components/protected-route";
import NotFound from "@/pages/not-found";

import Home from "@/pages/home";
import Recommendations from "@/pages/recommendations";
import RecommendationDetail from "@/pages/recommendation-detail";
import SubmitProperty from "@/pages/submit";
import PropertyResult from "@/pages/property-result";
import Login from "@/pages/login";
import Signup from "@/pages/signup";
import Dashboard from "@/pages/dashboard";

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
      
      <Route path="/login" component={Login} />
      <Route path="/signup" component={Signup} />
      
      <Route path="/submit">
        <RequireAuth><SubmitProperty /></RequireAuth>
      </Route>
      <Route path="/properties/:id">
        <RequireAuth><PropertyResult /></RequireAuth>
      </Route>
      <Route path="/dashboard">
        <RequireAuth><Dashboard /></RequireAuth>
      </Route>
      
      <Route path="/admin">
        <RequireAdmin><AdminDashboard /></RequireAdmin>
      </Route>
      <Route path="/admin/properties">
        <RequireAdmin><AdminPropertiesList /></RequireAdmin>
      </Route>
      <Route path="/admin/recommendations">
        <RequireAdmin><AdminRecommendationsList /></RequireAdmin>
      </Route>
      <Route path="/admin/recommendations/new">
        <RequireAdmin><AdminRecommendationForm /></RequireAdmin>
      </Route>
      <Route path="/admin/recommendations/:id/edit">
        <RequireAdmin><AdminRecommendationForm /></RequireAdmin>
      </Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
