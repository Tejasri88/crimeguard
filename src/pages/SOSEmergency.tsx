import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Siren, MapPin, Phone, Shield, Radio, Clock, Navigation, CheckCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useSOSAlerts, canTriggerSOS, markSOSTriggered } from "@/hooks/useSOSAlerts";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export default function SOSEmergency() {
  const [activated, setActivated] = useState(false);
  const [locating, setLocating] = useState(false);
  const [alertData, setAlertData] = useState<{
    id: string;
    latitude: number;
    longitude: number;
    address: string;
    time: string;
  } | null>(null);
  const { triggerSOS } = useSOSAlerts();
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  // Render map when alert is active
  useEffect(() => {
    if (!alertData || !mapRef.current) return;
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapRef.current).setView([alertData.latitude, alertData.longitude], 15);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);

    const icon = L.icon({
      iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
      iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
      shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
    });

    L.marker([alertData.latitude, alertData.longitude], { icon })
      .addTo(map)
      .bindPopup("<strong>🚨 Your SOS Location</strong>")
      .openPopup();

    // Pulsing circle
    L.circle([alertData.latitude, alertData.longitude], {
      radius: 200, color: "red", fillColor: "red", fillOpacity: 0.1, weight: 2,
    }).addTo(map);

    mapInstanceRef.current = map;
    setTimeout(() => map.invalidateSize(), 100);

    return () => { map.remove(); mapInstanceRef.current = null; };
  }, [alertData]);

  const handleSOS = () => {
    if (!canTriggerSOS()) {
      toast.warning("⏳ SOS Cooldown", {
        description: "You can trigger SOS again after 60 seconds.",
        duration: 4000,
      });
      return;
    }

    setLocating(true);

    if (!navigator.geolocation) {
      // Fallback to default India location
      fireSOS(17.4126, 78.4482, "Hyderabad, Telangana, India");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        // Reverse geocode
        let address = `${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E`;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&accept-language=en`
          );
          const data = await res.json();
          if (data.display_name) {
            address = data.display_name;
          }
        } catch {
          // keep coordinate-based address
        }
        fireSOS(latitude, longitude, address);
      },
      () => {
        // Geolocation denied — fallback
        fireSOS(17.4126, 78.4482, "Hyderabad, Telangana, India (approximate)");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const fireSOS = (latitude: number, longitude: number, address: string) => {
    const alert = triggerSOS({
      citizen: "Citizen User",
      phone: "+91 98XXXXXXXX",
      latitude,
      longitude,
      location: address,
    });

    markSOSTriggered();
    setLocating(false);
    setActivated(true);
    setAlertData({
      id: alert.id,
      latitude,
      longitude,
      address,
      time: alert.time,
    });

    toast.error("🚨 SOS ALERT SENT!", {
      description: "Your GPS location has been shared with the nearest police station. Help is on the way.",
      duration: 8000,
    });
  };

  const handleCancel = () => {
    setActivated(false);
    setAlertData(null);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-display font-bold text-foreground">Emergency SOS</h1>
        <p className="mt-2 text-muted-foreground">Press the button to alert nearby police immediately</p>
      </div>

      {/* SOS Button */}
      <motion.button
        onClick={handleSOS}
        whileTap={{ scale: 0.95 }}
        disabled={locating}
        className={`relative flex h-48 w-48 items-center justify-center rounded-full transition-all ${
          activated ? "bg-destructive glow-danger" : "bg-destructive/80 hover:bg-destructive"
        } disabled:opacity-70`}
      >
        {activated && (
          <motion.div
            className="absolute inset-0 rounded-full border-4 border-destructive"
            animate={{ scale: [1, 1.5, 1], opacity: [1, 0, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
        )}
        <div className="text-center">
          {locating ? (
            <Loader2 className="h-16 w-16 mx-auto text-destructive-foreground animate-spin" />
          ) : (
            <Siren className={`h-16 w-16 mx-auto text-destructive-foreground ${activated ? "animate-pulse-glow" : ""}`} />
          )}
          <span className="mt-2 block text-lg font-display font-bold text-destructive-foreground">
            {locating ? "LOCATING..." : activated ? "ALERT SENT" : "SOS"}
          </span>
        </div>
      </motion.button>

      {activated && alertData && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full space-y-4"
        >
          {/* Confirmation Card */}
          <div className="glass-card rounded-xl p-5 border-destructive/30">
            <div className="flex items-center gap-2 text-destructive mb-3">
              <Radio className="h-4 w-4 animate-pulse-glow" />
              <span className="text-sm font-semibold">Live — Emergency Response Active</span>
            </div>

            <div className="rounded-lg bg-success/10 border border-success/30 p-3 mb-4">
              <div className="flex items-center gap-2 text-success text-sm font-semibold">
                <CheckCircle className="h-4 w-4" />
                Emergency alert sent successfully. Police have been notified.
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <Shield className="h-4 w-4 text-primary" />
                <span className="text-muted-foreground">Alert ID: <span className="font-mono text-foreground">{alertData.id}</span></span>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span className="text-muted-foreground">{alertData.address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Navigation className="h-4 w-4 text-primary" />
                <span className="text-muted-foreground font-mono text-xs">
                  {alertData.latitude.toFixed(6)}, {alertData.longitude.toFixed(6)}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 text-primary" />
                <span className="text-muted-foreground">Alert sent at {alertData.time}</span>
              </div>
              <div className="flex items-center gap-3">
                <Shield className="h-4 w-4 text-primary" />
                <span className="text-muted-foreground">Nearest Station: Central Police Station</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-primary" />
                <span className="text-muted-foreground">Dispatching patrol unit... ETA: 4 minutes</span>
              </div>
            </div>
          </div>

          {/* Live Map */}
          <div className="glass-card rounded-xl overflow-hidden border border-border">
            <div ref={mapRef} className="h-52 w-full z-0" />
          </div>

          <button
            onClick={handleCancel}
            className="w-full rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted transition-colors"
          >
            Cancel Emergency Alert
          </button>
        </motion.div>
      )}
    </div>
  );
}
