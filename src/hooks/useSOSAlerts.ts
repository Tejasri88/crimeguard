import { useState, useEffect, useCallback } from "react";

export interface SOSAlert {
  id: string;
  citizen: string;
  phone: string;
  location: string;
  latitude: number;
  longitude: number;
  time: string;
  timestamp: number;
  severity: "critical" | "high" | "medium";
  status: "Active" | "Responding" | "Resolved";
}

const STORAGE_KEY = "sos_alerts";

function getAlerts(): SOSAlert[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveAlerts(alerts: SOSAlert[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(alerts));
  window.dispatchEvent(new Event("storage"));
}

export function useSOSAlerts() {
  const [alerts, setAlerts] = useState<SOSAlert[]>(getAlerts);

  const reload = useCallback(() => setAlerts(getAlerts()), []);

  useEffect(() => {
    const interval = setInterval(reload, 1500);
    window.addEventListener("storage", reload);
    return () => {
      clearInterval(interval);
      window.removeEventListener("storage", reload);
    };
  }, [reload]);

  const triggerSOS = useCallback((data: {
    citizen: string;
    phone: string;
    latitude: number;
    longitude: number;
    location: string;
  }): SOSAlert => {
    const now = new Date();
    const alert: SOSAlert = {
      id: `SOS-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${String(Math.floor(Math.random() * 9000) + 1000)}`,
      citizen: data.citizen,
      phone: data.phone,
      latitude: data.latitude,
      longitude: data.longitude,
      location: data.location,
      time: now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }),
      timestamp: now.getTime(),
      severity: "critical",
      status: "Active",
    };
    const existing = getAlerts();
    saveAlerts([alert, ...existing]);
    setAlerts([alert, ...existing]);
    return alert;
  }, []);

  const respondToAlert = useCallback((alertId: string) => {
    const existing = getAlerts();
    const updated = existing.map((a) => a.id === alertId ? { ...a, status: "Responding" as const } : a);
    saveAlerts(updated);
    setAlerts(updated);
  }, []);

  const resolveAlert = useCallback((alertId: string) => {
    const existing = getAlerts();
    const updated = existing.map((a) => a.id === alertId ? { ...a, status: "Resolved" as const } : a);
    saveAlerts(updated);
    setAlerts(updated);
  }, []);

  const activeAlerts = alerts.filter((a) => a.status === "Active");

  return { alerts, activeAlerts, triggerSOS, respondToAlert, resolveAlert };
}

// Cooldown check (60 seconds)
export function canTriggerSOS(): boolean {
  const last = localStorage.getItem("sos_last_triggered");
  if (!last) return true;
  return Date.now() - parseInt(last, 10) > 60000;
}

export function markSOSTriggered() {
  localStorage.setItem("sos_last_triggered", String(Date.now()));
}
