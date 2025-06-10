import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { z } from "zod";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Navbar } from "@/components/layout/navbar";
import { ProgressSteps } from "@/components/registration/progress-steps";
import { LocationSelector } from "@/components/registration/location-selector";
import { DocumentUpload } from "@/components/registration/document-upload";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const birthRegistrationSchema = z.object({
  childFirstName: z.string().min(1, "Child's first name is required"),
  childLastName: z.string().min(1, "Child's last name is required"),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  gender: z.enum(["Male", "Female"], { required_error: "Gender is required" }),
  placeOfBirth: z.string().min(1, "Place of birth is required"),
  region: z.string().min(1, "Region is required"),
  town: z.string().min(1, "Town is required"),
  district: z.string().min(1, "District is required"),
  fatherName: z.string().min(1, "Father's name is required"),
  fatherGhanaCardNumber: z.string().min(1, "Father's Ghana Card number is required"),
  motherName: z.string().min(1, "Mother's name is required"),
  motherGhanaCardNumber: z.string().min(1, "Mother's Ghana Card number is required"),
  documents: z.array(z.object({
    name: z.string(),
    type: z.string(),
    size: z.number(),
    url: z.string()
  })).min(3, "At least 3 documents are required").max(5, "Maximum 5 documents allowed"),
});

type BirthRegistrationData = z.infer<typeof birthRegistrationSchema>;

export default function BirthRegistration() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const form = useForm<BirthRegistrationData>({
    resolver: zodResolver(birthRegistrationSchema),
    defaultValues: {
      childFirstName: "",
      childLastName: "",
      dateOfBirth: "",
      gender: undefined,
      placeOfBirth: "",
      region: "",
      town: "",
      district: "",
      fatherName: "",
      motherName: "",
      documents: [],
    },
  });

  const createRegistrationMutation = useMutation({
    mutationFn: async (data: BirthRegistrationData) => {
      const response = await apiRequest("POST", "/api/registrations/birth", data);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Registration saved",
        description: "Birth registration has been saved successfully.",
      });
      setLocation(`/verification/birth/${data.id}`);
    },
    onError: (error: Error) => {
      toast({
        title: "Registration failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: BirthRegistrationData) => {
    createRegistrationMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-4xl mx-auto py-6">
        <ProgressSteps currentStep={1} />

        <Card className="mt-8">
          <CardContent className="p-8">
            <h2 className="text-2xl font-bold text-ghana-dark mb-6">Birth Registration Form</h2>
            
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Child Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="childFirstName">Child's First Name</Label>
                  <Input
                    id="childFirstName"
                    placeholder="Enter first name"
                    className="focus:ring-ghana-red focus:border-ghana-red"
                    {...form.register("childFirstName")}
                  />
                  {form.formState.errors.childFirstName && (
                    <p className="mt-1 text-sm text-red-600">{form.formState.errors.childFirstName.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="childLastName">Child's Last Name</Label>
                  <Input
                    id="childLastName"
                    placeholder="Enter last name"
                    className="focus:ring-ghana-red focus:border-ghana-red"
                    {...form.register("childLastName")}
                  />
                  {form.formState.errors.childLastName && (
                    <p className="mt-1 text-sm text-red-600">{form.formState.errors.childLastName.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="dateOfBirth">Date of Birth</Label>
                  <Input
                    id="dateOfBirth"
                    type="date"
                    className="focus:ring-ghana-red focus:border-ghana-red"
                    {...form.register("dateOfBirth")}
                  />
                  {form.formState.errors.dateOfBirth && (
                    <p className="mt-1 text-sm text-red-600">{form.formState.errors.dateOfBirth.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="gender">Gender</Label>
                  <Select onValueChange={(value) => form.setValue("gender", value as "Male" | "Female")}>
                    <SelectTrigger className="focus:ring-ghana-red focus:border-ghana-red">
                      <SelectValue placeholder="Select Gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                  {form.formState.errors.gender && (
                    <p className="mt-1 text-sm text-red-600">{form.formState.errors.gender.message}</p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="placeOfBirth">Place of Birth</Label>
                <Input
                  id="placeOfBirth"
                  placeholder="Enter place of birth (hospital, clinic, etc.)"
                  className="focus:ring-ghana-red focus:border-ghana-red"
                  {...form.register("placeOfBirth")}
                />
                {form.formState.errors.placeOfBirth && (
                  <p className="mt-1 text-sm text-red-600">{form.formState.errors.placeOfBirth.message}</p>
                )}
              </div>

              {/* Location Information */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Birth Location</h3>
                <LocationSelector
                  onLocationChange={(location) => {
                    form.setValue("region", location.region);
                    form.setValue("town", location.town);
                    form.setValue("district", location.district);
                  }}
                  errors={{
                    region: form.formState.errors.region?.message,
                    town: form.formState.errors.town?.message,
                    district: form.formState.errors.district?.message,
                  }}
                />
              </div>

              {/* Parent Information */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Parent Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="fatherName">Father's Full Name</Label>
                      <Input
                        id="fatherName"
                        placeholder="Enter father's name"
                        className="focus:ring-ghana-red focus:border-ghana-red"
                        {...form.register("fatherName")}
                      />
                      {form.formState.errors.fatherName && (
                        <p className="mt-1 text-sm text-red-600">{form.formState.errors.fatherName.message}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="fatherGhanaCardNumber">Father's Ghana Card Number</Label>
                      <Input
                        id="fatherGhanaCardNumber"
                        placeholder="GHA-XXXXXXXXX-X"
                        className="focus:ring-ghana-red focus:border-ghana-red"
                        {...form.register("fatherGhanaCardNumber")}
                      />
                      {form.formState.errors.fatherGhanaCardNumber && (
                        <p className="mt-1 text-sm text-red-600">{form.formState.errors.fatherGhanaCardNumber.message}</p>
                      )}
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="motherName">Mother's Full Name</Label>
                      <Input
                        id="motherName"
                        placeholder="Enter mother's name"
                        className="focus:ring-ghana-red focus:border-ghana-red"
                        {...form.register("motherName")}
                      />
                      {form.formState.errors.motherName && (
                        <p className="mt-1 text-sm text-red-600">{form.formState.errors.motherName.message}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="motherGhanaCardNumber">Mother's Ghana Card Number</Label>
                      <Input
                        id="motherGhanaCardNumber"
                        placeholder="GHA-XXXXXXXXX-X"
                        className="focus:ring-ghana-red focus:border-ghana-red"
                        {...form.register("motherGhanaCardNumber")}
                      />
                      {form.formState.errors.motherGhanaCardNumber && (
                        <p className="mt-1 text-sm text-red-600">{form.formState.errors.motherGhanaCardNumber.message}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Document Upload */}
              <div className="border-t pt-6">
                <DocumentUpload
                  onDocumentsChange={(documents) => {
                    form.setValue("documents", documents);
                  }}
                  error={form.formState.errors.documents?.message}
                />
              </div>

              <div className="flex justify-end pt-6">
                <Button type="submit" className="btn-ghana px-8 py-3" disabled={createRegistrationMutation.isPending}>
                  {createRegistrationMutation.isPending ? "Saving..." : "Continue to Verification"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
