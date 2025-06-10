import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatsCard } from "@/components/ui/stats-card";
import { Navbar } from "@/components/layout/navbar";
import { Baby, Cross, CheckCircle } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export default function RegistrarDashboard() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  
  const { data: stats } = useQuery({
    queryKey: ["/api/registrations/stats"],
    queryFn: async () => {
      // Mock stats for now - in real app this would fetch from API
      return {
        birthRegistrations: 247,
        deathRegistrations: 89,
        completedToday: 12,
      };
    },
  });

  const { data: recentActivity } = useQuery({
    queryKey: ["/api/registrations/recent"],
    queryFn: async () => {
      // Mock recent activity
      return [
        {
          id: 1,
          type: "birth",
          name: "John Mensah",
          certificateNumber: "BC-2024-ACC-001234",
          status: "completed",
          timestamp: "2 hours ago",
        },
        {
          id: 2,
          type: "death",
          name: "Mary Asante",
          certificateNumber: "DC-2024-ACC-000567",
          status: "pending",
          timestamp: "5 hours ago",
        },
      ];
    },
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-ghana-dark">Registrar Dashboard</h1>
            <p className="text-gray-600">Welcome back, {user?.firstName} {user?.lastName}</p>
          </div>
          
          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <StatsCard
              title="Birth Registrations"
              value={stats?.birthRegistrations || 0}
              icon={<Baby className="h-6 w-6 text-blue-600" />}
              bgColor="bg-blue-100"
            />
            <StatsCard
              title="Death Registrations"
              value={stats?.deathRegistrations || 0}
              icon={<Cross className="h-6 w-6 text-red-600" />}
              bgColor="bg-red-100"
            />
            <StatsCard
              title="Completed Today"
              value={stats?.completedToday || 0}
              icon={<CheckCircle className="h-6 w-6 text-green-600" />}
              bgColor="bg-green-100"
            />
          </div>

          {/* Action Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setLocation("/registrar/birth-registration")}>
              <CardContent className="p-8 text-center">
                <div className="h-16 w-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Baby className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Birth Registration</h3>
                <p className="text-gray-600 mb-4">Register a new birth certificate</p>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  Start Registration
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setLocation("/registrar/death-registration")}>
              <CardContent className="p-8 text-center">
                <div className="h-16 w-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Cross className="h-8 w-8 text-red-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Death Registration</h3>
                <p className="text-gray-600 mb-4">Register a new death certificate</p>
                <Button className="bg-red-600 hover:bg-red-700 text-white">
                  Start Registration
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
              <div className="space-y-4">
                {recentActivity?.map((activity) => (
                  <div key={activity.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <div className={`h-10 w-10 rounded-full flex items-center justify-center mr-3 ${
                        activity.type === "birth" ? "bg-blue-100" : "bg-red-100"
                      }`}>
                        {activity.type === "birth" ? (
                          <Baby className="h-5 w-5 text-blue-600" />
                        ) : (
                          <Cross className="h-5 w-5 text-red-600" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {activity.type === "birth" ? "Birth" : "Death"} certificate - {activity.name}
                        </p>
                        <p className="text-sm text-gray-600">{activity.certificateNumber}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant={activity.status === "completed" ? "default" : "secondary"}>
                        {activity.status}
                      </Badge>
                      <p className="text-sm text-gray-500 mt-1">{activity.timestamp}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
