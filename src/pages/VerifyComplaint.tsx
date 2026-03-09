import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle, Shield, MapPin, ArrowLeft, AlertTriangle } from "lucide-react";

function maskName(name: string) {
  if (!name || name === "N/A") return "N/A";
  const parts = name.split(" ");
  return parts.map((p, i) => (i === 0 ? p : p.charAt(0) + ".")).join(" ");
}

function maskPhone(phone: string) {
  if (!phone || phone === "N/A") return "N/A";
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 4) return phone;
  return digits.slice(0, 2) + "XXXXXX" + digits.slice(-2);
}

export default function VerifyComplaint() {
  const { complaintId } = useParams();

  // Read real complaint data from localStorage
  const stored = JSON.parse(localStorage.getItem("complaints") || "{}");
  const data = complaintId ? stored[complaintId] : null;

  if (!data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-lg text-center space-y-6"
        >
          <AlertTriangle className="h-16 w-16 mx-auto text-warning" />
          <h1 className="text-2xl font-display font-bold text-foreground">
            Complaint Not Found
          </h1>
          <p className="text-sm text-muted-foreground">
            No complaint with ID <span className="font-mono text-primary">{complaintId}</span> was found in the system.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </Link>
        </motion.div>
      </div>
    );
  }

  const formattedDate = new Date(data.date).toLocaleDateString("en-IN", { dateStyle: "full" });

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg space-y-6"
      >
        {/* Header */}
        <div className="text-center space-y-2">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 0.2 }}
          >
            <Shield className="h-16 w-16 mx-auto text-primary" />
          </motion.div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Complaint Verification
          </h1>
          <p className="text-sm text-muted-foreground">
            Smart Police Complaint & Crime Management System
          </p>
        </div>

        {/* Verification Badge */}
        <div className="glass-card rounded-xl p-4 flex items-center gap-3 border-l-4 border-l-success">
          <CheckCircle className="h-6 w-6 text-success shrink-0" />
          <div>
            <p className="text-sm font-semibold text-success">Verified Complaint</p>
            <p className="text-xs text-muted-foreground">
              This complaint has been verified as authentic and is registered in our system.
            </p>
          </div>
        </div>

        {/* Complaint Details */}
        <div className="glass-card rounded-xl p-6 space-y-4">
          <h2 className="text-xs font-semibold text-primary uppercase tracking-wider">
            Complaint Details
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              ["Complaint ID", data.complaintId],
              ["Category", data.category],
              ["Title", data.title],
              ["Status", data.status],
              ["Priority", data.priority],
              ["Submission Date", formattedDate],
            ].map(([label, value]) => (
              <div
                key={label}
                className={`rounded-lg bg-muted/30 px-3 py-2 ${label === "Title" || label === "Submission Date" ? "col-span-2" : ""}`}
              >
                <span className="text-[10px] text-muted-foreground">{label}</span>
                <p className="text-foreground text-sm">{value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Citizen Details (Partially Hidden) */}
        <div className="glass-card rounded-xl p-6 space-y-4">
          <h2 className="text-xs font-semibold text-primary uppercase tracking-wider">
            Citizen Details
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-muted/30 px-3 py-2">
              <span className="text-[10px] text-muted-foreground">Name</span>
              <p className="text-foreground text-sm">{maskName(data.citizenName || "N/A")}</p>
            </div>
            <div className="rounded-lg bg-muted/30 px-3 py-2">
              <span className="text-[10px] text-muted-foreground">Phone</span>
              <p className="text-foreground text-sm font-mono">{maskPhone(data.citizenPhone || "N/A")}</p>
            </div>
          </div>
        </div>

        {/* Location */}
        <div className="glass-card rounded-xl p-6 space-y-4">
          <h2 className="text-xs font-semibold text-primary uppercase tracking-wider flex items-center gap-2">
            <MapPin className="h-4 w-4" /> Incident Location
          </h2>
          <div className="rounded-lg bg-muted/30 px-3 py-2">
            <span className="text-[10px] text-muted-foreground">Address</span>
            <p className="text-foreground text-sm">{data.location || "N/A"}</p>
          </div>
          {data.coordinates && (
            <div className="rounded-xl overflow-hidden border border-border h-48">
              <iframe
                title="Location Map"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${data.coordinates.lng - 0.01},${data.coordinates.lat - 0.01},${data.coordinates.lng + 0.01},${data.coordinates.lat + 0.01}&layer=mapnik&marker=${data.coordinates.lat},${data.coordinates.lng}`}
              />
            </div>
          )}
        </div>

        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </Link>
        </div>

        <p className="text-[10px] text-center text-muted-foreground">
          Smart Police Complaint & Crime Management System — Official Verification
        </p>
      </motion.div>
    </div>
  );
}
