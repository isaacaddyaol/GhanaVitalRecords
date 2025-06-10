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
import { Textarea } from "@/components/ui/textarea";
import { Navbar } from "@/components/layout/navbar";
import { ProgressSteps } from "@/components/registration/progress-steps";
import { LocationSelector } from "@/components/registration/location-selector";
import { DocumentUpload } from "@/components/registration/document-upload";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const deathRegistrationSchema = z.object({
  deceasedFirstName: z.string().min(1, "Deceased's first name is required"),
  deceasedLastName: z.string().min(1, "Deceased's last name is required"),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  dateOfDeath: z.string().min(1, "Date of death is required"),
  gender: z.enum(["Male", "Female"], { required_error: "Gender is required" }),
  causeOfDeath: z.string().min(1, "Cause of death is required"),
  placeOfDeath: z.string().min(1, "Place of death is required"),
  region: z.string().min(1, "Region is required"),
  town: z.string().min(1, "Town is required"),
  district: z.string().min(1, "District is required"),
  informantName: z.string().min(1, "Informant's name is required"),
  informantRelation: z.string().min(1, "Relationship to deceased is required"),
  informantContact: z.string().min(1, "Informant's contact is required"),
  documents: z.array(z.object({
    name: z.string(),
    type: z.string(),
    size: z.number(),
    url: z.string()
  })).min(3, "At least 3 documents are required").max(5, "Maximum 5 documents allowed"),
});

type DeathRegistrationData = z.infer<typeof deathRegistrationSchema>;

export default function DeathRegistration() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const form = useForm<DeathRegistrationData>({
    resolver: zodResolver(deathRegistrationSchema),
    defaultValues: {
      deceasedFirstName: "",
      deceasedLastName: "",
      dateOfBirth: "",
      dateOfDeath: "",
      gender: undefined,
      causeOfDeath: "",
      placeOfDeath: "",
      region: "",
      town: "",
      district: "",
      informantName: "",
      informantRelation: "",
      informantContact: "",
      documents: [],
    },
  });

  const createRegistrationMutation = useMutation({
    mutationFn: async (data: DeathRegistrationData) => {
      const response = await apiRequest("POST", "/api/registrations/death", data);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Registration saved",
        description: "Death registration has been saved successfully.",
      });
      setLocation(`/verification/death/${data.id}`);
    },
    onError: (error: Error) => {
      toast({
        title: "Registration failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: DeathRegistrationData) => {
    createRegistrationMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-4xl mx-auto py-6">
        <ProgressSteps currentStep={1} />

        <Card className="mt-8">
          <CardContent className="p-8">
            <h2 className="text-2xl font-bold text-ghana-dark mb-6">Death Registration Form</h2>
            
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Deceased Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="deceasedFirstName">Deceased's First Name</Label>
                  <Input
                    id="deceasedFirstName"
                    placeholder="Enter first name"
                    className="focus:ring-ghana-red focus:border-ghana-red"
                    {...form.register("deceasedFirstName")}
                  />
                  {form.formState.errors.deceasedFirstName && (
                    <p className="mt-1 text-sm text-red-600">{form.formState.errors.deceasedFirstName.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="deceasedLastName">Deceased's Last Name</Label>
                  <Input
                    id="deceasedLastName"
                    placeholder="Enter last name"
                    className="focus:ring-ghana-red focus:border-ghana-red"
                    {...form.register("deceasedLastName")}
                  />
                  {form.formState.errors.deceasedLastName && (
                    <p className="mt-1 text-sm text-red-600">{form.formState.errors.deceasedLastName.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                  <Label htmlFor="dateOfDeath">Date of Death</Label>
                  <Input
                    id="dateOfDeath"
                    type="date"
                    className="focus:ring-ghana-red focus:border-ghana-red"
                    {...form.register("dateOfDeath")}
                  />
                  {form.formState.errors.dateOfDeath && (
                    <p className="mt-1 text-sm text-red-600">{form.formState.errors.dateOfDeath.message}</p>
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
                <Label htmlFor="causeOfDeath">Cause of Death</Label>
                <Textarea
                  id="causeOfDeath"
                  placeholder="Enter cause of death"
                  className="focus:ring-ghana-red focus:border-ghana-red"
                  {...form.register("causeOfDeath")}
                />
                {form.formState.errors.causeOfDeath && (
                  <p className="mt-1 text-sm text-red-600">{form.formState.errors.causeOfDeath.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="placeOfDeath">Place of Death</Label>
                <Input
                  id="placeOfDeath"
                  placeholder="Enter place of death (hospital, home, etc.)"
                  className="focus:ring-ghana-red focus:border-ghana-red"
                  {...form.register("placeOfDeath")}
                />
                {form.formState.errors.placeOfDeath && (
                  <p className="mt-1 text-sm text-red-600">{form.formState.errors.placeOfDeath.message}</p>
                )}
              </div>

              {/* Location Information */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Death Location</h3>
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

              {/* Informant Information */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Informant Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <Label htmlFor="informantName">Informant's Full Name</Label>
                    <Input
                      id="informantName"
                      placeholder="Enter informant's name"
                      className="focus:ring-ghana-red focus:border-ghana-red"
                      {...form.register("informantName")}
                    />
                    {form.formState.errors.informantName && (
                      <p className="mt-1 text-sm text-red-600">{form.formState.errors.informantName.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="informantRelation">Relationship to Deceased</Label>
                    <Input
                      id="informantRelation"
                      placeholder="e.g., Son, Daughter, Spouse"
                      className="focus:ring-ghana-red focus:border-ghana-red"
                      {...form.register("informantRelation")}
                    />
                    {form.formState.errors.informantRelation && (
                      <p className="mt-1 text-sm text-red-600">{form.formState.errors.informantRelation.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="informantContact">Contact Number</Label>
                    <Input
                      id="informantContact"
                      placeholder="Enter phone number"
                      className="focus:ring-ghana-red focus:border-ghana-red"
                      {...form.register("informantContact")}
                    />
                    {form.formState.errors.informantContact && (
                      <p className="mt-1 text-sm text-red-600">{form.formState.errors.informantContact.message}</p>
                    )}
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
