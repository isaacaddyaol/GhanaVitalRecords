import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { IdCard } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";

const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
  role: z.enum(["registrar", "administrator"], { required_error: "Please select a role" }),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const { login, isLoggingIn } = useAuth();
  
  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
      role: undefined,
    },
  });

  const onSubmit = (data: LoginFormData) => {
    login(data, {
      onSuccess: (response: any) => {
        if (response.user.role === "administrator") {
          setLocation("/admin/dashboard");
        } else {
          setLocation("/registrar/dashboard");
        }
      },
    });
  };

  return (
    <div className="min-h-screen flex">
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:flex-none lg:px-20 xl:px-24">
        <div className="mx-auto w-full max-w-sm lg:w-96">
          <div className="text-center mb-8">
            <div className="mx-auto h-20 w-20 mb-4 flex items-center justify-center">
              <img 
                src="https://bdr.gov.gh/storage/2018/10/coa-logo-web-1.png" 
                alt="Ghana Coat of Arms" 
                className="h-full w-full object-contain"
              />
            </div>
            <h2 className="text-3xl font-bold text-ghana-dark">Ghana Vital Records</h2>
            <p className="mt-2 text-sm text-gray-600">Registration Management System</p>
          </div>

          <Card className="shadow-xl">
            <CardContent className="p-6">
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div>
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    type="text"
                    placeholder="Enter your username"
                    className="focus:ring-ghana-red focus:border-ghana-red"
                    {...form.register("username")}
                  />
                  {form.formState.errors.username && (
                    <p className="mt-1 text-sm text-red-600">{form.formState.errors.username.message}</p>
                  )}
                </div>
                
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    className="focus:ring-ghana-red focus:border-ghana-red"
                    {...form.register("password")}
                  />
                  {form.formState.errors.password && (
                    <p className="mt-1 text-sm text-red-600">{form.formState.errors.password.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="role">User Type</Label>
                  <Select onValueChange={(value) => form.setValue("role", value as "registrar" | "administrator")}>
                    <SelectTrigger className="focus:ring-ghana-red focus:border-ghana-red">
                      <SelectValue placeholder="Select user type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="registrar">Registrar</SelectItem>
                      <SelectItem value="administrator">Administrator</SelectItem>
                    </SelectContent>
                  </Select>
                  {form.formState.errors.role && (
                    <p className="mt-1 text-sm text-red-600">{form.formState.errors.role.message}</p>
                  )}
                </div>

                <Button type="submit" className="w-full btn-ghana" disabled={isLoggingIn}>
                  {isLoggingIn ? "Signing In..." : "Sign In"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
      
      <div className="hidden lg:block relative w-0 flex-1">
        <img 
          className="absolute inset-0 h-full w-full object-cover" 
          src="https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080" 
          alt="Ghana Parliament House"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ghana-red/20 via-ghana-gold/20 to-ghana-green/20"></div>
      </div>
    </div>
  );
}
