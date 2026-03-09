import { NavLink, useLocation } from "react-router-dom";
import { Shield, LayoutDashboard, FileText, MapPin, BarChart3, MessageSquare, Siren, Building2, Users, Settings, LogOut, Search, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const navItems = [
  { labelKey: "nav.dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { labelKey: "nav.complaints", icon: FileText, path: "/complaints" },
  { labelKey: "nav.fileComplaint", icon: FileText, path: "/file-complaint" },
  { labelKey: "nav.crimeMap", icon: MapPin, path: "/crime-map" },
  { labelKey: "nav.analytics", icon: BarChart3, path: "/analytics" },
  { labelKey: "nav.messages", icon: MessageSquare, path: "/messages" },
  { labelKey: "nav.emergencySOS", icon: Siren, path: "/sos" },
  { labelKey: "nav.nearbyStations", icon: Building2, path: "/nearby-stations" },
  { labelKey: "nav.advancedHub", icon: ShieldCheck, path: "/advanced-hub" },
];

const adminItems = [
  { labelKey: "nav.officers", icon: Users, path: "/officers" },
  { labelKey: "nav.settings", icon: Settings, path: "/settings" },
];

export default function DashboardSidebar() {
  const location = useLocation();
  const { t } = useLanguage();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-border bg-sidebar flex flex-col">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-border">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/20 glow-primary">
          <Shield className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="font-display text-lg font-bold text-foreground">CrimeGuard</h1>
          <p className="text-xs text-muted-foreground">{t("nav.smartPolicing")}</p>
        </div>
      </div>

      {/* Search */}
      <div className="px-4 py-3">
        <div className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder={t("nav.search")}
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
          />
        </div>
      </div>

      {/* Main Nav */}
      <nav className="flex-1 px-3 py-2 overflow-y-auto">
        <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("nav.mainMenu")}</p>
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const label = t(item.labelKey);
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 mb-0.5 ${
                isActive
                  ? "bg-primary/15 text-primary glow-primary"
                  : "text-sidebar-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <item.icon className="h-4.5 w-4.5" />
              {label}
              {item.labelKey === "nav.emergencySOS" && (
                <span className="ml-auto h-2 w-2 rounded-full bg-destructive animate-pulse-glow" />
              )}
            </NavLink>
          );
        })}

        <p className="px-3 py-2 mt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("nav.admin")}</p>
        {adminItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 mb-0.5 ${
                isActive
                  ? "bg-primary/15 text-primary"
                  : "text-sidebar-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <item.icon className="h-4.5 w-4.5" />
              {t(item.labelKey)}
            </NavLink>
          );
        })}
      </nav>

      {/* User */}
      <div className="border-t border-border px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-primary/20 flex items-center justify-center">
            <span className="text-sm font-semibold text-primary">JD</span>
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground">John Doe</p>
            <p className="text-xs text-muted-foreground">{t("profile.citizen")}</p>
          </div>
          <NavLink to="/" className="text-muted-foreground hover:text-foreground transition-colors">
            <LogOut className="h-4 w-4" />
          </NavLink>
        </div>
      </div>
    </aside>
  );
}
