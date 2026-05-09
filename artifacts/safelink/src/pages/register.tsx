import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Shield, User, Mail, Lock, ArrowRight, ShieldPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { useRegister } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

const schema = z.object({
  name: z.string().min(1, "O nome é obrigatório"),
  email: z.string().email("Endereço de e-mail inválido"),
  password: z.string().min(8, "A senha deve ter pelo menos 8 caracteres"),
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
          title: "Falha no Registro",
          description: err?.message || "Não foi possível criar a conta",
          variant: "destructive",
        });
      }
    });
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background grid */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        {/* Scanline effect */}
        <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden">
          <motion.div 
            animate={{ y: ["0%", "100%"] }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            className="w-full h-[2px] bg-primary/20 shadow-[0_0_15px_rgba(var(--primary),0.5)] opacity-20"
          />
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="flex flex-col items-center mb-8">
          <Link href="/">
            <motion.div 
              whileHover={{ scale: 1.05, rotate: -5 }}
              className="w-20 h-20 bg-primary/10 rounded-2xl border border-primary/20 flex items-center justify-center mb-6 cursor-pointer shadow-[0_0_20px_rgba(var(--primary),0.1)] group"
            >
              <Shield className="h-10 w-10 text-primary transition-transform group-hover:scale-110" />
            </motion.div>
          </Link>
          <h1 className="text-3xl font-bold font-mono tracking-tighter uppercase bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
            Novo Operador
          </h1>
          <p className="text-muted-foreground text-sm mt-2 font-mono tracking-widest uppercase opacity-60">Estabeleça suas credenciais</p>
        </div>

        <div className="bg-card/50 border border-primary/20 p-8 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] backdrop-blur-xl relative group">
          {/* Glowing border effect */}
          <div className="absolute -inset-[1px] bg-gradient-to-r from-primary/50 via-primary/10 to-primary/50 rounded-2xl opacity-50 group-hover:opacity-100 transition-opacity blur-[1px]" />
          
          <div className="relative bg-card rounded-xl p-1">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 relative z-10">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center justify-between">
                        <Label className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-bold">Designação (Nome)</Label>
                        <User className="h-3 w-3 text-primary/40" />
                      </div>
                      <FormControl>
                        <Input 
                          placeholder="Nome Completo" 
                          className="font-mono bg-background/50 border-primary/10 focus-visible:ring-primary/30 h-11 transition-all hover:border-primary/30" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage className="text-[10px] font-mono" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center justify-between">
                        <Label className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-bold">Link de Comms (E-mail)</Label>
                        <Mail className="h-3 w-3 text-primary/40" />
                      </div>
                      <FormControl>
                        <Input 
                          placeholder="operador@safelink.ia" 
                          className="font-mono bg-background/50 border-primary/10 focus-visible:ring-primary/30 h-11 transition-all hover:border-primary/30" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage className="text-[10px] font-mono" />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center justify-between">
                        <Label className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-bold">Código de Acesso</Label>
                        <Lock className="h-3 w-3 text-primary/40" />
                      </div>
                      <FormControl>
                        <Input 
                          type="password" 
                          placeholder="••••••••" 
                          className="font-mono bg-background/50 border-primary/10 focus-visible:ring-primary/30 h-11 transition-all hover:border-primary/30" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage className="text-[10px] font-mono" />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  className="w-full font-mono text-xs tracking-[0.2em] h-12 bg-primary hover:bg-primary/90 transition-all shadow-[0_0_20px_rgba(var(--primary),0.2)] group mt-2" 
                  disabled={registerMutation.isPending}
                >
                  {registerMutation.isPending ? (
                    <span className="flex items-center gap-2">
                      <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="w-4 h-4 border-2 border-background/30 border-t-background rounded-full"
                      />
                      PROCESSANDO...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      CRIAR CONTA <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  )}
                </Button>
              </form>
            </Form>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center gap-4">
          <p className="text-center text-[10px] text-muted-foreground font-mono tracking-widest uppercase opacity-40">
            REGISTRO DE NOVO OPERADOR SUJEITO A PROTOCOLO.
          </p>
          <Link href="/login">
            <Button variant="link" className="text-xs font-mono tracking-widest text-primary hover:text-primary/80 uppercase group">
              JÁ POSSUI CREDENCIAIS? ENTRAR
              <ShieldPlus className="h-4 w-4 ml-2 opacity-0 group-hover:opacity-100 transition-opacity" />
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
