import { Outlet, useNavigate } from "react-router-dom";
import OfficerSidebar from "@/components/OfficerSidebar";
import { Bell, FileText, AlertTriangle, CheckCircle, Clock, X, LogOut } from "lucide-react";
import { useAllComplaints } from "@/hooks/useAllComplaints";
import { useSOSAlerts } from "@/hooks/useSOSAlerts";
import { useState, useEffect, useRef } from "react";

interface OfficerSession {
  name: string;
  role: string;
  badge: string;
  email: string;
}

export default function OfficerLayout() {
  const { allComplaints } = useAllComplaints();
  const { alerts } = useSOSAlerts();
  const navigate = useNavigate();
  const [session, setSession] = useState<OfficerSession | null>(null);
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = localStorage.getItem("officer-session");
    if (stored) {
      setSession(JSON.parse(stored));
    } else {
      navigate("/officer-login");
    }
  }, [navigate]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("officer-session");
    navigate("/officer-login");
  };

  const unreadCount = allComplaints.filter((c) => c.status === "Submitted" || c.status === "Filed").length + alerts.filter((a) => a.status === "Active").length;

  if (!session) return null;

  return (
    <div className="min-h-screen bg-background">
      <OfficerSidebar role={session.role} />
      <div className="ml-64">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-background/80 backdrop-blur-xl px-8 py-4">
          <div>
            <h2 className="text-lg font-display font-semibold text-foreground">
              Welcome, {session.name}
            </h2>
            <p className="text-sm text-muted-foreground">
              {session.role === "head" ? "Head Officer" : "Police Officer"} • Badge: {session.badge}
            </p>
          </div>
          <div className="flex items-center gap-3" ref={dropdownRef}>
            <button className="relative p-2 rounded-lg hover:bg-muted transition-colors" onClick={() => setOpen(!open)}>
              <Bell className="h-5 w-5 text-muted-foreground" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-5 w-5 flex items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground border-2 border-background">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>
            {open && (
              <div className="absolute right-0 top-12 w-80 max-h-[400px] rounded-xl border border-border bg-card shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                  <h3 className="text-sm font-semibold text-foreground">Alerts</h3>
                  <button onClick={() => setOpen(false)} className="p-1 rounded hover:bg-muted"><X className="h-4 w-4 text-muted-foreground" /></button>
                </div>
                <div className="overflow-y-auto max-h-[340px]">
                  {alerts.filter((a) => a.status === "Active").map((a) => (
                    <div key={a.id} className="flex items-start gap-3 px-4 py-3 border-b border-border/50 bg-destructive/5">
                      <AlertTriangle className="h-4 w-4 text-destructive mt-0.5" />
                      <div>
                        <p className="text-xs font-medium text-foreground">SOS: {a.citizen}</p>
                        <p className="text-[10px] text-muted-foreground">{a.location}</p>
                      </div>
                    </div>
                  ))}
                  {allComplaints.filter((c) => c.status === "Submitted" || c.status === "Filed").slice(0, 8).map((c) => (
                    <div key={c.id} className="flex items-start gap-3 px-4 py-3 border-b border-border/50">
                      <FileText className="h-4 w-4 text-primary mt-0.5" />
                      <div>
                        <p className="text-xs font-medium text-foreground">New: {c.title}</p>
                        <p className="text-[10px] text-muted-foreground">{c.id} • {c.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <button onClick={handleLogout} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </div>
        </header>
        <main className="p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
