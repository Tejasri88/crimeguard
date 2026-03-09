import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield, ArrowUpRight, Mic, FileText, AlertTriangle, Clock, CheckCircle,
  Globe, RefreshCw, X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAllComplaints } from "@/hooks/useAllComplaints";
import { toast } from "sonner";
import VoiceRecorder from "@/components/VoiceRecorder";

export default function AdvancedComplaintHub() {
  const { allComplaints, reload } = useAllComplaints();
  const [activeTab, setActiveTab] = useState("escalation");
  const [escalations, setEscalations] = useState<Record<string, { reason: string; voiceReason?: string; voiceLang?: string; date: string; status: string }>>({});

  // Escalation form
  const [escReason, setEscReason] = useState("");
  const [escComplaintId, setEscComplaintId] = useState("");
  const [escVoiceUrl, setEscVoiceUrl] = useState("");
  const [escVoiceLang, setEscVoiceLang] = useState("");
  const [escVoiceDuration, setEscVoiceDuration] = useState(0);

  // Load escalations from localStorage
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("escalations") || "{}");
      setEscalations(stored);
    } catch { /* empty */ }
  }, []);

  const handleEscalate = (complaintId: string) => {
    if (!escReason.trim()) {
      toast.error("Please provide a reason for escalation");
      return;
    }
    const updated = {
      ...escalations,
      [complaintId]: {
        reason: escReason,
        voiceReason: escVoiceUrl || undefined,
        voiceLang: escVoiceLang || undefined,
        date: new Date().toISOString(),
        status: "Escalated",
      },
    };
    setEscalations(updated);
    localStorage.setItem("escalations", JSON.stringify(updated));
    setEscReason("");
    setEscComplaintId("");
    setEscVoiceUrl("");
    setEscVoiceLang("");
    setEscVoiceDuration(0);
    toast.success(`Complaint ${complaintId} escalated to Head Officer`);
  };

  const escalatedCount = Object.keys(escalations).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground flex items-center gap-2">
            <Shield className="h-7 w-7 text-primary" />
            Advanced Complaint Management Hub
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Escalate complaints to head officers with voice or text
          </p>
        </div>
        <Button onClick={reload} variant="outline" size="sm" className="gap-2">
          <RefreshCw className="h-4 w-4" /> Refresh
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {[
          { label: "Total Complaints", value: allComplaints.length, icon: FileText, color: "text-primary" },
          { label: "Escalated", value: escalatedCount, icon: ArrowUpRight, color: "text-destructive" },
          { label: "Pending Escalation", value: allComplaints.length - escalatedCount, icon: Clock, color: "text-warning" },
        ].map((s) => (
          <motion.div key={s.label} whileHover={{ y: -2 }} className="glass-card rounded-xl p-4 flex items-center gap-3">
            <div className={`h-10 w-10 rounded-lg bg-muted/50 flex items-center justify-center ${s.color}`}>
              <s.icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{s.value}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{s.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="bg-muted/50 p-1">
          <TabsTrigger value="escalation">⬆️ Escalate Complaint</TabsTrigger>
          <TabsTrigger value="escalated">📋 Escalated Complaints ({escalatedCount})</TabsTrigger>
        </TabsList>

        {/* ════════ TAB 1: Escalation Form ════════ */}
        <TabsContent value="escalation" className="space-y-6">
          <div className="glass-card rounded-xl p-6 space-y-5 max-w-3xl">
            <h2 className="text-lg font-display font-semibold text-foreground flex items-center gap-2">
              <ArrowUpRight className="h-5 w-5 text-destructive" /> Escalate Complaint to Head Officer
            </h2>
            <p className="text-xs text-muted-foreground">
              Select a complaint and provide a reason (typed or voice) to escalate it for immediate attention.
            </p>

            {/* Select Complaint */}
            <div>
              <label className="text-xs font-medium text-muted-foreground">Select Complaint *</label>
              <select
                value={escComplaintId}
                onChange={(e) => setEscComplaintId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-muted/30 px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary transition-colors"
              >
                <option value="">Choose a complaint to escalate...</option>
                {allComplaints.filter((c) => !escalations[c.id]).map((c) => (
                  <option key={c.id} value={c.id}>{c.id} — {c.title} ({c.status})</option>
                ))}
              </select>
            </div>

            {/* Selected complaint info */}
            <AnimatePresence>
              {escComplaintId && (() => {
                const comp = allComplaints.find((c) => c.id === escComplaintId);
                if (!comp) return null;
                return (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                    <div className="rounded-xl border border-border bg-muted/20 p-4 space-y-2">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                        {[
                          ["ID", comp.id],
                          ["Category", comp.category],
                          ["Status", comp.status],
                          ["Priority", comp.urgency],
                          ["Location", comp.location],
                          ["Date", comp.date],
                          ["Citizen", comp.citizenName || "N/A"],
                          ["Officer", comp.assignedOfficer || "Unassigned"],
                        ].map(([label, value]) => (
                          <div key={label} className="rounded-lg bg-muted/30 px-2.5 py-1.5">
                            <span className="text-[10px] text-muted-foreground">{label}</span>
                            <p className="text-foreground font-medium truncate">{value}</p>
                          </div>
                        ))}
                      </div>
                      <div className="rounded-lg bg-muted/30 px-2.5 py-1.5">
                        <span className="text-[10px] text-muted-foreground">Description</span>
                        <p className="text-foreground text-xs mt-0.5 line-clamp-3">{comp.description}</p>
                      </div>
                    </div>
                  </motion.div>
                );
              })()}
            </AnimatePresence>

            {/* Voice Reason */}
            <div>
              <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                <Mic className="h-3.5 w-3.5 text-destructive" /> Record Voice Reason (optional)
              </label>
              <p className="text-[10px] text-muted-foreground mb-2">Record your escalation reason in any Indian language</p>
              <VoiceRecorder
                onTranscriptionComplete={(text, language, audioUrl, duration) => {
                  if (text) {
                    setEscReason((prev) => prev ? prev + "\n\n[Voice] " + text : text);
                  }
                  setEscVoiceUrl(audioUrl);
                  setEscVoiceLang(language);
                  setEscVoiceDuration(duration);
                }}
              />
              {escVoiceLang && (
                <div className="mt-2 flex items-center gap-1.5 text-xs text-success">
                  <Globe className="h-3 w-3" /> Voice recorded in {escVoiceLang.toUpperCase()}
                </div>
              )}
            </div>

            {/* Text Reason */}
            <div>
              <label className="text-xs font-medium text-muted-foreground">Escalation Reason *</label>
              <textarea
                value={escReason}
                onChange={(e) => setEscReason(e.target.value)}
                rows={5}
                placeholder="Explain why this complaint needs to be escalated to the head officer... (You can also use voice recording above)"
                className="mt-1 w-full rounded-lg border border-border bg-muted/30 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary transition-colors resize-none"
              />
              <p className="mt-1 text-[10px] text-muted-foreground">{escReason.length} characters</p>
            </div>

            {/* Submit */}
            <Button
              onClick={() => escComplaintId && handleEscalate(escComplaintId)}
              disabled={!escComplaintId || !escReason.trim()}
              className="gap-2 w-full md:w-auto"
              size="lg"
            >
              <ArrowUpRight className="h-4 w-4" /> Escalate to Head Officer
            </Button>
          </div>
        </TabsContent>

        {/* ════════ TAB 2: Escalated List ════════ */}
        <TabsContent value="escalated" className="space-y-4">
          <div className="glass-card rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-display font-semibold text-foreground flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" /> Escalated Complaints ({escalatedCount})
            </h2>

            {escalatedCount === 0 ? (
              <div className="py-16 text-center">
                <ArrowUpRight className="h-12 w-12 mx-auto text-muted-foreground/30 mb-4" />
                <p className="text-sm text-muted-foreground">No complaints have been escalated yet</p>
                <p className="text-xs text-muted-foreground mt-1">Use the "Escalate Complaint" tab to escalate a case</p>
              </div>
            ) : (
              <div className="space-y-3">
                {Object.entries(escalations).map(([id, esc]) => {
                  const complaint = allComplaints.find((c) => c.id === id);
                  return (
                    <motion.div
                      key={id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-xl border border-destructive/20 bg-destructive/5 p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-sm text-primary font-bold">{id}</span>
                          <Badge variant="destructive" className="text-[10px]">Escalated</Badge>
                        </div>
                        <span className="text-[10px] text-muted-foreground">
                          {new Date(esc.date).toLocaleString()}
                        </span>
                      </div>

                      <p className="text-sm font-medium text-foreground">{complaint?.title || "Unknown Complaint"}</p>

                      {complaint && (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                          <div className="rounded-lg bg-muted/30 px-2.5 py-1.5">
                            <span className="text-[10px] text-muted-foreground">Category</span>
                            <p className="text-foreground">{complaint.category}</p>
                          </div>
                          <div className="rounded-lg bg-muted/30 px-2.5 py-1.5">
                            <span className="text-[10px] text-muted-foreground">Priority</span>
                            <p className="text-foreground">{complaint.urgency}</p>
                          </div>
                          <div className="rounded-lg bg-muted/30 px-2.5 py-1.5">
                            <span className="text-[10px] text-muted-foreground">Location</span>
                            <p className="text-foreground truncate">{complaint.location}</p>
                          </div>
                          <div className="rounded-lg bg-muted/30 px-2.5 py-1.5">
                            <span className="text-[10px] text-muted-foreground">Citizen</span>
                            <p className="text-foreground">{complaint.citizenName || "N/A"}</p>
                          </div>
                        </div>
                      )}

                      <div className="rounded-lg bg-destructive/10 border border-destructive/15 px-3 py-2.5">
                        <span className="text-[10px] text-destructive font-semibold uppercase tracking-wider">Escalation Reason</span>
                        <p className="text-foreground text-xs mt-1 whitespace-pre-wrap">{esc.reason}</p>
                      </div>

                      {esc.voiceLang && (
                        <div className="flex items-center gap-1.5 text-xs text-success">
                          <Mic className="h-3 w-3" /> Voice escalation recorded in {esc.voiceLang.toUpperCase()}
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
