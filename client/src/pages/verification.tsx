import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock, AlertCircle, CreditCard } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { ProgressSteps } from "@/components/registration/progress-steps";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function Verification() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [registrationType, registrationId] = [params.type, params.id];

  const { data: registration, isLoading, error } = useQuery({
    queryKey: [`/api/registrations/${registrationType}/${registrationId}`],
    queryFn: async () => {
      const token = localStorage.getItem("auth_token");
      const response = await apiRequest("GET", `/api/registrations/${registrationType}/${registrationId}`, {
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });
      if (!response.ok) {
        throw new Error("Failed to fetch registration");
      }
      return response.json();
    },
    enabled: !!(registrationType && registrationId),
  });

  const proceedToPaymentMutation = useMutation({
    mutationFn: async () => {
      // For now, just redirect to payment
      return { success: true };
    },
    onSuccess: () => {
      setLocation(`/payment/${registrationType}/${registrationId}`);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto py-6">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-ghana-red"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !registration) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto py-6">
          <Card className="mt-8">
            <CardContent className="p-8 text-center">
              <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Registration Not Found</h2>
              <p className="text-gray-600 mb-6">The requested registration could not be found.</p>
              <Button onClick={() => setLocation("/dashboard")} className="btn-ghana">
                Return to Dashboard
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="h-5 w-5 text-yellow-500" />;
      case "approved":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "rejected":
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case "approved":
        return <Badge className="bg-green-100 text-green-800">Approved</Badge>;
      case "rejected":
        return <Badge className="bg-red-100 text-red-800">Rejected</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">Unknown</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-4xl mx-auto py-6">
        <ProgressSteps currentStep={2} />

        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              {getStatusIcon(registration.status)}
              Registration Verification
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Registration Details</h3>
                <div className="space-y-3">
                  <div>
                    <span className="font-medium">Registration Type:</span>
                    <p className="capitalize">{registrationType} Certificate</p>
                  </div>
                  <div>
                    <span className="font-medium">Registration ID:</span>
                    <p>#{registration.id}</p>
                  </div>
                  <div>
                    <span className="font-medium">Status:</span>
                    <div className="mt-1">{getStatusBadge(registration.status)}</div>
                  </div>
                  <div>
                    <span className="font-medium">Submitted:</span>
                    <p>{new Date(registration.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  {registrationType === "birth" ? "Child" : "Deceased"} Information
                </h3>
                <div className="space-y-3">
                  <div>
                    <span className="font-medium">Full Name:</span>
                    <p>
                      {registrationType === "birth" 
                        ? `${registration.childFirstName} ${registration.childLastName}`
                        : `${registration.deceasedFirstName} ${registration.deceasedLastName}`
                      }
                    </p>
                  </div>
                  <div>
                    <span className="font-medium">Date of Birth:</span>
                    <p>{new Date(registration.dateOfBirth).toLocaleDateString()}</p>
                  </div>
                  {registrationType === "death" && (
                    <div>
                      <span className="font-medium">Date of Death:</span>
                      <p>{new Date(registration.dateOfDeath).toLocaleDateString()}</p>
                    </div>
                  )}
                  <div>
                    <span className="font-medium">Gender:</span>
                    <p>{registration.gender}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Location Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <span className="font-medium">Region:</span>
                  <p>{registration.region}</p>
                </div>
                <div>
                  <span className="font-medium">District:</span>
                  <p>{registration.district}</p>
                </div>
                <div>
                  <span className="font-medium">Town:</span>
                  <p>{registration.town}</p>
                </div>
              </div>
            </div>

            {registration.status === "pending" && (
              <div className="border-t pt-6">
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                  <div className="flex items-start">
                    <Clock className="h-5 w-5 text-yellow-500 mt-0.5 mr-3" />
                    <div>
                      <h4 className="font-medium text-yellow-800">Verification in Progress</h4>
                      <p className="text-yellow-700 text-sm mt-1">
                        Your registration is currently under review. You will be notified once the verification is complete.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {registration.status === "approved" && registration.paymentStatus === "pending" && (
              <div className="border-t pt-6">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                  <div className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-3" />
                    <div>
                      <h4 className="font-medium text-green-800">Registration Approved</h4>
                      <p className="text-green-700 text-sm mt-1">
                        Your registration has been approved. Please proceed with payment to receive your certificate.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button 
                    onClick={() => proceedToPaymentMutation.mutate()}
                    className="btn-ghana px-8 py-3"
                    disabled={proceedToPaymentMutation.isPending}
                  >
                    <CreditCard className="h-4 w-4 mr-2" />
                    {proceedToPaymentMutation.isPending ? "Processing..." : "Proceed to Payment"}
                  </Button>
                </div>
              </div>
            )}

            {registration.status === "approved" && registration.paymentStatus === "completed" && (
              <div className="border-t pt-6">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                  <div className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-3" />
                    <div>
                      <h4 className="font-medium text-green-800">Certificate Ready</h4>
                      <p className="text-green-700 text-sm mt-1">
                        Your certificate is ready for download.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button 
                    onClick={() => setLocation(`/certificate/${registrationType}/${registrationId}`)}
                    className="btn-ghana px-8 py-3"
                  >
                    View Certificate
                  </Button>
                </div>
              </div>
            )}

            {registration.status === "rejected" && (
              <div className="border-t pt-6">
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                  <div className="flex items-start">
                    <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 mr-3" />
                    <div>
                      <h4 className="font-medium text-red-800">Registration Rejected</h4>
                      <p className="text-red-700 text-sm mt-1">
                        Your registration has been rejected. Please contact support for more information.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button 
                    onClick={() => setLocation("/dashboard")}
                    className="btn-ghana px-8 py-3"
                  >
                    Return to Dashboard
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}