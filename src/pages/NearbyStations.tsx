import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import {
  MapPin, Phone, Navigation, Shield, Search, Loader2, ExternalLink,
  Building2, Clock, Star, Filter, ChevronDown
} from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface PoliceStation {
  name: string;
  address: string;
  city: string;
  state: string;
  phone: string;
  lat: number;
  lng: number;
}

const INDIA_STATIONS: PoliceStation[] = [
  { name: "Banjara Hills Police Station", address: "Road No. 12, Banjara Hills", city: "Hyderabad", state: "Telangana", phone: "+91 40 2335 3504", lat: 17.4156, lng: 78.4347 },
  { name: "Jubilee Hills Police Station", address: "Road No. 36, Jubilee Hills", city: "Hyderabad", state: "Telangana", phone: "+91 40 2354 1836", lat: 17.4319, lng: 78.4073 },
  { name: "Madhapur Police Station", address: "Ayyappa Society, Madhapur", city: "Hyderabad", state: "Telangana", phone: "+91 40 2311 1552", lat: 17.4486, lng: 78.3908 },
  { name: "Cyberabad Police Station", address: "HITEC City, Cyberabad", city: "Hyderabad", state: "Telangana", phone: "+91 40 2785 3413", lat: 17.4435, lng: 78.3772 },
  { name: "Gachibowli Police Station", address: "Gachibowli Main Road", city: "Hyderabad", state: "Telangana", phone: "+91 40 2300 1234", lat: 17.4401, lng: 78.3489 },
  { name: "Kukatpally Police Station", address: "KPHB Colony, Kukatpally", city: "Hyderabad", state: "Telangana", phone: "+91 40 2305 6789", lat: 17.4947, lng: 78.3996 },
  { name: "Connaught Place Police Station", address: "Connaught Place, Central Delhi", city: "New Delhi", state: "Delhi", phone: "+91 11 2341 5431", lat: 28.6315, lng: 77.2167 },
  { name: "India Gate Police Station", address: "India Gate Circle", city: "New Delhi", state: "Delhi", phone: "+91 11 2301 9876", lat: 28.6129, lng: 77.2295 },
  { name: "Chandni Chowk Police Station", address: "Chandni Chowk Main Road", city: "New Delhi", state: "Delhi", phone: "+91 11 2396 2340", lat: 28.6506, lng: 77.2310 },
  { name: "Andheri Police Station", address: "SV Road, Andheri West", city: "Mumbai", state: "Maharashtra", phone: "+91 22 2672 1212", lat: 19.1197, lng: 72.8464 },
  { name: "Bandra Police Station", address: "Hill Road, Bandra West", city: "Mumbai", state: "Maharashtra", phone: "+91 22 2640 1414", lat: 19.0596, lng: 72.8295 },
  { name: "Colaba Police Station", address: "Shahid Bhagat Singh Road, Colaba", city: "Mumbai", state: "Maharashtra", phone: "+91 22 2285 1515", lat: 18.9067, lng: 72.8147 },
  { name: "Whitefield Police Station", address: "Whitefield Main Road", city: "Bengaluru", state: "Karnataka", phone: "+91 80 2845 2310", lat: 12.9698, lng: 77.7500 },
  { name: "Koramangala Police Station", address: "80 Feet Road, Koramangala", city: "Bengaluru", state: "Karnataka", phone: "+91 80 2552 1490", lat: 12.9352, lng: 77.6245 },
  { name: "Indiranagar Police Station", address: "CMH Road, Indiranagar", city: "Bengaluru", state: "Karnataka", phone: "+91 80 2520 3456", lat: 12.9784, lng: 77.6408 },
  { name: "T. Nagar Police Station", address: "South Usman Road, T. Nagar", city: "Chennai", state: "Tamil Nadu", phone: "+91 44 2434 1245", lat: 13.0418, lng: 80.2341 },
  { name: "Adyar Police Station", address: "LB Road, Adyar", city: "Chennai", state: "Tamil Nadu", phone: "+91 44 2441 5678", lat: 13.0067, lng: 80.2564 },
  { name: "MG Road Police Station", address: "MG Road, Camp", city: "Pune", state: "Maharashtra", phone: "+91 20 2636 2345", lat: 18.5196, lng: 73.8553 },
  { name: "Salt Lake Police Station", address: "Sector V, Salt Lake City", city: "Kolkata", state: "West Bengal", phone: "+91 33 2357 1234", lat: 22.5804, lng: 88.4168 },
  { name: "Navrangpura Police Station", address: "CG Road, Navrangpura", city: "Ahmedabad", state: "Gujarat", phone: "+91 79 2640 9876", lat: 23.0378, lng: 72.5600 },
  { name: "Varanasi Cantt Police Station", address: "The Mall Road, Cantt", city: "Varanasi", state: "Uttar Pradesh", phone: "+91 542 250 1234", lat: 25.3176, lng: 82.9739 },
  { name: "Jaipur City Police Station", address: "MI Road, C-Scheme", city: "Jaipur", state: "Rajasthan", phone: "+91 141 256 7890", lat: 26.9124, lng: 75.7873 },
];

function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const defaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
});

const userIcon = L.divIcon({
  html: '<div style="background:hsl(192,91%,52%);width:18px;height:18px;border-radius:50%;border:3px solid white;box-shadow:0 0 10px hsl(192,91%,52%,0.6);"></div>',
  className: "",
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

export default function NearbyStations() {
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [userAddress, setUserAddress] = useState("Detecting your location...");
  const [locating, setLocating] = useState(true);
  const [search, setSearch] = useState("");
  const [filterState, setFilterState] = useState("All");
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  // Detect location
  useEffect(() => {
    if (!navigator.geolocation) {
      setUserLocation({ lat: 17.4126, lng: 78.4482 });
      setUserAddress("Hyderabad, Telangana, India (default)");
      setLocating(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(loc);
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${loc.lat}&lon=${loc.lng}&format=json&accept-language=en`);
          const data = await res.json();
          const city = data.address?.city || data.address?.town || data.address?.village || "";
          const state = data.address?.state || "";
          setUserAddress(city && state ? `${city}, ${state}, India` : data.display_name || "Location detected");
        } catch {
          setUserAddress(`${loc.lat.toFixed(4)}°N, ${loc.lng.toFixed(4)}°E`);
        }
        setLocating(false);
      },
      () => {
        setUserLocation({ lat: 17.4126, lng: 78.4482 });
        setUserAddress("Hyderabad, Telangana, India (default)");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  const states = useMemo(() => ["All", ...Array.from(new Set(INDIA_STATIONS.map((s) => s.state))).sort()], []);

  const sortedStations = useMemo(() => {
    if (!userLocation) return INDIA_STATIONS;
    return [...INDIA_STATIONS]
      .map((s) => ({ ...s, distance: haversineDistance(userLocation.lat, userLocation.lng, s.lat, s.lng) }))
      .sort((a, b) => a.distance - b.distance);
  }, [userLocation]);

  const filteredStations = useMemo(() => {
    return sortedStations.filter((s) => {
      const matchesSearch = !search ||
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.city.toLowerCase().includes(search.toLowerCase()) ||
        s.address.toLowerCase().includes(search.toLowerCase());
      const matchesState = filterState === "All" || s.state === filterState;
      return matchesSearch && matchesState;
    });
  }, [sortedStations, search, filterState]);

  const nearestStation = sortedStations[0];

  // Map
  useEffect(() => {
    if (!mapContainerRef.current || !userLocation) return;
    if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }

    const map = L.map(mapContainerRef.current).setView([userLocation.lat, userLocation.lng], 12);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    // User marker
    L.marker([userLocation.lat, userLocation.lng], { icon: userIcon })
      .addTo(map)
      .bindPopup("<strong>📍 Your Location</strong>")
      .openPopup();

    // Station markers
    filteredStations.slice(0, 15).forEach((s) => {
      const dist = "distance" in s ? `${(s as any).distance.toFixed(1)} km` : "";
      L.marker([s.lat, s.lng], { icon: defaultIcon })
        .addTo(map)
        .bindPopup(
          '<div style="min-width:160px">' +
          '<strong style="font-size:13px">🏛️ ' + s.name + '</strong><br/>' +
          '<span style="font-size:11px;color:#666">' + s.address + '</span><br/>' +
          '<span style="font-size:11px">📞 ' + s.phone + '</span>' +
          (dist ? '<br/><span style="font-size:11px;font-weight:600;color:#0ea5e9">📏 ' + dist + '</span>' : '') +
          '</div>'
        );
    });

    mapRef.current = map;
    setTimeout(() => map.invalidateSize(), 100);
    return () => { map.remove(); mapRef.current = null; };
  }, [userLocation, filteredStations]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Nearby Police Stations</h1>
        <p className="text-sm text-muted-foreground">Find and navigate to the nearest police station in India</p>
      </div>

      {/* Location + Recommendation Bar */}
      <div className="grid md:grid-cols-2 gap-4">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-xl p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-10 w-10 rounded-lg bg-primary/20 flex items-center justify-center">
              <MapPin className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground">Your Location</h3>
              <p className="text-xs text-muted-foreground">
                {locating ? (
                  <span className="flex items-center gap-1"><Loader2 className="h-3 w-3 animate-spin" /> Detecting GPS...</span>
                ) : userAddress}
              </p>
            </div>
          </div>
          {userLocation && (
            <p className="text-[10px] text-muted-foreground font-mono">
              {userLocation.lat.toFixed(6)}, {userLocation.lng.toFixed(6)}
            </p>
          )}
        </motion.div>

        {nearestStation && "distance" in nearestStation && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="glass-card rounded-xl p-5 border-primary/20">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-10 w-10 rounded-lg bg-success/20 flex items-center justify-center">
                <Star className="h-5 w-5 text-success" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">Recommended Station</h3>
                <p className="text-xs text-success font-medium">Nearest to your location</p>
              </div>
            </div>
            <p className="text-sm font-medium text-foreground">{nearestStation.name}</p>
            <p className="text-xs text-muted-foreground">{(nearestStation as any).distance.toFixed(1)} km away · {nearestStation.city}, {nearestStation.state}</p>
            <div className="flex gap-2 mt-3">
              <a
                href={`tel:${nearestStation.phone}`}
                className="flex items-center gap-1 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/20 transition-colors"
              >
                <Phone className="h-3 w-3" /> Call
              </a>
              <button
                onClick={() => {
                  const url = `https://www.google.com/maps/dir/?api=1&destination=${nearestStation.lat},${nearestStation.lng}`;
                  navigator.clipboard.writeText(url).then(() => {
                    toast.success("Directions link copied!", { description: "Paste it in your browser to open Google Maps directions." });
                  });
                }}
                className="flex items-center gap-1 rounded-lg bg-success/10 px-3 py-1.5 text-xs font-medium text-success hover:bg-success/20 transition-colors"
              >
                <Navigation className="h-3 w-3" /> Directions
              </button>
            </div>
          </motion.div>
        )}
      </div>

      {/* Map */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="glass-card rounded-xl overflow-hidden border border-border">
        <div ref={mapContainerRef} className="h-[400px] w-full z-0" />
      </motion.div>

      {/* Search & Filter */}
      <div className="flex flex-wrap gap-3">
        <div className="flex flex-1 min-w-[200px] items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by station name, city, or area..."
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
          />
        </div>
        <select
          value={filterState}
          onChange={(e) => setFilterState(e.target.value)}
          className="rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm text-muted-foreground outline-none cursor-pointer"
        >
          {states.map((s) => (
            <option key={s} value={s}>{s === "All" ? "All States" : s}</option>
          ))}
        </select>
      </div>

      <p className="text-xs text-muted-foreground">{filteredStations.length} station{filteredStations.length !== 1 ? "s" : ""} found</p>

      {/* Station Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredStations.map((s, i) => (
          <motion.div
            key={s.name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
            className="glass-card rounded-xl p-5 hover:border-primary/20 transition-all"
          >
            <div className="flex items-start gap-3 mb-3">
              <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <Building2 className="h-4 w-4 text-primary" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-display font-semibold text-foreground leading-tight">{s.name}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">{s.address}</p>
                <p className="text-[10px] text-muted-foreground">{s.city}, {s.state}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 mb-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> {s.phone}</span>
              {"distance" in s && (
                <span className="flex items-center gap-1 text-primary font-semibold">
                  <Navigation className="h-3 w-3" /> {(s as any).distance.toFixed(1)} km
                </span>
              )}
            </div>

            <div className="flex gap-2">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  if (mapRef.current) {
                    mapRef.current.flyTo([s.lat, s.lng], 16, { duration: 1 });
                  }
                  mapContainerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                }}
                className="flex items-center gap-1 rounded-lg bg-muted/50 px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <MapPin className="h-3 w-3" /> View on Map
              </button>
              <a
                href={`tel:${s.phone}`}
                className="flex items-center gap-1 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/20 transition-colors"
              >
                <Phone className="h-3 w-3" /> Call
              </a>
              <button
                onClick={() => {
                  const url = `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}`;
                  navigator.clipboard.writeText(url).then(() => {
                    toast.success("Directions link copied!", { description: "Paste it in your browser to open Google Maps directions." });
                  });
                }}
                className="flex items-center gap-1 rounded-lg bg-success/10 px-3 py-1.5 text-xs font-medium text-success hover:bg-success/20 transition-colors"
              >
                <ExternalLink className="h-3 w-3" /> Directions
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
