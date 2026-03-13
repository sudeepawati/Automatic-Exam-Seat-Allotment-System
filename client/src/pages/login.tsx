import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginRequest } from "@shared/schema";
import { useLogin, useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { LogIn, ShieldCheck, GraduationCap, Users } from "lucide-react";
import { useLocation } from "wouter";
import { useEffect } from "react";

export default function Login({ params }: { params: { role: string } }) {
  const role = params.role as "admin" | "teacher" | "student";
  const loginMutation = useLogin();
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      setLocation(`/${user.role}`);
    }
  }, [user, setLocation]);

  // Validate role from URL
  if (!["admin", "teacher", "student"].includes(role)) {
    setLocation("/");
    return null;
  }

  const form = useForm<LoginRequest>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
      role: role,
    },
  });

  const onSubmit = (data: LoginRequest) => {
    loginMutation.mutate(data, {
      onSuccess: () => setLocation(`/${role}`),
    });
  };

  const getRoleConfig = () => {
    switch(role) {
      case "admin": return { title: "Admin Portal", icon: <ShieldCheck className="h-6 w-6 text-slate-700" />, color: "border-t-slate-800", bg: "bg-slate-100" };
      case "teacher": return { title: "Faculty Portal", icon: <GraduationCap className="h-6 w-6 text-indigo-500" />, color: "border-t-indigo-400", bg: "bg-indigo-50" };
      case "student": return { title: "Student Portal", icon: <Users className="h-6 w-6 text-blue-500" />, color: "border-t-blue-400", bg: "bg-blue-50" };
    }
  };

  const config = getRoleConfig();

  return (
    <div className="flex justify-center items-center min-h-[60vh]">
      <Card className={`w-full max-w-md shadow-xl border-t-4 ${config.color} animate-fade-in`}>
        <CardHeader className="space-y-1">
          <div className="flex justify-center mb-4">
            <div className={`p-3 rounded-full ${config.bg}`}>
              {config.icon}
            </div>
          </div>
          <CardTitle className="text-2xl text-center font-bold">{config.title}</CardTitle>
          <CardDescription className="text-center capitalize">
            Secure login for {role}s
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{role === 'student' ? 'Roll Number' : 'Username'}</FormLabel>
                    <FormControl>
                      <Input placeholder={`Enter your ${role === 'student' ? 'roll number' : 'username'}`} {...field} />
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
                      <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full mt-6" disabled={loginMutation.isPending}>
                {loginMutation.isPending ? "Authenticating..." : "Sign In"}
                {!loginMutation.isPending && <LogIn className="w-4 h-4 ml-2" />}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
