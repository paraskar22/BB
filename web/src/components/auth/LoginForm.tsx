
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { loginUser, ApiError } from "@/lib/api"; // Import ApiError
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

const formSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
});

export function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    try {
      const response = await loginUser(values);
      // Assuming API response structure for success might be { data: User, message: string }
      // or just User directly if no 'data' wrapper.
      const userData = response.data || response; 

      if (userData && userData.user_id && userData.email) {
        login({ user_id: userData.user_id, email: userData.email, username: userData.username || userData.email.split('@')[0] });
        toast({ title: "Login Successful", description: response.message || "Welcome back!" });
        router.push("/");
      } else {
        // This case might occur if the response structure is unexpected but not an HTTP error
        throw new Error(response.message || "Login failed. Invalid response from server.");
      }
    } catch (error: any) {
      let description = "An unexpected error occurred. Please try again.";
      if (error instanceof ApiError) {
        if (error.status === 401) {
          // Prefer API's message if specific, otherwise use a standard "Invalid credentials" message.
          // error.message from ApiError is already (error.data.message || `HTTP error! ...`)
          // error.data is the parsed JSON body from the API, e.g., {} or { message: "Specific reason" }
          if (error.data?.message && !error.message.startsWith("HTTP error! status:")) {
             description = error.data.message;
          } else {
            description = "Invalid email or password. Please try again.";
          }
        } else if (error.message) {
          description = error.message; // Use the message from ApiError for other statuses
        }
      } else if (error instanceof Error && error.message) { // For generic JS errors
        description = error.message;
      }
      
      toast({
        title: "Login Failed",
        description: description,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input placeholder="you@example.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <div className="relative">
                  <Input type={showPassword ? "text" : "password"} placeholder="••••••••" {...field} />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </Button>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" disabled={isLoading}>
          {isLoading ? "Logging in..." : "Login"}
        </Button>
      </form>
    </Form>
  );
}
