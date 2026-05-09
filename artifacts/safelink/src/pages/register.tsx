import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { useRegister } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export default function Register() {
  const registerMutation = useRegister();
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const onSubmit = (data: z.infer<typeof schema>) => {
    registerMutation.mutate({ data }, {
      onSuccess: (res) => {
        login(res.token);
        setLocation("/dashboard");
      },
      onError: (err: any) => {
        toast({
          title: "Registration Failed",
          description: err?.message || "Could not create account",
          variant: "destructive",
        });
      }
    });
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <Link href="/">
            <div className="w-16 h-16 bg-primary/10 rounded-xl border border-primary/20 flex items-center justify-center mb-6 cursor-pointer">
              <Shield className="h-8 w-8 text-primary" />
            </div>
          </Link>
          <h1 className="text-2xl font-bold font-mono tracking-tight uppercase">New Operator</h1>
          <p className="text-muted-foreground text-sm mt-2 font-mono">Establish credentials</p>
        </div>

        <div className="bg-card border border-border p-8 rounded-lg shadow-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 relative z-10">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <Label className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Designation (Name)</Label>
                    <FormControl>
                      <Input placeholder="John Doe" className="font-mono bg-background/50 border-border/50 focus-visible:ring-primary/50" {...field} />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <Label className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Comms Link (Email)</Label>
                    <FormControl>
                      <Input placeholder="operator@safelink.ia" className="font-mono bg-background/50 border-border/50 focus-visible:ring-primary/50" {...field} />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <Label className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Clearance Code</Label>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" className="font-mono bg-background/50 border-border/50 focus-visible:ring-primary/50" {...field} />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              <Button type="submit" className="w-full font-mono text-sm tracking-widest" disabled={registerMutation.isPending}>
                {registerMutation.isPending ? "GENERATING..." : "ESTABLISH LINK"}
              </Button>
            </form>
          </Form>
        </div>

        <p className="text-center mt-6 text-sm text-muted-foreground font-mono">
          ALREADY HAVE CLEARANCE? <br/>
          <Link href="/login" className="text-primary hover:underline">RETURN TO LOGIN</Link>
        </p>
      </div>
    </div>
  );
}
