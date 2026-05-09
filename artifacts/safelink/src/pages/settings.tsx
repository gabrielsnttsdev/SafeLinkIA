import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Settings as SettingsIcon, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { useUpdateUserProfile, getGetMeQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

const schema = z.object({
  name: z.string().min(1, "Name cannot be empty"),
});

export default function Settings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const updateMutation = useUpdateUserProfile();

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { name: user?.name || "" },
  });

  const onSubmit = (data: z.infer<typeof schema>) => {
    updateMutation.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "Configuration Updated", description: "Operator profile saved successfully." });
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to update configuration.", variant: "destructive" });
      }
    });
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-mono uppercase tracking-tight flex items-center gap-2">
          <SettingsIcon className="h-8 w-8 text-primary" />
          System Configuration
        </h1>
        <p className="text-muted-foreground font-mono text-sm">Manage operator profile and system preferences.</p>
      </div>

      <Card className="border-primary/20 bg-card/50">
        <CardHeader>
          <CardTitle className="text-sm font-mono uppercase tracking-widest flex items-center gap-2">
            <User className="h-4 w-4" /> Operator Profile
          </CardTitle>
          <CardDescription className="font-mono text-xs">Update your identification parameters.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6 space-y-2">
            <div>
              <Label className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Comms Link (Email)</Label>
              <div className="font-mono text-sm mt-1 p-2 bg-background/50 rounded border border-border/50 text-muted-foreground select-none">
                {user?.email}
              </div>
              <p className="text-[10px] text-muted-foreground mt-1 font-mono">Immutable parameter.</p>
            </div>
            
            <div>
              <Label className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Clearance Level</Label>
              <div className="font-mono text-sm mt-1 p-2 bg-background/50 rounded border border-border/50 text-primary font-bold uppercase">
                {user?.role}
              </div>
            </div>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <Label className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Designation (Name)</Label>
                    <FormControl>
                      <Input className="font-mono bg-background/50 border-border/50 focus-visible:ring-primary/50" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" className="font-mono text-sm tracking-widest" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? "WRITING TO DB..." : "UPDATE PARAMETERS"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
