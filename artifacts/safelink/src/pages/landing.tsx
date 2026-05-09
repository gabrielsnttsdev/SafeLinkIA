import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Shield, Lock, FileSearch, Fingerprint, Activity, CheckCircle2, Zap, Target } from "lucide-react";
import heroImg from "@/assets/hero-cyber.png";
import { motion } from "framer-motion";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants: any = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-primary/30">
      <style>{`
        @keyframes gradient-bg {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient-bg 15s ease infinite;
        }
      `}</style>
      
      <header className="fixed top-0 w-full border-b border-border/50 bg-background/80 backdrop-blur-md z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary font-mono font-bold text-xl tracking-tight">
            <Shield className="h-6 w-6" />
            <span>SafeLink IA</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost" className="font-mono text-xs tracking-wider">ENTRAR</Button>
            </Link>
            <Link href="/register">
              <Button className="font-mono text-xs tracking-wider border-primary/50 text-primary hover:bg-primary/20 bg-primary/10">CADASTRE-SE</Button>
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img src={heroImg} alt="Cybersecurity Visualization" className="w-full h-full object-cover opacity-20 mask-image:linear-gradient(to_bottom,black,transparent)" />
            <div className="absolute inset-0 bg-gradient-to-b from-background/10 via-background to-background" />
            <div className="absolute inset-0 animate-gradient opacity-30 bg-gradient-to-br from-primary/10 via-background to-chart-1/10" />
          </div>
          
          <div className="container mx-auto px-4 relative z-10">
            <motion.div 
              className="max-w-4xl mx-auto text-center"
              initial="hidden"
              animate="visible"
              variants={containerVariants}
            >
              <motion.div 
                variants={itemVariants}
                className="inline-flex items-center justify-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-mono uppercase tracking-widest mb-8"
              >
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(var(--primary),0.8)]" />
                Inteligência de Ameaças Ativa
              </motion.div>
              <motion.h1 
                variants={itemVariants}
                className="text-5xl lg:text-7xl font-bold tracking-tighter mb-6 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/70"
              >
                Interceptar Ameaças Antes que Executem.
              </motion.h1>
              <motion.p 
                variants={itemVariants}
                className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto font-mono leading-relaxed"
              >
                Redes neurais avançadas para análise de texto, scanner de links, forense de imagens e detecção de deepfake. Comando total da sua segurança digital.
              </motion.p>
              <motion.div 
                variants={itemVariants}
                className="flex flex-col sm:flex-row items-center justify-center gap-4"
              >
                <Link href="/register">
                  <Button size="lg" className="w-full sm:w-auto font-mono text-sm tracking-widest bg-primary text-primary-foreground hover:bg-primary/90 h-14 px-10 shadow-[0_0_20px_rgba(var(--primary),0.3)]">
                    INICIAR DEFESAS
                  </Button>
                </Link>
                <Link href="/login">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto font-mono text-sm tracking-widest h-14 px-10 border-primary/20 hover:bg-primary/10 backdrop-blur-sm">
                    ACESSAR TERMINAL
                  </Button>
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-12 border-y border-border/50 bg-background/50 relative overflow-hidden">
          <div className="container mx-auto px-4 relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
              <div className="space-y-2">
                <p className="text-4xl font-bold text-primary font-mono drop-shadow-[0_0_10px_rgba(var(--primary),0.3)]">10.000+</p>
                <p className="text-sm text-muted-foreground font-mono uppercase tracking-widest">Ameaças Detectadas</p>
              </div>
              <div className="space-y-2 border-x border-border/50">
                <p className="text-4xl font-bold text-primary font-mono drop-shadow-[0_0_10px_rgba(var(--primary),0.3)]">99.9%</p>
                <p className="text-sm text-muted-foreground font-mono uppercase tracking-widest">Precisão de IA</p>
              </div>
              <div className="space-y-2">
                <p className="text-4xl font-bold text-primary font-mono drop-shadow-[0_0_10px_rgba(var(--primary),0.3)]">50ms</p>
                <p className="text-sm text-muted-foreground font-mono uppercase tracking-widest">Tempo de Resposta</p>
              </div>
            </div>
          </div>
        </section>

        {/* Features Matrix */}
        <section className="py-24 relative overflow-hidden">
          <div className="container mx-auto px-4 relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <FeatureCard 
                icon={FileSearch}
                title="Análise de Texto"
                description="Detecte engenharia social, phishing e padrões de golpe em SMS, e-mails e mensagens usando NLP avançado."
                index={0}
              />
              <FeatureCard 
                icon={Lock}
                title="Scanner de Links"
                description="Analise URLs em busca de payloads maliciosos, cadeias de redirecionamento e assinaturas de ameaças conhecidas."
                index={1}
              />
              <FeatureCard 
                icon={Fingerprint}
                title="Forense de Imagens"
                description="Detecte manipulação, esteganografia e anomalias de EXIF em imagens usando análise de nível de pixel."
                index={2}
              />
              <FeatureCard 
                icon={Activity}
                title="Detector de Deepfake"
                description="Identifique conteúdo de áudio e vídeo gerado por IA com análise espectral e temporal de última geração."
                index={3}
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/50 py-12 bg-card/30">
        <div className="container mx-auto px-4 text-center text-muted-foreground font-mono text-sm">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Shield className="h-5 w-5 text-primary" />
            <span className="text-primary font-bold text-lg tracking-tighter">SafeLink IA</span>
          </div>
          <p className="tracking-widest opacity-60">SISTEMA ONLINE. PROTOCOLOS ATIVOS.</p>
          <p className="mt-4 text-[10px] opacity-40 uppercase">© 2024 Protocolo de Defesa SafeLink - Todos os direitos reservados</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description, index }: { icon: any, title: string, description: string, index: number }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ scale: 1.02, y: -5 }}
      className="p-8 rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm hover:border-primary/50 hover:shadow-[0_0_30px_rgba(var(--primary),0.1)] transition-all duration-300 group relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
        <Icon className="h-24 w-24" />
      </div>
      <div className="w-14 h-14 rounded-lg bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors shadow-[inset_0_0_10px_rgba(var(--primary),0.1)]">
        <Icon className="h-7 w-7 text-primary transition-transform duration-500 group-hover:rotate-12" />
      </div>
      <h3 className="text-xl font-bold mb-3 font-mono tracking-tight group-hover:text-primary transition-colors">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed font-sans">
        {description}
      </p>
      <div className="mt-6 flex items-center gap-2 text-[10px] font-mono text-primary opacity-0 group-hover:opacity-100 transition-opacity uppercase tracking-widest">
        <span>Ativar Módulo</span>
        <Zap className="h-3 w-3 fill-primary" />
      </div>
    </motion.div>
  );
}
