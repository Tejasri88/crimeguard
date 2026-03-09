import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText, Clock, CheckCircle, AlertTriangle, ArrowUpRight, Siren,
  TrendingUp, Eye, Search, MapPin, X, RefreshCw, ChevronRight,
  User, Phone, Mail, Download, Printer, Building2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAllComplaints, UnifiedComplaint } from "@/hooks/useAllComplaints";
import { useSOSAlerts } from "@/hooks/useSOSAlerts";
import ComplaintReport from "@/components/ComplaintReport";
import { complaintCategories, urgencyLevels } from "@/lib/mock-data";
import { toast } from "sonner";

const statusColor: Record<string, string> = {
  Filed: "bg-muted text-muted-foreground",
  Submitted: "bg-secondary/20 text-secondary",
  "Under Review": "bg-warning/20 text-warning",
  Investigating: "bg-primary/20 text-primary",
  "Investigation Started": "bg-primary/20 text-primary",
  Resolved: "bg-success/20 text-success",
  Closed: "bg-muted text-muted-foreground",
  Responding: "bg-warning/20 text-warning",
  Escalated: "bg-destructive/20 text-destructive",
};

const urgencyColor: Record<string, string> = {
  Low: "border-success/40 text-success",
  Medium: "border-warning/40 text-warning",
  High: "border-destructive/60 text-destructive",
  Critical: "border-destructive text-destructive",
  Emergency: "border-destructive text-destructive",
};

export default function OfficerDashboard() {
  const { allComplaints, stats, reload } = useAllComplaints();
  const { alerts, activeAlerts, respondToAlert, resolveAlert } = useSOSAlerts();
  const [session, setSession] = useState<any>(null);
  const [selectedComplaint, setSelectedComplaint] = useState<UnifiedComplaint | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterPriority, setFilterPriority] = useState("");
  const [escalations, setEscalations] = useState<Record<string, any>>({});
  const location = useLocation();
  const navigate = useNavigate();

  const pathToTab: Record<string, string> = {
    "/officer/dashboard": "overview",
    "/officer/complaints": "complaints",
    "/officer/escalated": "escalated",
    "/officer/sos": "sos",
    "/officer/map": "map",
    "/officer/stations": "stations",
  };

  const tabToPath: Record<string, string> = {
    overview: "/officer/dashboard",
    complaints: "/officer/complaints",
    escalated: "/officer/escalated",
    sos: "/officer/sos",
    map: "/officer/map",
    stations: "/officer/stations",
  };

  const activeTab = pathToTab[location.pathname] || "overview";

  const setActiveTab = (tab: string) => {
    const path = tabToPath[tab];
    if (path && path !== location.pathname) {
      navigate(path);
    }
  };

  useEffect(() => {
    const stored = localStorage.getItem("officer-session");
    if (stored) setSession(JSON.parse(stored));
  }, []);

  useEffect(() => {
    try {
      setEscalations(JSON.parse(localStorage.getItem("escalations") || "{}"));
    } catch { /* empty */ }
    const interval = setInterval(() => {
      try { setEscalations(JSON.parse(localStorage.getItem("escalations") || "{}")); } catch { /* */ }
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const isHead = session?.role === "head";
  const escalatedCount = Object.keys(escalations).length;

  const filtered = allComplaints.filter((c) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (!c.id.toLowerCase().includes(q) && !c.title.toLowerCase().includes(q) && !(c.citizenName || "").toLowerCase().includes(q) && !c.location.toLowerCase().includes(q)) return false;
    }
    if (filterCategory && c.category !== filterCategory) return false;
    if (filterStatus && c.status !== filterStatus) return false;
    if (filterPriority && c.urgency !== filterPriority) return false;
    return true;
  });

  const updateComplaintStatus = (complaintId: string, newStatus: string) => {
    try {
      const stored = JSON.parse(localStorage.getItem("complaints") || "{}");
      if (stored[complaintId]) {
        stored[complaintId].status = newStatus;
        localStorage.setItem("complaints", JSON.stringify(stored));
        reload();
        toast.success(`Complaint ${complaintId} updated to ${newStatus}`);
      }
    } catch { /* empty */ }
  };

  const recentComplaints = allComplaints.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Officer Dashboard</h1>
          <p className="text-sm text-muted-foreground">Real-time case management and operational overview</p>
        </div>
        <Button onClick={reload} variant="outline" size="sm" className="gap-2"><RefreshCw className="h-4 w-4" /> Refresh</Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: "Total", value: stats.total, icon: FileText, color: "text-primary", bg: "bg-primary/10" },
          { label: "Active", value: stats.active, icon: Clock, color: "text-warning", bg: "bg-warning/10" },
          { label: "Resolved", value: stats.resolved, icon: CheckCircle, color: "text-success", bg: "bg-success/10" },
          { label: "Pending", value: stats.pending, icon: AlertTriangle, color: "text-secondary", bg: "bg-secondary/10" },
          { label: "Critical", value: stats.critical, icon: AlertTriangle, color: "text-destructive", bg: "bg-destructive/10" },
          { label: "SOS Active", value: activeAlerts.length, icon: Siren, color: "text-destructive", bg: "bg-destructive/10" },
        ].map((s) => (
          <motion.div key={s.label} whileHover={{ y: -2 }} className="glass-card rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className={`h-8 w-8 rounded-lg ${s.bg} flex items-center justify-center ${s.color}`}>
                <s.icon className="h-4 w-4" />
              </div>
            </div>
            <p className="text-2xl font-bold text-foreground">{s.value}</p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="bg-muted/50 p-1">
          <TabsTrigger value="overview">📊 Overview</TabsTrigger>
          <TabsTrigger value="complaints">📋 All Complaints</TabsTrigger>
          <TabsTrigger value="sos">🚨 SOS Alerts ({activeAlerts.length})</TabsTrigger>
          {isHead && <TabsTrigger value="escalated">⬆️ Escalated ({escalatedCount})</TabsTrigger>}
          <TabsTrigger value="map">🗺️ Crime Map</TabsTrigger>
          <TabsTrigger value="stations">🏢 Nearby Stations</TabsTrigger>
        </TabsList>

        {/* ═══ Overview ═══ */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Complaints */}
            <div className="glass-card rounded-xl p-6">
              <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" /> Recent Complaints
              </h3>
              <div className="space-y-2">
                {recentComplaints.map((c) => (
                  <div key={c.id} className="flex items-center justify-between rounded-lg bg-muted/20 px-3 py-2.5 hover:bg-muted/40 transition-colors cursor-pointer" onClick={() => { setSelectedComplaint(c); setActiveTab("complaints"); }}>
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-[10px] text-primary">{c.id}</span>
                      <span className="text-xs text-foreground truncate">{c.title}</span>
                    </div>
                    <span className={`shrink-0 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusColor[c.status] || "bg-muted"}`}>{c.status}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Active SOS */}
            <div className="glass-card rounded-xl p-6">
              <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                <Siren className="h-4 w-4 text-destructive" /> Active SOS Alerts
              </h3>
              {activeAlerts.length === 0 ? (
                <p className="text-xs text-muted-foreground py-8 text-center">No active SOS alerts</p>
              ) : (
                <div className="space-y-2">
                  {activeAlerts.slice(0, 5).map((a) => (
                    <div key={a.id} className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-medium text-foreground">{a.citizen}</p>
                        <p className="text-[10px] text-muted-foreground">{a.location} • {a.time}</p>
                      </div>
                      <div className="flex gap-1">
                        <Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={() => respondToAlert(a.id)}>Respond</Button>
                        <Button size="sm" variant="destructive" className="h-7 text-[10px]" onClick={() => resolveAlert(a.id)}>Resolve</Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Escalated Summary (Head only) */}
          {isHead && escalatedCount > 0 && (
            <div className="glass-card rounded-xl p-6">
              <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                <ArrowUpRight className="h-4 w-4 text-destructive" /> Escalated Cases
              </h3>
              <div className="space-y-2">
                {Object.entries(escalations).slice(0, 5).map(([id, esc]: [string, any]) => {
                  const comp = allComplaints.find((c) => c.id === id);
                  return (
                    <div key={id} className="flex items-center justify-between rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2.5">
                      <div className="min-w-0">
                        <span className="font-mono text-[10px] text-destructive">{id}</span>
                        <p className="text-xs text-foreground truncate">{comp?.title || "Unknown"}</p>
                      </div>
                      <Badge variant="destructive" className="text-[10px]">Escalated</Badge>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </TabsContent>

        {/* ═══ All Complaints ═══ */}
        <TabsContent value="complaints" className="space-y-4">
          {/* Search & Filters */}
          <div className="glass-card rounded-xl p-4 space-y-3">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="flex-1 flex items-center gap-2 rounded-lg bg-muted/30 border border-border px-3 py-2">
                <Search className="h-4 w-4 text-muted-foreground" />
                <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search by ID, title, citizen name, location..." className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none" />
              </div>
              <div className="flex gap-2 flex-wrap">
                <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs text-foreground outline-none">
                  <option value="">All Categories</option>
                  {complaintCategories.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs text-foreground outline-none">
                  <option value="">All Status</option>
                  {["Filed", "Submitted", "Under Review", "Investigating", "Responding", "Resolved", "Closed"].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs text-foreground outline-none">
                  <option value="">All Priority</option>
                  {urgencyLevels.map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">{filtered.length} complaints found</p>
          </div>

          {/* Complaint Table */}
          <div className="glass-card rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    {["ID", "Title", "Category", "Citizen", "Status", "Priority", "Location", "Date", "Actions"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((c) => (
                    <tr key={c.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs text-primary">{c.id}</td>
                      <td className="px-4 py-3 text-foreground font-medium max-w-[180px] truncate">{c.title}</td>
                      <td className="px-4 py-3 text-xs">{c.category}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{c.citizenName || "—"}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${statusColor[escalations[c.id] ? "Escalated" : c.status] || "bg-muted"}`}>
                          {escalations[c.id] ? "Escalated" : c.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${urgencyColor[c.urgency] || ""}`}>{c.urgency}</span>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground max-w-[120px] truncate">{c.location}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{c.date}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => setSelectedComplaint(c)}><Eye className="h-3.5 w-3.5" /></Button>
                          <select
                            className="h-7 rounded border border-border bg-muted/30 text-[10px] text-foreground px-1 outline-none"
                            value=""
                            onChange={(e) => { if (e.target.value) updateComplaintStatus(c.id, e.target.value); }}
                          >
                            <option value="">Update</option>
                            <option value="Responding">Responding</option>
                            <option value="Investigating">Investigating</option>
                            <option value="Resolved">Resolved</option>
                            <option value="Closed">Closed</option>
                          </select>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr><td colSpan={9} className="px-4 py-12 text-center text-muted-foreground">No complaints found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* ═══ SOS Alerts ═══ */}
        <TabsContent value="sos" className="space-y-4">
          <div className="glass-card rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-display font-semibold text-foreground flex items-center gap-2">
              <Siren className="h-5 w-5 text-destructive" /> Emergency SOS Alerts
            </h2>
            {alerts.length === 0 ? (
              <p className="text-sm text-muted-foreground py-12 text-center">No SOS alerts</p>
            ) : (
              <div className="space-y-3">
                {alerts.map((a) => (
                  <motion.div key={a.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`rounded-xl border p-4 space-y-2 ${a.status === "Active" ? "border-destructive/30 bg-destructive/5" : a.status === "Responding" ? "border-warning/30 bg-warning/5" : "border-success/30 bg-success/5"}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-foreground font-bold">{a.id}</span>
                        <Badge variant={a.status === "Active" ? "destructive" : a.status === "Responding" ? "secondary" : "default"} className="text-[10px]">{a.status}</Badge>
                        <Badge variant="outline" className="text-[10px]">{a.severity}</Badge>
                      </div>
                      <span className="text-[10px] text-muted-foreground">{a.time}</span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                      <div className="rounded-lg bg-muted/30 px-2.5 py-1.5">
                        <span className="text-[10px] text-muted-foreground">Citizen</span>
                        <p className="text-foreground">{a.citizen}</p>
                      </div>
                      <div className="rounded-lg bg-muted/30 px-2.5 py-1.5">
                        <span className="text-[10px] text-muted-foreground">Phone</span>
                        <p className="text-foreground">{a.phone}</p>
                      </div>
                      <div className="rounded-lg bg-muted/30 px-2.5 py-1.5">
                        <span className="text-[10px] text-muted-foreground">Location</span>
                        <p className="text-foreground truncate">{a.location}</p>
                      </div>
                      <div className="rounded-lg bg-muted/30 px-2.5 py-1.5">
                        <span className="text-[10px] text-muted-foreground">Coordinates</span>
                        <p className="text-foreground font-mono">{a.latitude.toFixed(4)}, {a.longitude.toFixed(4)}</p>
                      </div>
                    </div>
                    {a.status !== "Resolved" && (
                      <div className="flex gap-2">
                        {a.status === "Active" && <Button size="sm" variant="outline" className="text-xs" onClick={() => respondToAlert(a.id)}>Mark Responding</Button>}
                        <Button size="sm" variant="destructive" className="text-xs" onClick={() => resolveAlert(a.id)}>Mark Resolved</Button>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* ═══ Crime Map ═══ */}
        <TabsContent value="map" className="space-y-4">
          <div className="glass-card rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-display font-semibold text-foreground flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" /> Crime Map Overview
            </h2>
            <p className="text-sm text-muted-foreground">Visual overview of complaints and SOS alerts by location.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {allComplaints.slice(0, 12).map((c) => (
                <div key={c.id} className="flex items-start gap-3 rounded-lg border border-border bg-muted/20 p-3">
                  <MapPin className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-foreground truncate">{c.title}</p>
                    <p className="text-[10px] text-muted-foreground">{c.location}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusColor[c.status] || "bg-muted"}`}>{c.status}</span>
                      <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${urgencyColor[c.urgency] || ""}`}>{c.urgency}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {activeAlerts.length > 0 && (
              <div className="mt-4">
                <h3 className="text-sm font-semibold text-destructive mb-3 flex items-center gap-2">
                  <Siren className="h-4 w-4" /> Active SOS Locations
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {activeAlerts.map((a) => (
                    <div key={a.id} className="rounded-lg border border-destructive/30 bg-destructive/5 p-3">
                      <p className="text-xs font-medium text-foreground">{a.citizen}</p>
                      <p className="text-[10px] text-muted-foreground">{a.location}</p>
                      <p className="text-[10px] font-mono text-muted-foreground mt-1">{a.latitude.toFixed(4)}, {a.longitude.toFixed(4)}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </TabsContent>

        {/* ═══ Nearby Stations ═══ */}
        <TabsContent value="stations" className="space-y-4">
          <div className="glass-card rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-display font-semibold text-foreground flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" /> Nearby Police Stations
            </h2>
            <p className="text-sm text-muted-foreground">Quick reference for emergency coordination.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { name: "Central Police Station", address: "MG Road, Mumbai", distance: "1.2 km", phone: "022-22621855" },
                { name: "Cyber Crime Cell", address: "BKC, Mumbai", distance: "3.5 km", phone: "022-22159090" },
                { name: "Women's Police Station", address: "Andheri, Mumbai", distance: "5.1 km", phone: "022-26321100" },
                { name: "Traffic Police HQ", address: "Worli, Mumbai", distance: "2.8 km", phone: "022-24937747" },
                { name: "South Division PS", address: "Colaba, Mumbai", distance: "4.2 km", phone: "022-22822175" },
                { name: "Crime Branch Office", address: "Crawford Market, Mumbai", distance: "1.9 km", phone: "022-22624400" },
              ].map((station) => (
                <div key={station.name} className="rounded-xl border border-border bg-muted/20 p-4 space-y-2 hover:bg-muted/40 transition-colors">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Building2 className="h-4 w-4 text-primary" />
                    </div>
                    <h3 className="text-sm font-semibold text-foreground">{station.name}</h3>
                  </div>
                  <p className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" /> {station.address}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-primary font-medium">{station.distance}</span>
                    <span className="text-xs text-muted-foreground flex items-center gap-1"><Phone className="h-3 w-3" /> {station.phone}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {isHead && (
          <TabsContent value="escalated" className="space-y-4">
            <div className="glass-card rounded-xl p-6 space-y-4">
              <h2 className="text-lg font-display font-semibold text-foreground flex items-center gap-2">
                <ArrowUpRight className="h-5 w-5 text-destructive" /> Escalated Complaints
              </h2>
              {escalatedCount === 0 ? (
                <p className="text-sm text-muted-foreground py-12 text-center">No escalated complaints</p>
              ) : (
                <div className="space-y-3">
                  {Object.entries(escalations).map(([id, esc]: [string, any]) => {
                    const comp = allComplaints.find((c) => c.id === id);
                    return (
                      <motion.div key={id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border border-destructive/20 bg-destructive/5 p-5 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-sm text-primary font-bold">{id}</span>
                            <Badge variant="destructive" className="text-[10px]">Escalated</Badge>
                          </div>
                          <span className="text-[10px] text-muted-foreground">{new Date(esc.date).toLocaleString()}</span>
                        </div>
                        <p className="text-sm font-medium text-foreground">{comp?.title || "Unknown"}</p>
                        {comp && (
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                            {[
                              ["Category", comp.category], ["Priority", comp.urgency],
                              ["Location", comp.location], ["Citizen", comp.citizenName || "N/A"],
                            ].map(([l, v]) => (
                              <div key={l} className="rounded-lg bg-muted/30 px-2.5 py-1.5">
                                <span className="text-[10px] text-muted-foreground">{l}</span>
                                <p className="text-foreground truncate">{v}</p>
                              </div>
                            ))}
                          </div>
                        )}
                        <div className="rounded-lg bg-destructive/10 border border-destructive/15 px-3 py-2.5">
                          <span className="text-[10px] text-destructive font-semibold">Escalation Reason</span>
                          <p className="text-foreground text-xs mt-1 whitespace-pre-wrap">{esc.reason}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" className="text-xs" onClick={() => { updateComplaintStatus(id, "Investigating"); toast.success(`${id} assigned for investigation`); }}>Assign Investigation</Button>
                          <Button size="sm" className="text-xs" onClick={() => { updateComplaintStatus(id, "Resolved"); toast.success(`${id} resolved`); }}>Mark Resolved</Button>
                          <Button size="sm" variant="ghost" className="text-xs" onClick={() => { if (comp) setSelectedComplaint(comp); }}>View Details</Button>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </TabsContent>
        )}
      </Tabs>

      {/* Complaint Detail Modal */}
      <AnimatePresence>
        {selectedComplaint && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4" onClick={() => setSelectedComplaint(null)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="glass-card rounded-2xl p-6 max-w-2xl w-full max-h-[85vh] overflow-y-auto space-y-4" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-display font-bold text-foreground">{selectedComplaint.title}</h2>
                <Button variant="ghost" size="icon" onClick={() => setSelectedComplaint(null)}><X className="h-4 w-4" /></Button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  ["ID", selectedComplaint.id], ["Category", selectedComplaint.category],
                  ["Status", escalations[selectedComplaint.id] ? "Escalated" : selectedComplaint.status],
                  ["Priority", selectedComplaint.urgency], ["Location", selectedComplaint.location],
                  ["Date", selectedComplaint.date], ["Citizen", selectedComplaint.citizenName || "N/A"],
                  ["Phone", selectedComplaint.citizenPhone || "N/A"],
                  ["Email", selectedComplaint.citizenEmail || "N/A"],
                  ["Officer", selectedComplaint.assignedOfficer || "Unassigned"],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-lg bg-muted/30 px-3 py-2">
                    <span className="text-[10px] text-muted-foreground">{label}</span>
                    <p className="text-foreground text-xs font-medium">{value}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-lg bg-muted/30 px-3 py-2">
                <span className="text-[10px] text-muted-foreground">Description</span>
                <p className="text-foreground text-xs mt-1 whitespace-pre-wrap">{selectedComplaint.description}</p>
              </div>

              {escalations[selectedComplaint.id] && (
                <div className="rounded-lg bg-destructive/10 border border-destructive/20 px-3 py-2">
                  <span className="text-[10px] text-destructive font-semibold">Escalation Reason</span>
                  <p className="text-foreground text-xs mt-1">{escalations[selectedComplaint.id].reason}</p>
                </div>
              )}

              {/* Status Update */}
              <div className="flex gap-2 flex-wrap">
                {["Responding", "Investigating", "Resolved", "Closed"].map((s) => (
                  <Button key={s} size="sm" variant="outline" className="text-xs" onClick={() => { updateComplaintStatus(selectedComplaint.id, s); setSelectedComplaint(null); }}>
                    Mark {s}
                  </Button>
                ))}
              </div>

              {/* PDF & QR Report */}
              <ComplaintReport
                complaintId={selectedComplaint.id}
                title={selectedComplaint.title}
                category={selectedComplaint.category}
                priority={selectedComplaint.urgency}
                description={selectedComplaint.description}
                location={selectedComplaint.location}
                coordinates={selectedComplaint.coordinates || null}
                files={selectedComplaint.files || []}
                citizenInfo={{
                  name: selectedComplaint.citizenName,
                  phone: selectedComplaint.citizenPhone,
                  email: selectedComplaint.citizenEmail,
                  address: selectedComplaint.citizenAddress,
                }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
