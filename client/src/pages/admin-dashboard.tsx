import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { StatsCard } from "@/components/ui/stats-card";
import { Badge } from "@/components/ui/badge";
import { AdminSidebar } from "@/components/layout/admin-sidebar";
import { Baby, Cross, Clock, Users, UserPlus, CheckCircle } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import UserManagement from "./admin/user-management";
import PendingApprovals from "./admin/pending-approvals";

export default function AdminDashboard() {
  const [activeSection, setActiveSection] = useState("overview");
  const { user } = useAuth();

  const { data: dashboardStats } = useQuery({
    queryKey: ["/api/admin/dashboard-stats"],
    queryFn: async () => {
      // Mock data for now - would fetch from actual API
      return {
        totalBirths: 1247,
        totalDeaths: 389,
        pendingRegistrations: 23,
        activeUsers: 47,
      };
    },
  });

  const { data: recentActivity } = useQuery({
    queryKey: ["/api/admin/recent-activity"],
    queryFn: async () => {
      // Mock recent activity
      return [
        {
          id: 1,
          type: "birth",
          description: "Birth certificate registered",
          details: "John Mensah - BC-2024-ACC-001234",
          timestamp: "2 hours ago",
          icon: <Baby className="h-5 w-5 text-blue-600" />,
          bgColor: "bg-blue-100",
        },
        {
          id: 2,
          type: "user",
          description: "New registrar added",
          details: "Sarah Osei - Kumasi District Office",
          timestamp: "5 hours ago",
          icon: <UserPlus className="h-5 w-5 text-green-600" />,
          bgColor: "bg-green-100",
        },
        {
          id: 3,
          type: "death",
          description: "Death certificate approved",
          details: "Mary Asante - DC-2024-ACC-000567",
          timestamp: "1 day ago",
          icon: <Cross className="h-5 w-5 text-red-600" />,
          bgColor: "bg-red-100",
        },
      ];
    },
  });

  const renderMainContent = () => {
    switch (activeSection) {
      case "user-management":
        return <UserManagement />;
      case "pending-approvals":
        return <PendingApprovals />;
      default:
        return (
          <div className="p-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatsCard
                title="Total Births"
                value={dashboardStats?.totalBirths || 0}
                icon={<Baby className="h-6 w-6 text-blue-600" />}
                bgColor="bg-blue-100"
              />
              <StatsCard
                title="Total Deaths"
                value={dashboardStats?.totalDeaths || 0}
                icon={<Cross className="h-6 w-6 text-red-600" />}
                bgColor="bg-red-100"
              />
              <StatsCard
                title="Pending"
                value={dashboardStats?.pendingRegistrations || 0}
                icon={<Clock className="h-6 w-6 text-yellow-600" />}
                bgColor="bg-yellow-100"
              />
              <StatsCard
                title="Active Users"
                value={dashboardStats?.activeUsers || 0}
                icon={<Users className="h-6 w-6 text-green-600" />}
                bgColor="bg-green-100"
              />
            </div>

            {/* Recent Activity */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                <div className="space-y-4">
                  {recentActivity?.map((activity) => (
                    <div
                      key={activity.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center">
                        <div className={`h-10 w-10 ${activity.bgColor} rounded-full flex items-center justify-center mr-3`}>
                          {activity.icon}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{activity.description}</p>
                          <p className="text-sm text-gray-600">{activity.details}</p>
                        </div>
                      </div>
                      <span className="text-sm text-gray-500">{activity.timestamp}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <AdminSidebar activeSection={activeSection} onSectionChange={setActiveSection} />

      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <div className="bg-white shadow-sm border-b h-16 flex items-center justify-between px-6">
          <h1 className="text-2xl font-bold text-ghana-dark">
            {activeSection === "overview" && "Administrator Dashboard"}
            {activeSection === "user-management" && "User Management"}
            {activeSection === "pending-approvals" && "Pending Approvals"}
          </h1>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">Welcome, {user?.firstName} {user?.lastName}</span>
            <div className="h-8 w-8 bg-ghana-red rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-medium">
                {user?.firstName?.charAt(0)}
              </span>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-auto">
          {renderMainContent()}
        </div>
      </div>
    </div>
  );
}
