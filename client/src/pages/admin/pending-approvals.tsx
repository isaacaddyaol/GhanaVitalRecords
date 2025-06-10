import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Eye, Check, X } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

interface Registration {
  id: number;
  type: "birth" | "death";
  certificateNumber?: string;
  applicantName: string;
  applicantEmail: string;
  childFirstName?: string;
  childLastName?: string;
  deceasedFirstName?: string;
  deceasedLastName?: string;
  dateOfBirth?: string;
  dateOfDeath?: string;
  fatherName?: string;
  fatherGhanaCardNumber?: string;
  motherName?: string;
  motherGhanaCardNumber?: string;
  region: string;
  town: string;
  district: string;
  status: string;
  createdAt: string;
  registrarId: number;
}

export default function PendingApprovals() {
  const [selectedRegistration, setSelectedRegistration] = useState<Registration | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: pendingRegistrations, isLoading } = useQuery({
    queryKey: ["/api/admin/pending-approvals"],
    queryFn: async () => {
      // Mock pending registrations
      return {
        births: [
          {
            id: 1,
            type: "birth" as const,
            certificateNumber: "BC-2024-ACC-001235",
            applicantName: "Grace Osei",
            applicantEmail: "grace.osei@email.com",
            childFirstName: "Emmanuel",
            childLastName: "Osei",
            dateOfBirth: "2024-03-15",
            region: "Greater Accra",
            town: "Accra",
            district: "Accra Metropolitan",
            status: "pending",
            createdAt: "2024-03-15T10:00:00Z",
            registrarId: 1,
          },
          {
            id: 2,
            type: "birth" as const,
            certificateNumber: "BC-2024-ASH-000456",
            applicantName: "James Mensah",
            applicantEmail: "james.mensah@email.com",
            childFirstName: "Akosua",
            childLastName: "Mensah",
            dateOfBirth: "2024-03-14",
            region: "Ashanti",
            town: "Kumasi",
            district: "Kumasi Metropolitan",
            status: "pending",
            createdAt: "2024-03-14T14:30:00Z",
            registrarId: 2,
          },
        ],
        deaths: [
          {
            id: 3,
            type: "death" as const,
            certificateNumber: "DC-2024-ASH-000123",
            applicantName: "Michael Boateng",
            applicantEmail: "m.boateng@email.com",
            deceasedFirstName: "Kwame",
            deceasedLastName: "Boateng",
            dateOfBirth: "1950-05-20",
            dateOfDeath: "2024-03-10",
            region: "Ashanti",
            town: "Kumasi",
            district: "Kumasi Metropolitan",
            status: "pending",
            createdAt: "2024-03-14T09:15:00Z",
            registrarId: 2,
          },
        ],
      };
    },
  });

  const approveMutation = useMutation({
    mutationFn: async ({ type, id, action }: { type: string; id: number; action: "approve" | "reject" }) => {
      const response = await apiRequest("POST", `/api/admin/approve/${type}/${id}`, { action });
      return response.json();
    },
    onSuccess: (data, variables) => {
      toast({
        title: `Registration ${variables.action}d`,
        description: data.message,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pending-approvals"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Action failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleApprove = (registration: Registration) => {
    approveMutation.mutate({
      type: registration.type,
      id: registration.id,
      action: "approve",
    });
  };

  const handleReject = (registration: Registration) => {
    approveMutation.mutate({
      type: registration.type,
      id: registration.id,
      action: "reject",
    });
  };

  const allRegistrations = [
    ...(pendingRegistrations?.births || []),
    ...(pendingRegistrations?.deaths || []),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-ghana-red mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading pending approvals...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Pending Approvals</h3>
        <p className="text-sm text-gray-600">Review and approve certificate applications</p>
      </div>

      <Card>
        <CardContent className="p-0">
          {allRegistrations.length === 0 ? (
            <div className="p-8 text-center">
              <Check className="h-12 w-12 text-green-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">All caught up!</h3>
              <p className="text-gray-600">No pending approvals at this time.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Certificate</TableHead>
                  <TableHead>Applicant</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allRegistrations.map((registration) => (
                  <TableRow key={`${registration.type}-${registration.id}`}>
                    <TableCell>
                      <div className="font-medium text-gray-900">
                        {registration.certificateNumber}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium text-gray-900">{registration.applicantName}</div>
                        <div className="text-sm text-gray-500">{registration.applicantEmail}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={registration.type === "birth" ? "default" : "secondary"}>
                        {registration.type === "birth" ? "Birth" : "Death"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(registration.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">Pending</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedRegistration(registration)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>
                                {registration.type === "birth" ? "Birth" : "Death"} Certificate Details
                              </DialogTitle>
                            </DialogHeader>
                            {selectedRegistration && (
                              <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <Label className="font-medium">Certificate Number</Label>
                                    <p>{selectedRegistration.certificateNumber}</p>
                                  </div>
                                  <div>
                                    <Label className="font-medium">Type</Label>
                                    <p className="capitalize">{selectedRegistration.type}</p>
                                  </div>
                                </div>
                                
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <Label className="font-medium">
                                      {selectedRegistration.type === "birth" ? "Child's Name" : "Deceased's Name"}
                                    </Label>
                                    <p>
                                      {selectedRegistration.type === "birth"
                                        ? `${selectedRegistration.childFirstName} ${selectedRegistration.childLastName}`
                                        : `${selectedRegistration.deceasedFirstName} ${selectedRegistration.deceasedLastName}`
                                      }
                                    </p>
                                  </div>
                                  <div>
                                    <Label className="font-medium">
                                      {selectedRegistration.type === "birth" ? "Date of Birth" : "Date of Death"}
                                    </Label>
                                    <p>
                                      {new Date(
                                        selectedRegistration.type === "birth"
                                          ? selectedRegistration.dateOfBirth!
                                          : selectedRegistration.dateOfDeath!
                                      ).toLocaleDateString()}
                                    </p>
                                  </div>
                                </div>

                                {selectedRegistration.type === "birth" && (
                                  <div className="border-t pt-4">
                                    <Label className="font-medium text-lg mb-3 block">Parent Information</Label>
                                    <div className="grid grid-cols-2 gap-4">
                                      <div>
                                        <Label className="font-medium">Father's Name</Label>
                                        <p>{selectedRegistration.fatherName}</p>
                                      </div>
                                      <div>
                                        <Label className="font-medium">Father's Ghana Card</Label>
                                        <p className="font-mono">{selectedRegistration.fatherGhanaCardNumber}</p>
                                      </div>
                                      <div>
                                        <Label className="font-medium">Mother's Name</Label>
                                        <p>{selectedRegistration.motherName}</p>
                                      </div>
                                      <div>
                                        <Label className="font-medium">Mother's Ghana Card</Label>
                                        <p className="font-mono">{selectedRegistration.motherGhanaCardNumber}</p>
                                      </div>
                                    </div>
                                  </div>
                                )}

                                <div className="grid grid-cols-3 gap-4 border-t pt-4">
                                  <div>
                                    <Label className="font-medium">Region</Label>
                                    <p>{selectedRegistration.region}</p>
                                  </div>
                                  <div>
                                    <Label className="font-medium">Town</Label>
                                    <p>{selectedRegistration.town}</p>
                                  </div>
                                  <div>
                                    <Label className="font-medium">District</Label>
                                    <p>{selectedRegistration.district}</p>
                                  </div>
                                </div>

                                <div className="flex justify-end space-x-4 pt-4">
                                  <Button
                                    variant="destructive"
                                    onClick={() => handleReject(selectedRegistration)}
                                    disabled={approveMutation.isPending}
                                  >
                                    <X className="h-4 w-4 mr-2" />
                                    Reject
                                  </Button>
                                  <Button
                                    className="bg-green-600 hover:bg-green-700 text-white"
                                    onClick={() => handleApprove(selectedRegistration)}
                                    disabled={approveMutation.isPending}
                                  >
                                    <Check className="h-4 w-4 mr-2" />
                                    Approve
                                  </Button>
                                </div>
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-green-600 hover:text-green-700"
                          onClick={() => handleApprove(registration)}
                          disabled={approveMutation.isPending}
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:text-red-700"
                          onClick={() => handleReject(registration)}
                          disabled={approveMutation.isPending}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
