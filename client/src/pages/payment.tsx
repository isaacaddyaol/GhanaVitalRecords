import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Navbar } from "@/components/layout/navbar";
import { ProgressSteps } from "@/components/registration/progress-steps";
import { Smartphone, CreditCard, Building, Lock } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { CERTIFICATE_FEES, PAYMENT_METHODS } from "@/lib/mock-data";

const paymentSchema = z.object({
  paymentMethod: z.enum(["mobile_money", "card", "bank_transfer"], {
    required_error: "Please select a payment method",
  }),
  cardNumber: z.string().optional(),
  expiryDate: z.string().optional(),
  cvv: z.string().optional(),
  cardholderName: z.string().optional(),
  mobileNumber: z.string().optional(),
  bankAccount: z.string().optional(),
}).refine((data) => {
  if (data.paymentMethod === "card") {
    return data.cardNumber && data.expiryDate && data.cvv && data.cardholderName;
  }
  if (data.paymentMethod === "mobile_money") {
    return data.mobileNumber;
  }
  if (data.paymentMethod === "bank_transfer") {
    return data.bankAccount;
  }
  return true;
}, {
  message: "Please fill in all required payment details",
});

type PaymentFormData = z.infer<typeof paymentSchema>;

export default function Payment() {
  const [, setLocation] = useLocation();
  const { type, id } = useParams();
  const { toast } = useToast();
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>("");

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

  const form = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      paymentMethod: undefined,
      cardNumber: "",
      expiryDate: "",
      cvv: "",
      cardholderName: "",
      mobileNumber: "",
      bankAccount: "",
    },
  });

  const processPaymentMutation = useMutation({
    mutationFn: async (data: PaymentFormData) => {
      const response = await apiRequest("POST", "/api/payments/process", {
        registrationId: parseInt(id!),
        type,
        paymentMethod: data.paymentMethod,
        paymentDetails: data,
      });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        toast({
          title: "Payment successful",
          description: "Your payment has been processed successfully.",
        });
        setLocation(`/certificate/${type}/${id}`);
      } else {
        toast({
          title: "Payment failed",
          description: data.message,
          variant: "destructive",
        });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Payment failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: PaymentFormData) => {
    processPaymentMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-ghana-red"></div>
      </div>
    );
  }

  const fees = type === "birth" ? CERTIFICATE_FEES.birth : CERTIFICATE_FEES.death;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-4xl mx-auto py-6">
        <ProgressSteps currentStep={3} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
          {/* Payment Form */}
          <div className="lg:col-span-2">
            <Card>
              <CardContent className="p-8">
                <h2 className="text-2xl font-bold text-ghana-dark mb-6">Payment Information</h2>

                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  {/* Payment Methods */}
                  <div>
                    <Label className="text-base font-medium mb-4 block">Payment Method</Label>
                    <RadioGroup
                      value={selectedPaymentMethod}
                      onValueChange={(value) => {
                        setSelectedPaymentMethod(value);
                        form.setValue("paymentMethod", value as any);
                      }}
                      className="grid grid-cols-1 md:grid-cols-3 gap-4"
                    >
                      {PAYMENT_METHODS.map((method) => (
                        <div key={method.id}>
                          <RadioGroupItem value={method.id} id={method.id} className="sr-only" />
                          <Label
                            htmlFor={method.id}
                            className={`p-4 border-2 rounded-lg cursor-pointer hover:border-ghana-red transition-colors block ${
                              selectedPaymentMethod === method.id ? "border-ghana-red bg-red-50" : "border-gray-200"
                            }`}
                          >
                            <div className="text-center">
                              {method.id === "mobile_money" && <Smartphone className="h-6 w-6 text-ghana-red mx-auto mb-2" />}
                              {method.id === "card" && <CreditCard className="h-6 w-6 text-ghana-red mx-auto mb-2" />}
                              {method.id === "bank_transfer" && <Building className="h-6 w-6 text-ghana-red mx-auto mb-2" />}
                              <p className="font-medium">{method.name}</p>
                              <p className="text-xs text-gray-600 mt-1">{method.description}</p>
                            </div>
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                    {form.formState.errors.paymentMethod && (
                      <p className="mt-2 text-sm text-red-600">{form.formState.errors.paymentMethod.message}</p>
                    )}
                  </div>

                  {/* Payment Details Based on Method */}
                  {selectedPaymentMethod === "card" && (
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="cardNumber">Card Number</Label>
                        <Input
                          id="cardNumber"
                          placeholder="1234 5678 9012 3456"
                          className="focus:ring-ghana-red focus:border-ghana-red"
                          {...form.register("cardNumber")}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="expiryDate">Expiry Date</Label>
                          <Input
                            id="expiryDate"
                            placeholder="MM/YY"
                            className="focus:ring-ghana-red focus:border-ghana-red"
                            {...form.register("expiryDate")}
                          />
                        </div>
                        <div>
                          <Label htmlFor="cvv">CVV</Label>
                          <Input
                            id="cvv"
                            placeholder="123"
                            className="focus:ring-ghana-red focus:border-ghana-red"
                            {...form.register("cvv")}
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="cardholderName">Cardholder Name</Label>
                        <Input
                          id="cardholderName"
                          placeholder="John Doe"
                          className="focus:ring-ghana-red focus:border-ghana-red"
                          {...form.register("cardholderName")}
                        />
                      </div>
                    </div>
                  )}

                  {selectedPaymentMethod === "mobile_money" && (
                    <div>
                      <Label htmlFor="mobileNumber">Mobile Number</Label>
                      <Input
                        id="mobileNumber"
                        placeholder="e.g., 0244123456"
                        className="focus:ring-ghana-red focus:border-ghana-red"
                        {...form.register("mobileNumber")}
                      />
                    </div>
                  )}

                  {selectedPaymentMethod === "bank_transfer" && (
                    <div>
                      <Label htmlFor="bankAccount">Bank Account Number</Label>
                      <Input
                        id="bankAccount"
                        placeholder="Enter your account number"
                        className="focus:ring-ghana-red focus:border-ghana-red"
                        {...form.register("bankAccount")}
                      />
                    </div>
                  )}

                  <Button
                    type="submit"
                    className="w-full btn-ghana py-3 mt-6"
                    disabled={processPaymentMutation.isPending}
                  >
                    {processPaymentMutation.isPending ? "Processing Payment..." : "Complete Payment"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div>
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h3>

                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">
                      {type === "birth" ? "Birth Certificate" : "Death Certificate"}
                    </span>
                    <span className="font-medium">GHS {fees.baseAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Processing Fee</span>
                    <span className="font-medium">GHS {fees.processingFee.toFixed(2)}</span>
                  </div>
                  <div className="border-t pt-3">
                    <div className="flex justify-between">
                      <span className="font-semibold text-lg">Total</span>
                      <span className="font-bold text-lg text-ghana-red">GHS {fees.total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 text-xs text-gray-500 text-center">
                  <Lock className="h-4 w-4 inline mr-1" />
                  Your payment information is secure and encrypted
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}