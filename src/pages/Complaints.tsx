import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, Filter, ChevronDown, Clock, MapPin, User, ArrowRight, CheckCircle2,
  Circle, FileSearch, AlertCircle, Eye, Download, Printer, Map, FileText,
  X, Image, Video, FileAudio, Calendar, Tag, Shield, List, Globe
} from "lucide-react";
import { mockComplaints, complaintCategories, type Complaint } from "@/lib/mock-data";
import { useNavigate } from "react-router-dom";
import ComplaintReport from "@/components/ComplaintReport";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Extended type for localStorage complaints
interface StoredComplaint {
  complaintId: string;
  title: string;
  category: string;
  priority: string;
  status: string;
  description: string;
  location: string;
  coordinates: { lat: number; lng: number } | null;
  citizenName: string;
  citizenPhone: string;
  citizenEmail: string;
  citizenAddress: string;
  files: { name: string; type: string }[];
  date: string;
  assignedOfficer?: string;
}

// Unified complaint type
interface UnifiedComplaint {
  id: string;
  title: string;
  category: string;
  status: string;
  urgency: string;
  date: string;
  location: string;
  description: string;
  assignedOfficer?: string;
  citizenName?: string;
  citizenPhone?: string;
  citizenEmail?: string;
  citizenAddress?: string;
  coordinates?: { lat: number; lng: number } | null;
  files?: { name: string; type: string }[];
  source: "mock" | "filed";
}

const statusColors: Record<string, string> = {
  Filed: "bg-secondary/20 text-secondary",
  Submitted: "bg-secondary/20 text-secondary",
  "Under Review": "bg-warning/20 text-warning",
  Investigating: "bg-primary/20 text-primary",
  "Investigation Started": "bg-primary/20 text-primary",
  "Evidence Collection": "bg-accent/20 text-accent-foreground",
  Resolved: "bg-success/20 text-success",
  Closed: "bg-muted text-muted-foreground",
};

const urgencyColors: Record<string, string> = {
  Low: "bg-success/20 text-success",
  Medium: "bg-warning/20 text-warning",
  High: "bg-destructive/20 text-destructive",
  Critical: "bg-destructive text-destructive-foreground",
  Emergency: "bg-destructive text-destructive-foreground",
};

const statusSteps = ["Submitted", "Under Review", "Investigating", "Resolved", "Closed"];
const stepIcons = [Circle, FileSearch, AlertCircle, CheckCircle2, CheckCircle2];

const fileTypeIcons: Record<string, typeof Image> = {
  image: Image,
  video: Video,
  audio: FileAudio,
  document: FileText,
};

function StatusTimeline({ currentStatus }: { currentStatus: string }) {
  const normalizedStatus = currentStatus === "Filed" ? "Submitted" : currentStatus === "Investigation Started" ? "Investigating" : currentStatus;
  const currentIdx = statusSteps.indexOf(normalizedStatus);
  return (
    <div className="flex items-center gap-1 flex-wrap">
      {statusSteps.map((step, i) => {
        const Icon = stepIcons[i];
        const isActive = i <= currentIdx;
        return (
          <div key={step} className="flex items-center gap-1">
            <div className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium transition-all ${isActive ? "bg-primary/20 text-primary" : "bg-muted/50 text-muted-foreground/50"}`}>
              <Icon className="h-3 w-3" /> {step}
            </div>
            {i < statusSteps.length - 1 && <ArrowRight className={`h-3 w-3 ${isActive && i < currentIdx ? "text-primary" : "text-muted-foreground/30"}`} />}
          </div>
        );
      })}
    </div>
  );
}

function getStoredComplaints(): UnifiedComplaint[] {
  try {
    const stored: Record<string, StoredComplaint> = JSON.parse(localStorage.getItem("complaints") || "{}");
    return Object.values(stored).map((c) => ({
      id: c.complaintId,
      title: c.title,
      category: c.category,
      status: c.status || "Submitted",
      urgency: c.priority || "Medium",
      date: c.date ? new Date(c.date).toISOString().split("T")[0] : new Date().toISOString().split("T")[0],
      location: c.location || "N/A",
      description: c.description || "",
      assignedOfficer: c.assignedOfficer,
      citizenName: c.citizenName,
      citizenPhone: c.citizenPhone,
      citizenEmail: c.citizenEmail,
      citizenAddress: c.citizenAddress,
      coordinates: c.coordinates,
      files: c.files || [],
      source: "filed" as const,
    }));
  } catch {
    return [];
  }
}

export default function Complaints() {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("All");
  const [filterCategory, setFilterCategory] = useState<string>("All");
  const [filterPriority, setFilterPriority] = useState<string>("All");
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<UnifiedComplaint | null>(null);
  const [detailView, setDetailView] = useState<UnifiedComplaint | null>(null);
  const [allComplaints, setAllComplaints] = useState<UnifiedComplaint[]>([]);
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const navigate = useNavigate();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  const loadComplaints = useCallback(() => {
    const mockUnified: UnifiedComplaint[] = mockComplaints.map((c) => ({
      ...c,
      urgency: c.urgency,
      source: "mock" as const,
    }));
    const storedComplaints = getStoredComplaints();
    // Deduplicate by ID, filed complaints take priority
    const map: Record<string, UnifiedComplaint> = {};
    mockUnified.forEach((c) => { map[c.id] = c; });
    storedComplaints.forEach((c) => { map[c.id] = c; });
    const merged = Object.values(map).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setAllComplaints(merged);
  }, []);

  useEffect(() => {
    loadComplaints();
    // Poll for new complaints from localStorage
    const interval = setInterval(loadComplaints, 2000);
    window.addEventListener("storage", loadComplaints);
    return () => {
      clearInterval(interval);
      window.removeEventListener("storage", loadComplaints);
    };
  }, [loadComplaints]);

  const filtered = allComplaints.filter((c) => {
    const matchesSearch = !search ||
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.id.toLowerCase().includes(search.toLowerCase()) ||
      c.location.toLowerCase().includes(search.toLowerCase()) ||
      (c.citizenName || "").toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus === "All" || c.status === filterStatus;
    const matchesCategory = filterCategory === "All" || c.category === filterCategory;
    const matchesPriority = filterPriority === "All" || c.urgency === filterPriority;
    return matchesSearch && matchesStatus && matchesCategory && matchesPriority;
  });

  // India map with complaint markers
  useEffect(() => {
    if (viewMode !== "map" || !mapContainerRef.current) return;
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapContainerRef.current).setView([20.5937, 78.9629], 5);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    const defaultIcon = L.icon({
      iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
      iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
      shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41],
    });

    const complaintsWithCoords = filtered.filter((c) => c.coordinates);
    complaintsWithCoords.forEach((c) => {
      if (!c.coordinates) return;
      const marker = L.marker([c.coordinates.lat, c.coordinates.lng], { icon: defaultIcon }).addTo(map);
      marker.bindPopup(
        '<div style="min-width:180px">' +
        '<strong style="font-size:13px">' + c.id + '</strong><br/>' +
        '<span style="font-size:12px;font-weight:600">' + c.title + '</span><br/>' +
        '<span style="font-size:11px;color:#666">📍 ' + c.location + '</span><br/>' +
        '<span style="font-size:11px">🏷️ ' + c.category + ' · ' + c.status + '</span><br/>' +
        '<span style="font-size:11px;color:#888">⚡ ' + c.urgency + ' Priority</span>' +
        '</div>'
      );
    });

    mapInstanceRef.current = map;
    setTimeout(() => map.invalidateSize(), 100);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [viewMode, filtered]);

  const statuses = ["All", "Submitted", "Filed", "Under Review", "Investigating", "Resolved", "Closed"];
  const priorities = ["All", "Low", "Medium", "High", "Critical"];

  const statusCounts = {
    All: allComplaints.length,
    Submitted: allComplaints.filter((c) => c.status === "Submitted").length,
    Filed: allComplaints.filter((c) => c.status === "Filed").length,
    "Under Review": allComplaints.filter((c) => c.status === "Under Review").length,
    Investigating: allComplaints.filter((c) => c.status === "Investigating").length,
    Resolved: allComplaints.filter((c) => c.status === "Resolved").length,
  };

  // Detail view
  if (detailView) {
    return (
      <div className="space-y-6">
        <button onClick={() => setDetailView(null)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowRight className="h-4 w-4 rotate-180" /> Back to All Complaints
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Details */}
          <div className="lg:col-span-2 space-y-5">
            <div className="glass-card rounded-xl p-6">
              <div className="flex items-center gap-3 flex-wrap mb-4">
                <span className="font-mono text-sm text-primary font-bold">{detailView.id}</span>
                <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[detailView.status] || "bg-muted text-muted-foreground"}`}>{detailView.status}</span>
                <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${urgencyColors[detailView.urgency] || "bg-muted text-muted-foreground"}`}>{detailView.urgency}</span>
                <span className="text-xs text-muted-foreground bg-muted/50 rounded-full px-2 py-0.5">{detailView.category}</span>
              </div>
              <h1 className="text-xl font-display font-bold text-foreground">{detailView.title}</h1>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{detailView.description}</p>

              <div className="mt-6">
                <h3 className="text-xs font-semibold text-primary uppercase tracking-wider mb-3">Status Progress</h3>
                <StatusTimeline currentStatus={detailView.status} />
              </div>

              <div className="mt-6 glass-card rounded-lg p-4 space-y-2">
                <h4 className="text-xs font-semibold text-foreground">Investigation Notes</h4>
                <div className="space-y-1.5 text-xs text-muted-foreground">
                  <p className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-primary" /> Complaint received and logged — {detailView.date}</p>
                  {detailView.status !== "Submitted" && detailView.status !== "Filed" && (
                    <p className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-warning" /> Under review by department — Processing</p>
                  )}
                  {(detailView.status === "Investigating" || detailView.status === "Resolved") && (
                    <p className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-primary" /> Investigation started by {detailView.assignedOfficer || "officer"}</p>
                  )}
                  {detailView.status === "Resolved" && (
                    <p className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-success" /> Case resolved successfully</p>
                  )}
                </div>
              </div>
            </div>

            {/* Citizen Details */}
            {detailView.source === "filed" && (
              <div className="glass-card rounded-xl p-6">
                <h3 className="text-sm font-display font-semibold text-foreground flex items-center gap-2 mb-4"><User className="h-4 w-4 text-primary" /> Citizen Details</h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    ["Name", detailView.citizenName],
                    ["Phone", detailView.citizenPhone],
                    ["Email", detailView.citizenEmail],
                    ["Address", detailView.citizenAddress],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-lg bg-muted/30 px-3 py-2">
                      <span className="text-[10px] text-muted-foreground">{label}</span>
                      <p className="text-foreground text-xs">{value || "N/A"}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Evidence */}
            {detailView.files && detailView.files.length > 0 && (
              <div className="glass-card rounded-xl p-6">
                <h3 className="text-sm font-display font-semibold text-foreground flex items-center gap-2 mb-4"><FileText className="h-4 w-4 text-primary" /> Evidence Files</h3>
                <div className="space-y-2">
                  {detailView.files.map((f, i) => {
                    const Icon = fileTypeIcons[f.type] || FileText;
                    return (
                      <div key={i} className="flex items-center gap-3 rounded-lg bg-muted/30 px-4 py-3">
                        <Icon className="h-4 w-4 text-primary" />
                        <span className="text-sm text-foreground flex-1">{f.name}</span>
                        <span className="text-[10px] text-muted-foreground capitalize bg-muted/50 rounded-full px-2 py-0.5">{f.type}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            {/* Location */}
            <div className="glass-card rounded-xl p-6">
              <h3 className="text-sm font-display font-semibold text-foreground flex items-center gap-2 mb-4"><MapPin className="h-4 w-4 text-destructive" /> Location</h3>
              <p className="text-xs text-muted-foreground mb-3">{detailView.location}</p>
              {detailView.coordinates && (
                <>
                  <div className="rounded-lg overflow-hidden border border-border">
                    <iframe
                      title="Location"
                      width="100%"
                      height="200"
                      style={{ border: 0 }}
                      loading="lazy"
                      src={`https://www.openstreetmap.org/export/embed.html?bbox=${detailView.coordinates.lng - 0.01},${detailView.coordinates.lat - 0.01},${detailView.coordinates.lng + 0.01},${detailView.coordinates.lat + 0.01}&layer=mapnik&marker=${detailView.coordinates.lat},${detailView.coordinates.lng}`}
                    />
                  </div>
                  <p className="text-[10px] text-muted-foreground font-mono mt-2">
                    {detailView.coordinates.lat.toFixed(6)}, {detailView.coordinates.lng.toFixed(6)}
                  </p>
                </>
              )}
            </div>

            {/* Actions */}
            <div className="glass-card rounded-xl p-6 space-y-3">
              <h3 className="text-sm font-display font-semibold text-foreground mb-2">Actions</h3>
              {detailView.source === "filed" && (
                <ComplaintReport
                  complaintId={detailView.id}
                  title={detailView.title}
                  category={detailView.category}
                  priority={detailView.urgency}
                  description={detailView.description}
                  location={detailView.location}
                  coordinates={detailView.coordinates || null}
                  files={(detailView.files || []).map(f => ({ ...f, preview: undefined }))}
                  citizenInfo={{
                    name: detailView.citizenName,
                    phone: detailView.citizenPhone,
                    email: detailView.citizenEmail,
                    address: detailView.citizenAddress,
                  }}
                />
              )}
            </div>

            {/* Officer */}
            <div className="glass-card rounded-xl p-6">
              <h3 className="text-sm font-display font-semibold text-foreground flex items-center gap-2 mb-3"><Shield className="h-4 w-4 text-primary" /> Assigned Officer</h3>
              <p className="text-sm text-foreground">{detailView.assignedOfficer || "Pending Assignment"}</p>
              <p className="text-xs text-muted-foreground mt-1">Central Police Station</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">All Complaints</h1>
          <p className="text-sm text-muted-foreground">Central dashboard — all complaints update in real time</p>
        </div>
        <button onClick={() => navigate("/file-complaint")} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-all glow-primary">
          + New Complaint
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        {[
          { label: "All", count: statusCounts.All, color: "text-foreground" },
          { label: "Submitted", count: statusCounts.Submitted, color: "text-secondary" },
          { label: "Filed", count: statusCounts.Filed, color: "text-secondary" },
          { label: "Under Review", count: statusCounts["Under Review"], color: "text-warning" },
          { label: "Investigating", count: statusCounts.Investigating, color: "text-primary" },
          { label: "Resolved", count: statusCounts.Resolved, color: "text-success" },
        ].map((s) => (
          <button key={s.label} onClick={() => setFilterStatus(s.label)} className={`glass-card rounded-xl p-3 text-center transition-all hover:scale-[1.02] ${filterStatus === s.label ? "border-primary/40 glow-primary" : ""}`}>
            <p className={`text-2xl font-display font-bold ${s.color}`}>{s.count}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </button>
        ))}
      </div>

      {/* Search & Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="flex flex-1 min-w-[200px] items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by ID, title, location, or citizen name..." className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none" />
        </div>

        {/* Category Filter */}
        <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm text-muted-foreground outline-none cursor-pointer">
          <option value="All">All Categories</option>
          {complaintCategories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>

        {/* Priority Filter */}
        <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm text-muted-foreground outline-none cursor-pointer">
          {priorities.map((p) => <option key={p} value={p}>{p === "All" ? "All Priorities" : p}</option>)}
        </select>

        <div className="relative">
          <button onClick={() => setFilterOpen(!filterOpen)} className="flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm text-muted-foreground hover:bg-muted transition-colors">
            <Filter className="h-4 w-4" /> Status <ChevronDown className="h-3 w-3" />
          </button>
          <AnimatePresence>
            {filterOpen && (
              <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} className="absolute right-0 top-full mt-2 z-50 glass-card rounded-lg p-2 min-w-[160px]">
                {statuses.map((s) => (
                  <button key={s} onClick={() => { setFilterStatus(s); setFilterOpen(false); }} className={`w-full text-left rounded-md px-3 py-1.5 text-sm transition-colors ${filterStatus === s ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted"}`}>
                    {s}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Results count + View Toggle */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">{filtered.length} complaint{filtered.length !== 1 ? "s" : ""} found</p>
        <div className="flex items-center gap-1 rounded-lg border border-border p-0.5">
          <button onClick={() => setViewMode("list")} className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${viewMode === "list" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
            <List className="h-3.5 w-3.5" /> List
          </button>
          <button onClick={() => setViewMode("map")} className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${viewMode === "map" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
            <Globe className="h-3.5 w-3.5" /> India Map
          </button>
        </div>
      </div>

      {/* Map View */}
      {viewMode === "map" && (
        <div className="glass-card rounded-xl overflow-hidden border border-border">
          <div ref={mapContainerRef} className="h-[500px] w-full z-0" />
        </div>
      )}

      {/* Complaint Cards */}
      {viewMode === "list" && <div className="space-y-3">
        {filtered.map((c, i) => (
          <motion.div
            key={c.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
            className={`glass-card rounded-xl p-5 hover:border-primary/20 transition-all ${selectedComplaint?.id === c.id ? "border-primary/30" : ""}`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1 cursor-pointer" onClick={() => setSelectedComplaint(selectedComplaint?.id === c.id ? null : c)}>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-mono text-xs text-primary">{c.id}</span>
                  <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[c.status] || "bg-muted text-muted-foreground"}`}>{c.status}</span>
                  <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${urgencyColors[c.urgency] || "bg-muted text-muted-foreground"}`}>{c.urgency}</span>
                  <span className="text-xs text-muted-foreground/60 bg-muted/50 rounded-full px-2 py-0.5">{c.category}</span>
                  {c.source === "filed" && (
                    <span className="text-[10px] text-primary bg-primary/10 rounded-full px-2 py-0.5 font-medium">Filed by Citizen</span>
                  )}
                </div>
                <h3 className="mt-2 font-display font-semibold text-foreground">{c.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground line-clamp-1">{c.description}</p>
                <div className="mt-3 flex gap-4 text-xs text-muted-foreground flex-wrap">
                  <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {c.location}</span>
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {c.date}</span>
                  {c.assignedOfficer && <span className="flex items-center gap-1"><User className="h-3 w-3" /> {c.assignedOfficer}</span>}
                  {c.citizenName && <span className="flex items-center gap-1"><User className="h-3 w-3" /> {c.citizenName}</span>}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1.5 ml-4 shrink-0">
                <button onClick={() => setDetailView(c)} title="View Details" className="rounded-lg p-2 text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors">
                  <Eye className="h-4 w-4" />
                </button>
                {c.coordinates && (
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${c.coordinates.lat}&mlon=${c.coordinates.lng}#map=16/${c.coordinates.lat}/${c.coordinates.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="View on Map"
                    className="rounded-lg p-2 text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors"
                  >
                    <Map className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>

            {/* Expanded Timeline */}
            <AnimatePresence>
              {selectedComplaint?.id === c.id && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <div className="mt-4">
                    <StatusTimeline currentStatus={c.status} />
                  </div>
                  <div className="mt-4 glass-card rounded-lg p-4 space-y-2">
                    <h4 className="text-xs font-semibold text-foreground">Investigation Notes</h4>
                    <div className="space-y-1.5 text-xs text-muted-foreground">
                      <p className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-primary" /> Complaint received and logged — {c.date}</p>
                      {c.status !== "Filed" && c.status !== "Submitted" && <p className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-warning" /> Under review by department — Processing</p>}
                      {(c.status === "Investigating" || c.status === "Resolved") && <p className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-primary" /> Investigation started by {c.assignedOfficer || "officer"}</p>}
                      {c.status === "Resolved" && <p className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-success" /> Case resolved successfully</p>}
                    </div>
                  </div>
                  {c.files && c.files.length > 0 && (
                    <div className="mt-3">
                      <h4 className="text-xs font-semibold text-foreground mb-2">Evidence ({c.files.length} files)</h4>
                      <div className="flex flex-wrap gap-2">
                        {c.files.map((f, fi) => {
                          const Icon = fileTypeIcons[f.type] || FileText;
                          return (
                            <span key={fi} className="flex items-center gap-1.5 rounded-lg bg-muted/30 px-3 py-1.5 text-xs text-muted-foreground">
                              <Icon className="h-3 w-3 text-primary" /> {f.name}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  <div className="mt-3 flex gap-2">
                    <button onClick={() => setDetailView(c)} className="flex items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/20 transition-colors">
                      <Eye className="h-3 w-3" /> Full Details
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
        {filtered.length === 0 && (
          <div className="glass-card rounded-xl p-12 text-center">
            <Search className="h-12 w-12 mx-auto text-muted-foreground/30 mb-3" />
            <p className="text-muted-foreground">No complaints found matching your criteria</p>
          </div>
        )}
      </div>}
    </div>
  );
}
