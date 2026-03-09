import { useState, useEffect, useCallback } from "react";
import { mockComplaints } from "@/lib/mock-data";

export interface UnifiedComplaint {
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

export function useAllComplaints() {
  const [allComplaints, setAllComplaints] = useState<UnifiedComplaint[]>([]);

  const loadComplaints = useCallback(() => {
    const mockUnified: UnifiedComplaint[] = mockComplaints.map((c) => ({
      ...c,
      urgency: c.urgency,
      coordinates: c.coordinates || null,
      source: "mock" as const,
    }));
    const storedComplaints = getStoredComplaints();
    const map: Record<string, UnifiedComplaint> = {};
    mockUnified.forEach((c) => { map[c.id] = c; });
    storedComplaints.forEach((c) => { map[c.id] = c; });
    const merged = Object.values(map).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setAllComplaints(merged);
  }, []);

  useEffect(() => {
    loadComplaints();
    const interval = setInterval(loadComplaints, 2000);
    window.addEventListener("storage", loadComplaints);
    return () => {
      clearInterval(interval);
      window.removeEventListener("storage", loadComplaints);
    };
  }, [loadComplaints]);

  // Computed stats
  const stats = {
    total: allComplaints.length,
    active: allComplaints.filter((c) => c.status === "Investigating" || c.status === "Investigation Started").length,
    resolved: allComplaints.filter((c) => c.status === "Resolved" || c.status === "Closed").length,
    pending: allComplaints.filter((c) => c.status === "Under Review" || c.status === "Submitted" || c.status === "Filed").length,
    critical: allComplaints.filter((c) => c.urgency === "Critical" || c.urgency === "Emergency").length,
  };

  return { allComplaints, stats, reload: loadComplaints };
}
