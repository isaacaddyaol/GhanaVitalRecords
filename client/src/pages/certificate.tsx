import { useQuery } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Navbar } from "@/components/layout/navbar";
import { ProgressSteps } from "@/components/registration/progress-steps";
import { CheckCircle, Download, Printer, IdCard } from "lucide-react";
import { generateQRCodeDataURL } from "@/lib/qr-generator";

export default function CertificatePage() {
  const { type, id } = useParams();
  const [, setLocation] = useLocation();

  const { data: registration, isLoading } = useQuery({
    queryKey: ["/api/registrations", type, parseInt(id)],
    queryFn: async () => {
      const token = localStorage.getItem("auth_token");
      const response = await fetch(`/api/registrations/${type}/${id}`, {
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });
      if (!response.ok) {
        throw new Error("Failed to fetch registration");
      }
      return response.json();
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-ghana-red"></div>
      </div>
    );
  }

  if (!registration || registration.paymentStatus !== "completed") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">IdCard Not Available</h1>
          <p className="text-gray-600">The certificate is not ready or payment has not been completed.</p>
        </div>
      </div>
    );
  }

  const qrCodeUrl = generateQRCodeDataURL(registration.certificateNumber || "");

  const handleDownloadPDF = () => {
    // In a real implementation, this would generate and download a PDF
    alert("PDF download would be implemented here");
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-4xl mx-auto py-6">
        <ProgressSteps currentStep={4} />

        {/* Success Message */}
        <Card className="mt-8">
          <CardContent className="p-8 text-center">
            <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">IdCard Generated Successfully!</h2>
            <p className="text-gray-600">
              Your {type === "birth" ? "birth" : "death"} certificate has been processed and is ready for download.
            </p>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          {/* IdCard Details */}
          <Card>
            <CardContent className="p-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-6">IdCard Details</h3>

              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                  <span className="font-medium text-gray-700">IdCard Number</span>
                  <span className="font-bold text-ghana-red">{registration.certificateNumber}</span>
                </div>

                <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                  <span className="font-medium text-gray-700">Issue Date</span>
                  <span>{new Date().toLocaleDateString()}</span>
                </div>

                <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                  <span className="font-medium text-gray-700">Status</span>
                  <Badge className="bg-green-100 text-green-800">Valid</Badge>
                </div>
              </div>

              {/* QR Code */}
              <div className="mt-8 text-center">
                <h4 className="font-medium text-gray-900 mb-4">Verification QR Code</h4>
                <div className="inline-block p-4 bg-white border-2 border-gray-200 rounded-lg">
                  <img
                    src={qrCodeUrl}
                    alt="IdCard QR Code"
                    className="h-32 w-32 mx-auto"
                  />
                </div>
                <p className="text-sm text-gray-600 mt-2">Scan to verify certificate authenticity</p>
              </div>
            </CardContent>
          </Card>

          {/* IdCard Preview */}
          <Card>
            <CardContent className="p-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-6">IdCard Preview</h3>

              {/* Mock IdCard */}
              <div className="border-2 border-ghana-gold bg-white p-6 rounded-lg print:shadow-none">
                <div className="text-center mb-6">
                  <div className="h-16 w-16 mx-auto mb-2 flex items-center justify-center">
                    <img 
                      src="https://bdr.gov.gh/storage/2018/10/coa-logo-web-1.png" 
                      alt="Ghana Coat of Arms" 
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <h4 className="font-bold text-ghana-dark text-lg">REPUBLIC OF GHANA</h4>
                  <p className="text-sm text-gray-600 uppercase tracking-wide">
                    {type === "birth" ? "Birth Certificate" : "Death Certificate"}
                  </p>
                </div>

                <div className="space-y-3 text-sm">
                  {type === "birth" ? (
                    <>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <span className="font-medium">Full Name:</span>
                          <p>{registration.childFirstName} {registration.childLastName}</p>
                        </div>
                        <div>
                          <span className="font-medium">Date of Birth:</span>
                          <p>{new Date(registration.dateOfBirth).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <span className="font-medium">Place of Birth:</span>
                          <p>{registration.placeOfBirth}</p>
                        </div>
                        <div>
                          <span className="font-medium">Gender:</span>
                          <p>{registration.gender}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <span className="font-medium">Father:</span>
                          <p>{registration.fatherName}</p>
                        </div>
                        <div>
                          <span className="font-medium">Mother:</span>
                          <p>{registration.motherName}</p>
                        </div>
                      </div>
                      <div>
                        <span className="font-medium">Registration Location:</span>
                        <p>{registration.district}, {registration.region}</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <span className="font-medium">Full Name:</span>
                          <p>{registration.deceasedFirstName} {registration.deceasedLastName}</p>
                        </div>
                        <div>
                          <span className="font-medium">Date of Death:</span>
                          <p>{new Date(registration.dateOfDeath).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <span className="font-medium">Date of Birth:</span>
                          <p>{new Date(registration.dateOfBirth).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <span className="font-medium">Gender:</span>
                          <p>{registration.gender}</p>
                        </div>
                      </div>
                      <div>
                        <span className="font-medium">Place of Death:</span>
                        <p>{registration.placeOfDeath}</p>
                      </div>
                      <div>
                        <span className="font-medium">Cause of Death:</span>
                        <p>{registration.causeOfDeath}</p>
                      </div>
                      <div>
                        <span className="font-medium">Informant:</span>
                        <p>{registration.informantName} ({registration.informantRelation})</p>
                      </div>
                    </>
                  )}
                </div>

                <div className="border-t mt-6 pt-4 text-center">
                  <p className="text-xs text-gray-500">IdCard No: {registration.certificateNumber}</p>
                  <p className="text-xs text-gray-500 mt-1">Issued: {new Date().toLocaleDateString()}</p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <Button className="w-full bg-ghana-red hover:bg-red-700 text-white" onClick={handleDownloadPDF}>
                  <Download className="h-4 w-4 mr-2" />
                  Download PDF
                </Button>
                <Button className="w-full" variant="secondary" onClick={handlePrint}>
                  <Printer className="h-4 w-4 mr-2" />
                  Print IdCard
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 text-center">
          <Button onClick={() => setLocation("/registrar/dashboard")}>
            Back to Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}