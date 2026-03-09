import { motion } from "framer-motion";
import { Shield, FileText, MapPin, BarChart3, Siren, MessageSquare, ArrowRight, CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";

const features = [
  { icon: FileText, title: "File Complaints Online", desc: "Submit and track police complaints digitally with real-time status updates." },
  { icon: MapPin, title: "Crime Heatmap", desc: "Interactive maps showing crime hotspots and nearby police stations." },
  { icon: BarChart3, title: "Smart Analytics", desc: "AI-powered crime analytics and predictive policing dashboards." },
  { icon: Siren, title: "Emergency SOS", desc: "One-tap emergency button with GPS location sharing." },
  { icon: MessageSquare, title: "Secure Chat", desc: "Direct communication channel with assigned police officers." },
  { icon: Shield, title: "AI Investigation", desc: "Automated complaint categorization and suspect matching." },
];


export default function Landing() {
  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/60 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/20">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <span className="font-display text-xl font-bold text-foreground">CrimeGuard</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/officer-login" className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Officer Portal
            </Link>
            <Link to="/login" className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Login
            </Link>
            <Link to="/login" className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-6">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,hsl(192_91%_52%/0.08),transparent_60%)]" />
        <div className="absolute top-20 left-1/4 h-72 w-72 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute top-40 right-1/4 h-72 w-72 rounded-full bg-secondary/5 blur-3xl" />

        <div className="relative mx-auto max-w-5xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="mb-6" />
            <h1 className="text-5xl md:text-7xl font-display font-bold leading-tight text-foreground">
              Smart Police
              <br />
              <span className="gradient-text">Crime Management</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              A next-generation digital policing platform for citizens, officers, and investigators.
              File complaints, track cases, and access real-time crime analytics.
            </p>
            <div className="mt-10 flex items-center justify-center gap-4">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-8 py-3.5 text-base font-semibold text-primary-foreground hover:bg-primary/90 transition-all glow-primary"
              >
                File a Complaint <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>


      {/* Features */}
      <section className="py-24 px-6">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground">Platform Features</h2>
            <p className="mt-4 text-muted-foreground max-w-xl mx-auto">Everything you need for modern digital policing, all in one platform.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="glass-card rounded-xl p-6 hover:border-primary/20 transition-all duration-300 group"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary/20 transition-colors">
                  <f.icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-foreground">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="mx-auto max-w-4xl glass-card rounded-2xl p-12 text-center gradient-border">
          <h2 className="text-3xl font-display font-bold text-foreground">Ready to Transform Policing?</h2>
          <p className="mt-4 text-muted-foreground max-w-lg mx-auto">Join hundreds of police departments already using CrimeGuard for smarter, faster, and more transparent law enforcement.</p>
          <Link
            to="/login"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-primary px-8 py-3.5 text-base font-semibold text-primary-foreground hover:bg-primary/90 transition-all glow-primary"
          >
            Get Started Now <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-6">
        <div className="mx-auto max-w-6xl flex items-center justify-between">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Shield className="h-5 w-5 text-primary" />
            <span className="font-display font-semibold">CrimeGuard</span>
          </div>
          <p className="text-sm text-muted-foreground">© 2026 CrimeGuard. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
