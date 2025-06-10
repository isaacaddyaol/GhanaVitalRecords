import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { IdCard, LogOut, BarChart3, Clock, Users, Baby, Cross, FileText, Download } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";

interface AdminSidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
}

export function AdminSidebar({ activeSection, onSectionChange }: AdminSidebarProps) {
  const { logout } = useAuth();
  const [, setLocation] = useLocation();

  const { data: pendingCount } = useQuery({
    queryKey: ["/api/admin/pending-count"],
    queryFn: async () => {
      // This would fetch the actual pending count from the API
      return { count: 5 };
    },
  });

  const handleLogout = () => {
    logout();
    setLocation("/login");
  };

  const menuItems = [
    {
      id: "overview",
      label: "Dashboard",
      icon: <BarChart3 className="h-5 w-5" />,
      section: "Main",
    },
    {
      id: "pending-approvals",
      label: "Pending Approvals",
      icon: <Clock className="h-5 w-5" />,
      section: "Main",
      badge: pendingCount?.count || 0,
    },
    {
      id: "user-management",
      label: "User Management",
      icon: <Users className="h-5 w-5" />,
      section: "Main",
    },
    {
      id: "birth-certificates",
      label: "Birth Certificates",
      icon: <Baby className="h-5 w-5" />,
      section: "Registrations",
    },
    {
      id: "death-certificates",
      label: "Death Certificates",
      icon: <Cross className="h-5 w-5" />,
      section: "Registrations",
    },
    {
      id: "analytics",
      label: "Analytics",
      icon: <BarChart3 className="h-5 w-5" />,
      section: "Reports",
    },
    {
      id: "export-data",
      label: "Export Data",
      icon: <Download className="h-5 w-5" />,
      section: "Reports",
    },
  ];

  const sections = ["Main", "Registrations", "Reports"];

  return (
    <div className="w-64 bg-white shadow-lg h-full flex flex-col">
      <div className="p-6">
        <div className="flex items-center">
          <div className="h-10 w-10 mr-3 flex items-center justify-center">
            <img 
              src="https://bdr.gov.gh/storage/2018/10/coa-logo-web-1.png" 
              alt="Ghana Coat of Arms" 
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <h2 className="font-bold text-ghana-dark">Admin Panel</h2>
            <p className="text-xs text-gray-600">Ghana Vital Records</p>
          </div>
        </div>
      </div>
      
      <nav className="mt-6 flex-1">
        {sections.map((section) => (
          <div key={section}>
            <div className="px-6 py-2">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                {section}
              </h3>
            </div>
            {menuItems
              .filter((item) => item.section === section)
              .map((item) => (
                <button
                  key={item.id}
                  onClick={() => onSectionChange(item.id)}
                  className={`w-full flex items-center px-6 py-3 text-left transition-colors ${
                    activeSection === item.id
                      ? "bg-ghana-red/10 text-ghana-red border-r-2 border-ghana-red"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {item.icon}
                  <span className="ml-3 flex-1">{item.label}</span>
                  {item.badge && item.badge > 0 && (
                    <Badge className="bg-ghana-red text-white text-xs">
                      {item.badge}
                    </Badge>
                  )}
                </button>
              ))}
          </div>
        ))}
      </nav>
      
      <div className="p-4">
        <Button variant="ghost" className="w-full justify-start" onClick={handleLogout}>
          <LogOut className="h-4 w-4 mr-2" />
          Logout
        </Button>
      </div>
    </div>
  );
}
