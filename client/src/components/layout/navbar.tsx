import { Button } from "@/components/ui/button";
import { IdCard, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";

export function Navbar() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();

  const handleLogout = () => {
    logout();
    setLocation("/login");
  };

  const handleLogoClick = () => {
    if (user?.role === "administrator") {
      setLocation("/admin/dashboard");
    } else {
      setLocation("/registrar/dashboard");
    }
  };

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center cursor-pointer" onClick={handleLogoClick}>
            <div className="h-10 w-10 mr-3 flex items-center justify-center">
              <img 
                src="https://bdr.gov.gh/storage/2018/10/coa-logo-web-1.png" 
                alt="Ghana Coat of Arms" 
                className="h-full w-full object-contain"
              />
            </div>
            <span className="text-xl font-semibold text-ghana-dark">Ghana Vital Records</span>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">
              Welcome, {user?.firstName} {user?.lastName}
            </span>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}
