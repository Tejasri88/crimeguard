import { Outlet, useNavigate } from "react-router-dom";
import DashboardSidebar from "./DashboardSidebar";
import { Bell, FileText, AlertTriangle, CheckCircle, Clock, X } from "lucide-react";
import { useAllComplaints } from "@/hooks/useAllComplaints";
import { useSOSAlerts } from "@/hooks/useSOSAlerts";
import { useState, useEffect, useRef } from "react";

interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  type: "complaint" | "sos" | "status";
  read: boolean;
}

export default function DashboardLayout() {
  const { allComplaints } = useAllComplaints();
  const { alerts } = useSOSAlerts();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [readIds, setReadIds] = useState<Set<string>>(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem("readNotificationIds") || "[]"));
    } catch { return new Set(); }
  });
  const prevComplaintCount = useRef(allComplaints.length);
  const prevAlertCount = useRef(alerts.length);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Build notifications from complaints and SOS alerts
  useEffect(() => {
    const now = new Date();
    const complaintNotifs: Notification[] = allComplaints.slice(0, 15).map((c) => {
      const isNew = c.source === "filed";
      const statusMsg = c.status === "Resolved" || c.status === "Closed"
        ? `Your complaint "${c.title}" has been resolved.`
        : c.status === "Investigating" || c.status === "Investigation Started"
        ? `Your complaint "${c.title}" is under investigation.`
        : `Complaint "${c.title}" status: ${c.status}`;
      return {
        id: `complaint-${c.id}`,
        title: isNew ? "New Complaint Filed" : "Complaint Update",
        message: statusMsg,
        time: c.date,
        type: (c.status === "Resolved" || c.status === "Closed" ? "status" : "complaint") as Notification["type"],
        read: readIds.has(`complaint-${c.id}`),
      };
    });

    const sosNotifs: Notification[] = alerts.slice(0, 5).map((a) => ({
      id: `sos-${a.id}`,
      title: "🚨 Emergency SOS Alert",
      message: `SOS triggered at ${a.location} by ${a.citizen}`,
      time: a.time,
      type: "sos" as const,
      read: readIds.has(`sos-${a.id}`),
    }));

    setNotifications([...sosNotifs, ...complaintNotifs]);
  }, [allComplaints, alerts, readIds]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () => {
    const allIds = notifications.map((n) => n.id);
    const newReadIds = new Set([...readIds, ...allIds]);
    setReadIds(newReadIds);
    localStorage.setItem("readNotificationIds", JSON.stringify([...newReadIds]));
  };

  const markRead = (id: string) => {
    const newReadIds = new Set([...readIds, id]);
    setReadIds(newReadIds);
    localStorage.setItem("readNotificationIds", JSON.stringify([...newReadIds]));
  };

  const getIcon = (type: Notification["type"]) => {
    switch (type) {
      case "sos": return <AlertTriangle className="h-4 w-4 text-destructive" />;
      case "status": return <CheckCircle className="h-4 w-4 text-green-400" />;
      default: return <FileText className="h-4 w-4 text-primary" />;
    }
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardSidebar />
      <div className="ml-64">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-background/80 backdrop-blur-xl px-8 py-4">
          <div>
            <h2 className="text-lg font-display font-semibold text-foreground">Welcome back, John</h2>
            <p className="text-sm text-muted-foreground">Here's what's happening today</p>
          </div>
          <div className="flex items-center gap-4 relative" ref={dropdownRef}>
            <button
              className="relative p-2 rounded-lg hover:bg-muted transition-colors"
              onClick={() => setOpen(!open)}
            >
              <Bell className="h-5 w-5 text-muted-foreground" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-5 w-5 flex items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground border-2 border-background">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            {/* Notification Dropdown */}
            {open && (
              <div className="absolute right-0 top-12 w-96 max-h-[480px] rounded-xl border border-border bg-card shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                  <h3 className="text-sm font-semibold text-foreground">Notifications</h3>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <button onClick={markAllRead} className="text-xs text-primary hover:underline">
                        Mark all read
                      </button>
                    )}
                    <button onClick={() => setOpen(false)} className="p-1 rounded hover:bg-muted">
                      <X className="h-4 w-4 text-muted-foreground" />
                    </button>
                  </div>
                </div>
                <div className="overflow-y-auto max-h-[400px]">
                  {notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
                      <Bell className="h-8 w-8 mb-2 opacity-40" />
                      <p className="text-sm">No notifications yet</p>
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`flex items-start gap-3 px-4 py-3 cursor-pointer hover:bg-muted/50 transition-colors border-b border-border/50 ${!n.read ? "bg-primary/5" : ""}`}
                        onClick={() => {
                          markRead(n.id);
                          if (n.type === "sos") navigate("/sos");
                          else navigate("/complaints");
                          setOpen(false);
                        }}
                      >
                        <div className="mt-0.5 p-1.5 rounded-lg bg-muted">{getIcon(n.type)}</div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-foreground truncate">{n.title}</p>
                            {!n.read && <span className="h-2 w-2 rounded-full bg-primary flex-shrink-0" />}
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{n.message}</p>
                          <p className="text-[10px] text-muted-foreground/70 mt-1 flex items-center gap-1">
                            <Clock className="h-3 w-3" /> {timeAgo(n.time)}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
