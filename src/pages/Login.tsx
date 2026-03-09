import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Shield, Mail, Lock, ArrowRight, User, BadgeCheck } from "lucide-react";
import { motion } from "framer-motion";

const roles = [
  { id: "citizen", label: "Citizen", icon: User, desc: "File & track complaints" },
];

export default function Login() {
  const [selectedRole, setSelectedRole] = useState("citizen");
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Panel */}
      <div className="hidden lg:flex flex-1 items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,hsl(192_91%_52%/0.1),transparent_70%)]" />
        <div className="absolute top-1/4 left-1/3 h-64 w-64 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/3 h-64 w-64 rounded-full bg-secondary/5 blur-3xl" />
        <div className="relative text-center px-12">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/20 glow-primary mx-auto mb-8">
            <Shield className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-4xl font-display font-bold text-foreground">CrimeGuard</h1>
          <p className="mt-4 text-muted-foreground max-w-sm mx-auto">Smart Police Complaint & Crime Management System</p>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full max-w-md"
        >
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <Shield className="h-8 w-8 text-primary" />
            <span className="font-display text-xl font-bold">CrimeGuard</span>
          </div>

          <h2 className="text-2xl font-display font-bold text-foreground">Sign In</h2>
          <p className="mt-1 text-sm text-muted-foreground">Select your role and login to continue</p>

          {/* Role Selector */}
          <div className="mt-6 grid grid-cols-2 gap-2">
            {roles.map((role) => (
              <button
                key={role.id}
                onClick={() => setSelectedRole(role.id)}
                className={`flex items-center gap-2 rounded-lg border p-3 text-left text-sm transition-all ${
                  selectedRole === role.id
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-muted/30 text-muted-foreground hover:border-muted-foreground/30"
                }`}
              >
                <role.icon className="h-4 w-4 shrink-0" />
                <div>
                  <p className="font-medium text-foreground text-xs">{role.label}</p>
                  <p className="text-[10px] text-muted-foreground">{role.desc}</p>
                </div>
              </button>
            ))}
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground">Email</label>
              <div className="mt-1 flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2.5">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <input
                  type="email"
                  placeholder="officer@crimeguard.gov"
                  defaultValue="demo@crimeguard.gov"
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
                  placeholder="••••••••"
                  defaultValue="password123"
                  className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-all glow-primary"
            >
              Sign In <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link to="/register" className="text-primary hover:underline font-medium">Register here</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
