import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Shield, Lock, FileSearch, Fingerprint, Activity } from "lucide-react";
import heroImg from "@/assets/hero-cyber.png";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-primary/30">
      <header className="fixed top-0 w-full border-b border-border/50 bg-background/80 backdrop-blur-md z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary font-mono font-bold text-xl tracking-tight">
            <Shield className="h-6 w-6" />
            <span>SafeLink IA</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost" className="font-mono text-xs tracking-wider">LOGIN</Button>
            </Link>
            <Link href="/register">
              <Button className="font-mono text-xs tracking-wider border-primary/50 text-primary hover:bg-primary/20 bg-primary/10">DEPLOY</Button>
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
          </div>
          
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-4xl mx-auto text-center">
              <div className="inline-flex items-center justify-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-mono uppercase tracking-widest mb-8">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                Active Threat Intelligence
              </div>
              <h1 className="text-5xl lg:text-7xl font-bold tracking-tighter mb-6">
                Intercept Threats Before They Execute.
              </h1>
              <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto font-mono">
                Advanced neural networks for real-time text analysis, link scanning, image forensics, and deepfake detection. Command your digital security.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/register">
                  <Button size="lg" className="w-full sm:w-auto font-mono text-sm tracking-widest bg-primary text-primary-foreground hover:bg-primary/90 h-12 px-8">
                    INITIALIZE DEFENSES
                  </Button>
                </Link>
                <Link href="/login">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto font-mono text-sm tracking-widest h-12 px-8 border-primary/20 hover:bg-primary/10">
                    ACCESS TERMINAL
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Features Matrix */}
        <section className="py-24 bg-card/50 border-y border-border">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <FeatureCard 
                icon={FileSearch}
                title="Text Analysis"
                description="Detect social engineering, phishing, and scam patterns in SMS, emails, and messages using advanced NLP."
              />
              <FeatureCard 
                icon={Link}
                title="Link Scanning"
                description="Analyze URLs for malicious payloads, redirect chains, and known threat signatures before you click."
              />
              <FeatureCard 
                icon={Fingerprint}
                title="Image Forensics"
                description="Detect manipulation, steganography, and EXIF anomalies in images using pixel-level analysis."
              />
              <FeatureCard 
                icon={Activity}
                title="Deepfake Detection"
                description="Identify AI-generated audio and video content with state-of-the-art spectral and temporal analysis."
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-12">
        <div className="container mx-auto px-4 text-center text-muted-foreground font-mono text-sm">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Shield className="h-4 w-4 text-primary" />
            <span className="text-primary font-bold">SafeLink IA</span>
          </div>
          <p>SYSTEM ONLINE. PROTOCOLS ACTIVE.</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description }: { icon: any, title: string, description: string }) {
  return (
    <div className="p-6 rounded-lg border border-border bg-background hover:border-primary/50 transition-colors group">
      <div className="w-12 h-12 rounded bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
        <Icon className="h-6 w-6 text-primary" />
      </div>
      <h3 className="text-lg font-bold mb-2 font-mono">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">
        {description}
      </p>
    </div>
  );
}
