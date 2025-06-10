import { useQuery } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Navbar } from "@/components/layout/navbar";
import { ProgressSteps } from "@/components/registration/progress-steps";
import { Info, Fingerprint, Camera } from "lucide-react";

export default function Verification() {
  const [, setLocation] = useLocation();
  const { type, id } = useParams();

  const { data: registration, isLoading } = useQuery({
    queryKey: [`/api/registrations/${type}/${id}`],
    enabled: !!type && !!id,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-ghana-red"></div>
      </div>
    );
  }

  if (!registration) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Registration Not Found</h1>
          <p className="text-gray-600">The requested registration could not be found.</p>
        </div>
      </div>
    );
  }

  const handleProceedToPayment = () => {
    setLocation(`/payment/${type}/${id}`);
  };

  const handleBackToEdit = () => {
    if (type === "birth") {
      setLocation("/registrar/birth-registration");
    } else {
      setLocation("/registrar/death-registration");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-4xl mx-auto py-6">
        <ProgressSteps currentStep={2} />

        <Card className="mt-8">
          <CardContent className="p-8">
            <h2 className="text-2xl font-bold text-ghana-dark mb-6">Verify Registration Data</h2>
            
            <Alert className="mb-6 border-blue-200 bg-blue-50">
              <Info className="h-4 w-4 text-blue-500" />
              <AlertDescription className="text-blue-700">
                Please verify all information carefully before proceeding to payment.
              </AlertDescription>
            </Alert>

            <div className="space-y-6">
              {/* Registration Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="bg-gray-50">
                  <CardContent className="p-4">
                    <h4 className="font-medium text-gray-900 mb-2">
                      {type === "birth" ? "Child Information" : "Deceased Information"}
                    </h4>
                    <div className="space-y-1 text-sm">
                      <p>
                        <span className="font-medium">Name:</span>{" "}
                        {type === "birth" 
                          ? `${registration.childFirstName} ${registration.childLastName}`
                          : `${registration.deceasedFirstName} ${registration.deceasedLastName}`
                        }
                      </p>
                      <p>
                        <span className="font-medium">
                          {type === "birth" ? "Date of Birth:" : "Date of Death:"}
                        </span>{" "}
                        {new Date(type === "birth" ? registration.dateOfBirth : registration.dateOfDeath).toLocaleDateString()}
                      </p>
                      <p>
                        <span className="font-medium">Gender:</span> {registration.gender}
                      </p>
                      {type === "death" && (
                        <>
                          <p>
                            <span className="font-medium">Date of Birth:</span>{" "}
                            {new Date(registration.dateOfBirth).toLocaleDateString()}
                          </p>
                          <p>
                            <span className="font-medium">Cause of Death:</span> {registration.causeOfDeath}
                          </p>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="bg-gray-50">
                  <CardContent className="p-4">
                    <h4 className="font-medium text-gray-900 mb-2">Location Information</h4>
                    <div className="space-y-1 text-sm">
                      <p><span className="font-medium">Region:</span> {registration.region}</p>
                      <p><span className="font-medium">Town:</span> {registration.town}</p>
                      <p><span className="font-medium">District:</span> {registration.district}</p>
                      <p>
                        <span className="font-medium">
                          {type === "birth" ? "Place of Birth:" : "Place of Death:"}
                        </span>{" "}
                        {type === "birth" ? registration.placeOfBirth : registration.placeOfDeath}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card className="bg-gray-50">
                <CardContent className="p-4">
                  <h4 className="font-medium text-gray-900 mb-2">
                    {type === "birth" ? "Parent Information" : "Informant Information"}
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    {type === "birth" ? (
                      <>
                        <p><span className="font-medium">Father:</span> {registration.fatherName}</p>
                        <p><span className="font-medium">Mother:</span> {registration.motherName}</p>
                      </>
                    ) : (
                      <>
                        <p><span className="font-medium">Informant:</span> {registration.informantName}</p>
                        <p><span className="font-medium">Relationship:</span> {registration.informantRelation}</p>
                        <p><span className="font-medium">Contact:</span> {registration.informantContact}</p>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Biometric Verification */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Biometric Verification</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="border-2 border-dashed border-gray-300 hover:border-ghana-red transition-colors cursor-pointer">
                    <CardContent className="p-6 text-center">
                      <Fingerprint className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h4 className="font-medium text-gray-900 mb-2">Fingerprint Scan</h4>
                      <p className="text-sm text-gray-600 mb-4">Place your finger on the scanner</p>
                      <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                        Start Scan
                      </Button>
                    </CardContent>
                  </Card>
                  
                  <Card className="border-2 border-dashed border-gray-300 hover:border-ghana-red transition-colors cursor-pointer">
                    <CardContent className="p-6 text-center">
                      <Camera className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h4 className="font-medium text-gray-900 mb-2">Face Recognition</h4>
                      <p className="text-sm text-gray-600 mb-4">Look directly at the camera</p>
                      <Button className="bg-green-600 hover:bg-green-700 text-white">
                        Capture Photo
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </div>

              <div className="flex justify-between pt-6">
                <Button variant="secondary" onClick={handleBackToEdit}>
                  Back to Edit
                </Button>
                <Button className="btn-ghana px-8 py-3" onClick={handleProceedToPayment}>
                  Proceed to Payment
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
