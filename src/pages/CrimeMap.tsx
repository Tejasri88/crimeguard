import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { MapPin, AlertTriangle, Shield, Navigation } from "lucide-react";
import { useAllComplaints } from "@/hooks/useAllComplaints";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const policeStations = [
  { name: "Hyderabad Central PS", distance: "0.5 km", officers: 12 },
  { name: "Mumbai Crime Branch", distance: "1.2 km", officers: 8 },
  { name: "Delhi Cyber Cell", distance: "2.1 km", officers: 15 },
];

const defaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const severityColors: Record<string, string> = {
  Critical: "text-destructive",
  High: "text-warning",
  Medium: "text-primary",
  Low: "text-success",
};

export default function CrimeMap() {
  const { allComplaints } = useAllComplaints();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const map = L.map(mapContainerRef.current).setView([20.5937, 78.9629], 5);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    allComplaints.forEach((c) => {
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

    mapRef.current = map;
    setTimeout(() => map.invalidateSize(), 100);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [allComplaints]);

  const complaintsWithCoords = allComplaints.filter((c) => c.coordinates);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Crime Map</h1>
        <p className="text-sm text-muted-foreground">Real-time crime locations across India — {complaintsWithCoords.length} incidents mapped</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Leaflet Map */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="lg:col-span-2 glass-card rounded-xl overflow-hidden"
        >
          <div ref={mapContainerRef} className="h-[500px] w-full z-0" />
        </motion.div>

        {/* Side Panel */}
        <div className="space-y-4">
          {/* Nearby Stations */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass-card rounded-xl p-5">
            <h3 className="font-display font-semibold text-foreground mb-3 flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" /> Nearby Stations
            </h3>
            <div className="space-y-3">
              {policeStations.map((station) => (
                <div key={station.name} className="flex items-center justify-between rounded-lg bg-muted/50 p-3">
                  <div>
                    <p className="text-sm font-medium text-foreground">{station.name}</p>
                    <p className="text-xs text-muted-foreground">{station.officers} officers on duty</p>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-primary">
                    <Navigation className="h-3 w-3" />
                    {station.distance}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Recent Incidents from live data */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="glass-card rounded-xl p-5">
            <h3 className="font-display font-semibold text-foreground mb-3 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-warning" /> Recent Incidents
            </h3>
            <div className="space-y-2">
              {allComplaints.slice(0, 6).map((c) => (
                <div key={c.id} className="flex items-center gap-3 rounded-lg bg-muted/50 p-2.5">
                  <MapPin className={`h-4 w-4 shrink-0 ${severityColors[c.urgency] || "text-primary"}`} />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-foreground truncate">{c.category} — {c.title}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{c.location}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
