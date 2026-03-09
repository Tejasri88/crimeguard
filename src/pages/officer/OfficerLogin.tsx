import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Shield, Mail, Lock, ArrowRight, BadgeCheck } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

const officerRoles = [
  { id: "officer", label: "Regular Officer", icon: Shield, desc: "Manage assigned cases" },
  { id: "head", label: "Head Officer", icon: BadgeCheck, desc: "All cases + escalations" },
];

const DEMO_CREDENTIALS = [
  { email: "officer@crimeguard.gov", password: "officer123", name: "SI Rajesh Kumar", role: "officer", badge: "OFC-1042" },
  { email: "head@crimeguard.gov", password: "head123", name: "Inspector Priya Sharma", role: "head", badge: "HO-0087" },
];

export default function OfficerLogin() {
  const [selectedRole, setSelectedRole] = useState("officer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please enter your credentials");
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const match = DEMO_CREDENTIALS.find(
        (c) => c.email === email && c.password === password && c.role === selectedRole
      );

      if (match) {
        localStorage.setItem("officer-session", JSON.stringify({
          name: match.name,
          role: match.role,
          badge: match.badge,
          email: match.email,
          loggedInAt: new Date().toISOString(),
        }));
        toast.success(`Welcome, ${match.name}`);
        navigate("/officer/dashboard");
      } else {
        // Allow demo login with any credentials
        const demoName = selectedRole === "head" ? "Inspector Demo" : "Officer Demo";
        localStorage.setItem("officer-session", JSON.stringify({
          name: demoName,
          role: selectedRole,
          badge: selectedRole === "head" ? "HO-DEMO" : "OFC-DEMO",
          email,
          loggedInAt: new Date().toISOString(),
        }));
        toast.success(`Welcome, ${demoName}`);
        navigate("/officer/dashboard");
      }
      setIsLoading(false);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Panel */}
      <div className="hidden lg:flex flex-1 items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,hsl(250_70%_60%/0.1),transparent_70%)]" />
        <div className="absolute top-1/4 left-1/3 h-64 w-64 rounded-full bg-secondary/5 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/3 h-64 w-64 rounded-full bg-primary/5 blur-3xl" />
        <div className="relative text-center px-12">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-secondary/20 mx-auto mb-8" style={{ boxShadow: "0 0 20px hsl(250 70% 60% / 0.3)" }}>
            <Shield className="h-10 w-10 text-secondary" />
          </div>
          <h1 className="text-4xl font-display font-bold text-foreground">CrimeGuard</h1>
          <p className="mt-2 text-lg font-display font-semibold text-secondary">Officer Portal</p>
          <p className="mt-4 text-muted-foreground max-w-sm mx-auto">Secure access to case management, real-time alerts, and investigation tools.</p>
          <div className="mt-8 glass-card rounded-xl p-4 text-left text-xs space-y-2 max-w-xs mx-auto">
            <p className="text-muted-foreground font-semibold text-[10px] uppercase tracking-wider mb-2">Demo Credentials</p>
            <div className="flex justify-between"><span className="text-muted-foreground">Officer:</span><span className="text-foreground font-mono">officer@crimeguard.gov / officer123</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Head:</span><span className="text-foreground font-mono">head@crimeguard.gov / head123</span></div>
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <Shield className="h-8 w-8 text-secondary" />
            <div>
              <span className="font-display text-xl font-bold text-foreground">CrimeGuard</span>
              <p className="text-xs text-secondary font-medium">Officer Portal</p>
            </div>
          </div>

          <h2 className="text-2xl font-display font-bold text-foreground">Officer Sign In</h2>
          <p className="mt-1 text-sm text-muted-foreground">Select your role and sign in with your credentials</p>

          {/* Role Selector */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            {officerRoles.map((role) => (
              <button
                key={role.id}
                onClick={() => setSelectedRole(role.id)}
                className={`flex items-center gap-2.5 rounded-lg border p-3.5 text-left transition-all ${
                  selectedRole === role.id
                    ? "border-secondary bg-secondary/10 text-secondary"
                    : "border-border bg-muted/30 text-muted-foreground hover:border-muted-foreground/30"
                }`}
              >
                <role.icon className="h-5 w-5 shrink-0" />
                <div>
                  <p className="font-medium text-foreground text-sm">{role.label}</p>
                  <p className="text-[10px] text-muted-foreground">{role.desc}</p>
                </div>
              </button>
            ))}
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground">Officer Email</label>
              <div className="mt-1 flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2.5">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="officer@crimeguard.gov"
                  className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Password</label>
              <div className="mt-1 flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2.5">
                <Lock className="h-4 w-4 text-muted-foreground" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-secondary px-4 py-3 text-sm font-semibold text-secondary-foreground hover:bg-secondary/90 transition-all disabled:opacity-50"
              style={{ boxShadow: "0 0 20px hsl(250 70% 60% / 0.3)" }}
            >
              {isLoading ? "Signing in..." : <>Sign In to Portal <ArrowRight className="h-4 w-4" /></>}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Are you a citizen?{" "}
            <Link to="/login" className="text-primary hover:underline font-medium">Citizen Login</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
