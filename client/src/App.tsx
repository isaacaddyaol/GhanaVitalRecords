import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import LoginPage from "@/pages/login";
import RegistrarDashboard from "@/pages/registrar-dashboard";
import AdminDashboard from "@/pages/admin-dashboard";
import BirthRegistration from "@/pages/birth-registration";
import DeathRegistration from "@/pages/death-registration";
import Verification from "@/pages/verification";
import Payment from "@/pages/payment";
import Certificate from "@/pages/certificate";
import UserManagement from "@/pages/admin/user-management";
import PendingApprovals from "@/pages/admin/pending-approvals";
import NotFound from "@/pages/not-found";

function ProtectedRoute({ component: Component, allowedRoles, ...props }: any) {
  const { user, isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-ghana-red"></div>
      </div>
    );
  }
  
  if (!isAuthenticated) {
    return <LoginPage />;
  }
  
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
          <p className="text-gray-600">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }
  
  return <Component {...props} />;
}

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-ghana-red"></div>
      </div>
    );
  }

  return (
    <Switch>
      <Route path="/login" component={LoginPage} />
      
      {/* Registrar routes */}
      <Route path="/">
        {!isAuthenticated ? <LoginPage /> : <ProtectedRoute component={RegistrarDashboard} allowedRoles={["registrar"]} />}
      </Route>
      <Route path="/registrar/dashboard">
        <ProtectedRoute component={RegistrarDashboard} allowedRoles={["registrar"]} />
      </Route>
      <Route path="/registrar/birth-registration">
        <ProtectedRoute component={BirthRegistration} allowedRoles={["registrar", "administrator"]} />
      </Route>
      <Route path="/registrar/death-registration">
        <ProtectedRoute component={DeathRegistration} allowedRoles={["registrar", "administrator"]} />
      </Route>
      <Route path="/verification/:type/:id">
        <ProtectedRoute component={Verification} allowedRoles={["registrar", "administrator"]} />
      </Route>
      <Route path="/payment/:type/:id">
        <ProtectedRoute component={Payment} allowedRoles={["registrar", "administrator"]} />
      </Route>
      <Route path="/certificate/:type/:id">
        <ProtectedRoute component={Certificate} allowedRoles={["registrar", "administrator"]} />
      </Route>
      
      {/* Admin routes */}
      <Route path="/admin">
        <ProtectedRoute component={AdminDashboard} allowedRoles={["administrator"]} />
      </Route>
      <Route path="/admin/dashboard">
        <ProtectedRoute component={AdminDashboard} allowedRoles={["administrator"]} />
      </Route>
      <Route path="/admin/users">
        <ProtectedRoute component={UserManagement} allowedRoles={["administrator"]} />
      </Route>
      <Route path="/admin/approvals">
        <ProtectedRoute component={PendingApprovals} allowedRoles={["administrator"]} />
      </Route>
      
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
