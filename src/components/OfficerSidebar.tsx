import { NavLink, useLocation } from "react-router-dom";
import {
  Shield, LayoutDashboard, FileText, AlertTriangle, ArrowUpRight,
  Siren, Building2, BarChart3, LogOut
} from "lucide-react";

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/officer/dashboard" },
  { label: "All Complaints", icon: FileText, path: "/officer/complaints" },
  { label: "Escalated Cases", icon: ArrowUpRight, path: "/officer/escalated" },
  { label: "SOS Alerts", icon: Siren, path: "/officer/sos" },
  { label: "Crime Map", icon: BarChart3, path: "/officer/map" },
  { label: "Nearby Stations", icon: Building2, path: "/officer/stations" },
];

export default function OfficerSidebar({ role }: { role: string }) {
  const location = useLocation();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-border bg-sidebar flex flex-col">
      <div className="flex items-center gap-3 px-6 py-5 border-b border-border">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary/20" style={{ boxShadow: "0 0 20px hsl(250 70% 60% / 0.2)" }}>
          <Shield className="h-6 w-6 text-secondary" />
        </div>
        <div>
          <h1 className="font-display text-lg font-bold text-foreground">CrimeGuard</h1>
          <p className="text-xs text-secondary font-medium">Officer Portal</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Operations</p>
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          // Only show escalated to head officers
          if (item.path === "/officer/escalated" && role !== "head") return null;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 mb-0.5 ${
                isActive
                  ? "bg-secondary/15 text-secondary"
                  : "text-sidebar-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <item.icon className="h-4.5 w-4.5" />
              {item.label}
              {item.path === "/officer/sos" && (
                <span className="ml-auto h-2 w-2 rounded-full bg-destructive animate-pulse" />
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-border px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-secondary/20 flex items-center justify-center">
            <Shield className="h-4 w-4 text-secondary" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground">{role === "head" ? "Head Officer" : "Officer"}</p>
            <p className="text-xs text-muted-foreground">On Duty</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
