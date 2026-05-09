import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { 
  Settings as SettingsIcon, 
  User, 
  Camera, 
  Shield, 
  Lock, 
  CheckCircle2, 
  Calendar, 
  Mail,
  Loader2
} from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel,
  FormMessage 
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { 
  useUpdateUserProfile, 
  useUpdateAvatar, 
  useChangePassword,
  getGetMeQueryKey 
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

const profileSchema = z.object({
  name: z.string().min(1, "O nome não pode estar vazio"),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Senha atual é obrigatória"),
  newPassword: z.string().min(8, "A nova senha deve ter pelo menos 8 caracteres"),
  confirmPassword: z.string().min(8, "A confirmação deve ter pelo menos 8 caracteres"),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "As senhas não coincidem",
  path: ["confirmPassword"],
});

export default function Settings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const updateProfileMutation = useUpdateUserProfile();
  const updateAvatarMutation = useUpdateAvatar();
  const changePasswordMutation = useChangePassword();

  const profileForm = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name || "" },
  });

  const passwordForm = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onProfileSubmit = (data: z.infer<typeof profileSchema>) => {
    updateProfileMutation.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "Perfil atualizado", description: "As informações do operador foram salvas com sucesso." });
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
      },
      onError: () => {
        toast({ title: "Erro", description: "Falha ao atualizar o perfil.", variant: "destructive" });
      }
    });
  };

  const onPasswordSubmit = (data: z.infer<typeof passwordSchema>) => {
    changePasswordMutation.mutate({ 
      data: { 
        currentPassword: data.currentPassword, 
        newPassword: data.newPassword 
      } 
    }, {
      onSuccess: () => {
        toast({ title: "Senha alterada", description: "Sua senha foi atualizada com sucesso." });
        passwordForm.reset();
      },
      onError: (error: any) => {
        const message = error?.response?.status === 401 ? "Senha atual incorreta" : "Falha ao alterar a senha";
        toast({ title: "Erro", description: message, variant: "destructive" });
      }
    });
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast({ title: "Arquivo muito grande", description: "A imagem deve ter no máximo 2MB.", variant: "destructive" });
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        updateAvatarMutation.mutate({ data: { avatarBase64: base64String } }, {
          onSuccess: () => {
            toast({ title: "Foto atualizada", description: "Sua foto de perfil foi atualizada com sucesso!" });
            queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
          },
          onError: () => {
            toast({ title: "Erro", description: "Falha ao enviar a imagem.", variant: "destructive" });
          }
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const getInitials = (name: string) => {
    if (!name) return "??";
    const parts = name.split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8">
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="space-y-2"
      >
        <h1 className="text-3xl font-bold font-mono uppercase tracking-tight flex items-center gap-2">
          <SettingsIcon className="h-8 w-8 text-primary animate-pulse" />
          Configurações do Perfil
        </h1>
        <p className="text-muted-foreground font-mono text-sm">Gerencie suas informações pessoais e preferências de segurança</p>
      </motion.div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
      >
        {/* SECTION 2 - Avatar Upload Card */}
        <motion.div variants={itemVariants}>
          <Card className="border-primary/20 bg-card/50 h-full">
            <CardHeader>
              <CardTitle className="text-sm font-mono uppercase tracking-widest flex items-center gap-2">
                <Camera className="h-4 w-4" /> Foto de Perfil
              </CardTitle>
              <CardDescription className="font-mono text-xs">Sua identificação visual no sistema</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center py-6">
              <div 
                className="relative group cursor-pointer"
                onClick={handleAvatarClick}
              >
                <div className="w-24 h-24 rounded-full border-2 border-primary/30 flex items-center justify-center overflow-hidden bg-background shadow-[0_0_20px_rgba(var(--primary-rgb),0.1)] group-hover:border-primary transition-all duration-300">
                  {updateAvatarMutation.isPending ? (
                    <Loader2 className="h-8 w-8 text-primary animate-spin" />
                  ) : user?.avatarBase64 ? (
                    <img src={user.avatarBase64} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-2xl font-mono font-bold text-primary">{getInitials(user?.name || "")}</span>
                  )}
                </div>
                <div className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <Camera className="h-6 w-6 text-white" />
                </div>
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={handleFileChange} 
              />
              <p className="mt-4 text-[10px] text-muted-foreground font-mono uppercase tracking-tighter">Clique para alterar (JPG/PNG, Max 2MB)</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* SECTION 5 - Account Stats Card */}
        <motion.div variants={itemVariants}>
          <Card className="border-primary/20 bg-card/50 h-full">
            <CardHeader>
              <CardTitle className="text-sm font-mono uppercase tracking-widest flex items-center gap-2">
                <Shield className="h-4 w-4" /> Estatísticas da Conta
              </CardTitle>
              <CardDescription className="font-mono text-xs">Dados de acesso e privilégios</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4">
                <div className="flex items-center gap-3 p-3 bg-background/30 rounded border border-border/50">
                  <Calendar className="h-4 w-4 text-primary" />
                  <div>
                    <p className="text-[10px] text-muted-foreground font-mono uppercase">Membro desde</p>
                    <p className="text-sm font-mono">{user?.createdAt ? format(new Date(user.createdAt), "dd/MM/yyyy") : "---"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-background/30 rounded border border-border/50">
                  <Shield className="h-4 w-4 text-primary" />
                  <div>
                    <p className="text-[10px] text-muted-foreground font-mono uppercase">Função</p>
                    <p className="text-sm font-mono uppercase">{user?.role === 'admin' ? "Administrador" : "Usuário"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-background/30 rounded border border-border/50">
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                  <div>
                    <p className="text-[10px] text-muted-foreground font-mono uppercase">Status</p>
                    <p className="text-sm font-mono text-green-500">Ativo</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-background/30 rounded border border-border/50">
                  <Mail className="h-4 w-4 text-primary" />
                  <div>
                    <p className="text-[10px] text-muted-foreground font-mono uppercase">E-mail</p>
                    <p className="text-sm font-mono truncate">{user?.email}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* SECTION 3 - Personal Info Card */}
        <motion.div variants={itemVariants} className="md:col-span-2">
          <Card className="border-primary/20 bg-card/50">
            <CardHeader>
              <CardTitle className="text-sm font-mono uppercase tracking-widest flex items-center gap-2">
                <User className="h-4 w-4" /> Informações Pessoais
              </CardTitle>
              <CardDescription className="font-mono text-xs">Atualize sua designação oficial no sistema</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...profileForm}>
                <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={profileForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Nome do Operador</FormLabel>
                          <FormControl>
                            <Input className="font-mono bg-background/50 border-border/50 focus-visible:ring-primary/50" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="space-y-2">
                      <Label className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Cargo / Função</Label>
                      <div className="font-mono text-sm h-10 flex items-center px-3 bg-background/30 rounded border border-border/30 text-muted-foreground cursor-not-allowed uppercase">
                        {user?.role === 'admin' ? "Administrador de Sistemas" : "Operador de Segurança"}
                      </div>
                    </div>
                  </div>

                  <Button type="submit" className="font-mono text-sm tracking-widest" disabled={updateProfileMutation.isPending}>
                    {updateProfileMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        SALVANDO...
                      </>
                    ) : "SALVAR ALTERAÇÕES"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </motion.div>

        {/* SECTION 4 - Change Password Card */}
        <motion.div variants={itemVariants} className="md:col-span-2">
          <Card className="border-primary/20 bg-card/50">
            <CardHeader>
              <CardTitle className="text-sm font-mono uppercase tracking-widest flex items-center gap-2">
                <Lock className="h-4 w-4" /> Alterar Senha
              </CardTitle>
              <CardDescription className="font-mono text-xs">Mantenha sua conta segura com uma senha forte</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...passwordForm}>
                <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <FormField
                      control={passwordForm.control}
                      name="currentPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Senha Atual</FormLabel>
                          <FormControl>
                            <Input type="password" title="Senha Atual" className="font-mono bg-background/50 border-border/50 focus-visible:ring-primary/50" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={passwordForm.control}
                      name="newPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Nova Senha</FormLabel>
                          <FormControl>
                            <Input type="password" title="Nova Senha" className="font-mono bg-background/50 border-border/50 focus-visible:ring-primary/50" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={passwordForm.control}
                      name="confirmPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Confirmar Nova Senha</FormLabel>
                          <FormControl>
                            <Input type="password" title="Confirmar Nova Senha" className="font-mono bg-background/50 border-border/50 focus-visible:ring-primary/50" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <Button type="submit" className="font-mono text-sm tracking-widest" variant="outline" disabled={changePasswordMutation.isPending}>
                    {changePasswordMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ATUALIZANDO...
                      </>
                    ) : "ALTERAR SENHA"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </div>
  );
}
