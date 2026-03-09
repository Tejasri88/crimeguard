import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import VoiceRecorder from "@/components/VoiceRecorder";
import {
  Upload, MapPin, Mic, Send, FileText, Camera, User, Phone, Mail, Home,
  AlertTriangle, Brain, X, CheckCircle, Image, Video, FileAudio, Loader2
} from "lucide-react";
import { complaintCategories, urgencyLevels } from "@/lib/mock-data";
import { toast } from "sonner";
import IndiaMapPicker from "@/components/IndiaMapPicker";
import ComplaintReport from "@/components/ComplaintReport";

const categoryIcons: Record<string, string> = {
  Theft: "🔒", Cybercrime: "💻", Fraud: "💳", "Missing Person": "🔍",
  Harassment: "⚠️", Accident: "🚗", Violence: "👊", Other: "📋",
};

const priorityKeywords: Record<string, string[]> = {
  Emergency: ["kidnap", "murder", "armed", "hostage", "bomb", "shooting"],
  High: ["violence", "assault", "robbery", "threat", "weapon", "missing child"],
  Medium: ["theft", "fraud", "harassment", "vandalism", "burglary"],
  Low: ["noise", "parking", "minor", "lost", "complaint"],
};

function detectPriority(text: string, category: string): string {
  const lower = text.toLowerCase() + " " + category.toLowerCase();
  for (const [level, keywords] of Object.entries(priorityKeywords)) {
    if (keywords.some((k) => lower.includes(k))) return level;
  }
  return "Medium";
}

function detectCategory(text: string): string {
  const lower = text.toLowerCase();
  if (/hack|phish|online|cyber|scam email|malware/.test(lower)) return "Cybercrime";
  if (/stol|theft|rob|burglar|break.?in/.test(lower)) return "Theft";
  if (/fraud|fake|identity|credit card/.test(lower)) return "Fraud";
  if (/missing|disappear|lost person/.test(lower)) return "Missing Person";
  if (/harass|stalk|bully|threaten/.test(lower)) return "Harassment";
  if (/accident|crash|collision/.test(lower)) return "Accident";
  if (/violen|assault|attack|fight|beat/.test(lower)) return "Violence";
  return "";
}

type UploadedFile = { name: string; size: string; type: string; preview?: string };

export default function FileComplaint() {
  const [category, setCategory] = useState("");
  const [urgency, setUrgency] = useState("");
  const [description, setDescription] = useState("");
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number } | null>(null);
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState("");
  const [voiceFileUrl, setVoiceFileUrl] = useState("");
  const [voiceLanguage, setVoiceLanguage] = useState("");
  const [voiceDuration, setVoiceDuration] = useState(0);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [citizenName, setCitizenName] = useState("");
  const [citizenPhone, setCitizenPhone] = useState("");
  const [citizenEmail, setCitizenEmail] = useState("");
  const [citizenAddress, setCitizenAddress] = useState("");
  const [complaintId, setComplaintId] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDescriptionChange = (text: string) => {
    setDescription(text);
    if (text.length > 30) {
      const detected = detectCategory(text);
      const priority = detectPriority(text, category || detected);
      if (detected && !category) {
        setCategory(detected);
        setAiSuggestion(`AI detected: "${detected}" category, ${priority} priority`);
      } else {
        setAiSuggestion(`AI assessment: ${priority} priority based on description`);
      }
      if (!urgency) setUrgency(priority === "Emergency" ? "Critical" : priority);
    } else {
      setAiSuggestion("");
    }
  };

  const handleGetLocation = () => {
    setGettingLocation(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setCoordinates({ lat, lng });
          setLocation(`${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E`);
          setGettingLocation(false);
          toast.success("Location captured successfully");
        },
        () => {
          setLocation("New Delhi, India (simulated)");
          setCoordinates({ lat: 28.6139, lng: 77.209 });
          setGettingLocation(false);
          toast.info("Using simulated location");
        }
      );
    } else {
      setLocation("New Delhi, India (simulated)");
      setCoordinates({ lat: 28.6139, lng: 77.209 });
      setGettingLocation(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newFiles = Array.from(e.target.files || []);
    const uploaded: UploadedFile[] = newFiles.map((f) => ({
      name: f.name,
      size: (f.size / 1024 / 1024).toFixed(2) + " MB",
      type: f.type.startsWith("image") ? "image" : f.type.startsWith("video") ? "video" : f.type.startsWith("audio") ? "audio" : "document",
      preview: f.type.startsWith("image") ? URL.createObjectURL(f) : undefined,
    }));
    setFiles((prev) => [...prev, ...uploaded]);
  };

  const removeFile = (index: number) => setFiles((prev) => prev.filter((_, i) => i !== index));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!category || !title || !description) {
      toast.error("Please fill in all required fields");
      return;
    }
    const id = `CMP-2026-${String(Math.floor(Math.random() * 900) + 100).padStart(3, "0")}`;
    setComplaintId(id);

    // Store complaint data for QR verification
    const complaintData = {
      complaintId: id,
      title,
      category,
      priority: urgency || "Medium",
      status: "Submitted",
      description,
      location,
      coordinates,
      citizenName,
      citizenPhone,
      citizenEmail,
      citizenAddress,
      files: files.map(f => ({ name: f.name, type: f.type })),
      date: new Date().toISOString(),
      voiceFileUrl: voiceFileUrl || null,
      voiceLanguage: voiceLanguage || null,
      voiceDuration: voiceDuration || null,
    };
    const stored = JSON.parse(localStorage.getItem("complaints") || "{}");
    stored[id] = complaintData;
    localStorage.setItem("complaints", JSON.stringify(stored));

    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card rounded-2xl p-10 text-center space-y-6">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.2 }}>
            <CheckCircle className="h-20 w-20 mx-auto text-success" />
          </motion.div>
          <h1 className="text-3xl font-display font-bold text-foreground">Complaint Filed Successfully!</h1>
          <div className="glass-card rounded-xl p-6 space-y-4 text-left">
            <div className="flex justify-between"><span className="text-muted-foreground text-sm">Complaint ID</span><span className="font-mono text-primary font-bold">{complaintId}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground text-sm">Status</span><span className="inline-flex rounded-full bg-secondary/20 px-3 py-0.5 text-xs font-medium text-secondary">Submitted</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground text-sm">Category</span><span className="text-foreground text-sm">{category}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground text-sm">Priority</span><span className="text-foreground text-sm">{urgency || "Medium"}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground text-sm">Assigned Station</span><span className="text-foreground text-sm">Central Police Station</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground text-sm">Est. Response</span><span className="text-foreground text-sm">Within 24 hours</span></div>
          </div>
          <p className="text-sm text-muted-foreground">You will receive real-time updates on your complaint status.</p>

          {/* Complaint Report with PDF + Print + QR */}
          <ComplaintReport
            complaintId={complaintId}
            title={title}
            category={category}
            priority={urgency || "Medium"}
            description={description}
            location={location}
            coordinates={coordinates}
            files={files}
            citizenInfo={{
              name: citizenName,
              phone: citizenPhone,
              email: citizenEmail,
              address: citizenAddress,
            }}
          />

          <button onClick={() => { setSubmitted(false); setCategory(""); setTitle(""); setDescription(""); setUrgency(""); setLocation(""); setCoordinates(null); setFiles([]); setAiSuggestion(""); setCitizenName(""); setCitizenPhone(""); setCitizenEmail(""); setCitizenAddress(""); setComplaintId(""); setVoiceFileUrl(""); setVoiceLanguage(""); setVoiceDuration(0); }} className="rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-all">
            File Another Complaint
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">File a Complaint</h1>
        <p className="text-sm text-muted-foreground">Submit your complaint with all relevant details, evidence, and location</p>
      </div>

      {/* AI Suggestion Banner */}
      <AnimatePresence>
        {aiSuggestion && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="flex items-center gap-3 rounded-xl bg-secondary/10 border border-secondary/20 p-4">
              <Brain className="h-5 w-5 text-secondary shrink-0" />
              <p className="text-sm text-secondary">{aiSuggestion}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.form initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} onSubmit={handleSubmit} className="space-y-6">
        {/* Personal Info */}
        <div className="glass-card rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-display font-semibold text-foreground flex items-center gap-2"><User className="h-5 w-5 text-primary" /> Personal Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { icon: User, label: "Full Name", placeholder: "John Doe", value: citizenName, onChange: setCitizenName },
              { icon: Phone, label: "Phone Number", placeholder: "+91 98765 43210", type: "tel", value: citizenPhone, onChange: setCitizenPhone },
              { icon: Mail, label: "Email Address", placeholder: "john@example.com", type: "email", value: citizenEmail, onChange: setCitizenEmail },
              { icon: Home, label: "Address", placeholder: "123 Main Street", value: citizenAddress, onChange: setCitizenAddress },
            ].map((field) => (
              <div key={field.label}>
                <label className="text-xs font-medium text-muted-foreground">{field.label}</label>
                <div className="mt-1 flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2.5">
                  <field.icon className="h-4 w-4 text-muted-foreground shrink-0" />
                  <input type={field.type || "text"} placeholder={field.placeholder} value={field.value} onChange={(e) => field.onChange(e.target.value)} className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Crime Details */}
        <div className="glass-card rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-display font-semibold text-foreground flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-warning" /> Crime Details</h2>

          {/* Category Grid */}
          <div>
            <label className="text-xs font-medium text-muted-foreground">Crime Category *</label>
            <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-2">
              {complaintCategories.map((cat) => (
                <button key={cat} type="button" onClick={() => setCategory(cat)} className={`flex items-center gap-2 rounded-lg border p-3 text-xs font-medium transition-all ${category === cat ? "border-primary bg-primary/10 text-primary glow-primary" : "border-border bg-muted/30 text-muted-foreground hover:border-muted-foreground/30"}`}>
                  <span>{categoryIcons[cat]}</span> {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="text-xs font-medium text-muted-foreground">Complaint Title *</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Brief description of the incident" className="mt-1 w-full rounded-lg border border-border bg-muted/30 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary transition-colors" />
          </div>

          {/* Voice Complaint Recorder */}
          <VoiceRecorder
            onTranscriptionComplete={(text, language, audioUrl, duration) => {
              if (text) {
                handleDescriptionChange(description ? description + "\n\n" + text : text);
              }
              setVoiceFileUrl(audioUrl);
              setVoiceLanguage(language);
              setVoiceDuration(duration);
            }}
          />

          {/* Description */}
          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-muted-foreground">Detailed Description *</label>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">{description.length}/2000</span>
                {voiceLanguage && (
                  <span className="flex items-center gap-1 text-xs text-success">
                    <Mic className="h-3 w-3" /> Voice ({voiceLanguage.toUpperCase()})
                  </span>
                )}
              </div>
            </div>
            <textarea rows={6} maxLength={2000} value={description} onChange={(e) => handleDescriptionChange(e.target.value)} placeholder="Describe in detail: What happened? When? Who was involved? Any witnesses? (You can also use voice recording above)" className="mt-1 w-full rounded-lg border border-border bg-muted/30 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary transition-colors resize-none" />
          </div>

          {/* Urgency */}
          <div>
            <label className="text-xs font-medium text-muted-foreground">Priority Level</label>
            <div className="mt-2 flex gap-2 flex-wrap">
              {urgencyLevels.map((level) => (
                <button key={level} type="button" onClick={() => setUrgency(level)} className={`rounded-lg border px-4 py-2 text-xs font-medium transition-all ${urgency === level ? (level === "Critical" ? "border-destructive bg-destructive/20 text-destructive glow-danger" : level === "High" ? "border-destructive/60 bg-destructive/10 text-destructive" : level === "Medium" ? "border-warning bg-warning/10 text-warning" : "border-success bg-success/10 text-success") : "border-border text-muted-foreground hover:bg-muted"}`}>
                  {level}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Location */}
        <div className="glass-card rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-display font-semibold text-foreground flex items-center gap-2"><MapPin className="h-5 w-5 text-destructive" /> Incident Location</h2>
          <div className="flex items-center gap-2">
            <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Enter address or use GPS" className="flex-1 rounded-lg border border-border bg-muted/30 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary transition-colors" />
            <button type="button" onClick={handleGetLocation} disabled={gettingLocation} className="flex items-center gap-1.5 rounded-lg border border-primary bg-primary/10 px-4 py-2.5 text-sm font-medium text-primary hover:bg-primary/20 transition-colors disabled:opacity-50">
              {gettingLocation ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />} {gettingLocation ? "Getting..." : "Use GPS"}
            </button>
          </div>

          <IndiaMapPicker
            coordinates={coordinates}
            onLocationSelect={(lat, lng) => {
              setCoordinates({ lat, lng });
              setLocation(`${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E`);
              toast.success("Location pinned on map");
            }}
          />
          {coordinates && (
            <div className="rounded-lg bg-card/90 backdrop-blur px-3 py-1.5 text-xs text-muted-foreground font-mono">
              📍 {coordinates.lat.toFixed(4)}, {coordinates.lng.toFixed(4)}
            </div>
          )}
        </div>

        {/* Evidence Upload */}
        <div className="glass-card rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-display font-semibold text-foreground flex items-center gap-2"><Upload className="h-5 w-5 text-accent" /> Upload Evidence</h2>
          <input ref={fileInputRef} type="file" multiple accept="image/*,video/*,audio/*,.pdf,.doc,.docx" className="hidden" onChange={handleFileUpload} />
          <div onClick={() => fileInputRef.current?.click()} className="rounded-xl border-2 border-dashed border-border bg-muted/10 p-8 text-center hover:border-primary/40 transition-all cursor-pointer group">
            <Upload className="h-10 w-10 mx-auto text-muted-foreground group-hover:text-primary transition-colors" />
            <p className="mt-3 text-sm text-muted-foreground">Drag & drop files or <span className="text-primary">click to browse</span></p>
            <p className="text-xs text-muted-foreground/60 mt-1">Images, Videos, Documents, Audio (Max 25MB each)</p>
            <div className="mt-4 flex justify-center gap-3">
              {[{ icon: Camera, label: "Photo" }, { icon: Video, label: "Video" }, { icon: FileAudio, label: "Audio" }, { icon: FileText, label: "Document" }].map((t) => (
                <span key={t.label} className="flex items-center gap-1 rounded-md bg-muted/50 px-3 py-1.5 text-xs text-muted-foreground">
                  <t.icon className="h-3 w-3" /> {t.label}
                </span>
              ))}
            </div>
          </div>

          {/* Uploaded Files */}
          <AnimatePresence>
            {files.length > 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
                {files.map((file, i) => (
                  <motion.div key={i} initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 20, opacity: 0 }} className="flex items-center gap-3 rounded-lg bg-muted/30 border border-border p-3">
                    {file.preview ? (
                      <img src={file.preview} alt="" className="h-10 w-10 rounded object-cover" />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded bg-muted">
                        {file.type === "video" ? <Video className="h-5 w-5 text-primary" /> : file.type === "audio" ? <FileAudio className="h-5 w-5 text-secondary" /> : <FileText className="h-5 w-5 text-accent" />}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground truncate">{file.name}</p>
                      <p className="text-xs text-muted-foreground">{file.size}</p>
                    </div>
                    <button type="button" onClick={() => removeFile(i)} className="text-muted-foreground hover:text-destructive transition-colors"><X className="h-4 w-4" /></button>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Submit */}
        <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-4 text-sm font-bold text-primary-foreground hover:bg-primary/90 transition-all glow-primary">
          <Send className="h-5 w-5" /> Submit Complaint
        </motion.button>
      </motion.form>
    </div>
  );
}
