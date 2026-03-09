import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  FileText, Search, CheckCircle, AlertTriangle, Shield, TrendingUp, Users,
  Activity, MapPin, Brain, Radio, Clock, Siren, Eye, Upload, UserCheck,
  Zap, Flame, CircleDot, ArrowUpRight, ArrowDownRight
} from "lucide-react";
import StatCard from "@/components/StatCard";
import {
  weeklyTrends, crimeByCategory, crimeByArea,
  officerActivity, aiInsights, emergencyAlerts as mockEmergencyAlerts
} from "@/lib/mock-data";
import { useAllComplaints } from "@/hooks/useAllComplaints";
import { useSOSAlerts } from "@/hooks/useSOSAlerts";
import { toast } from "sonner";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, Legend
} from "recharts";

const statusColors: Record<string, string> = {
  Filed: "bg-secondary/20 text-secondary",
  "Under Review": "bg-warning/20 text-warning",
  Investigating: "bg-primary/20 text-primary",
  Resolved: "bg-success/20 text-success",
  Closed: "bg-muted text-muted-foreground",
};

const urgencyColors: Record<string, string> = {
  Low: "bg-success/20 text-success",
  Medium: "bg-warning/20 text-warning",
  High: "bg-destructive/20 text-destructive",
  Critical: "bg-destructive text-destructive-foreground",
};

const officerStatusColors: Record<string, string> = {
  "On Patrol": "text-success",
  Investigating: "text-primary",
  Available: "text-warning",
  "In Court": "text-muted-foreground",
};

const insightIcons: Record<string, typeof AlertTriangle> = {
  warning: AlertTriangle,
  alert: Zap,
  critical: Flame,
  success: CheckCircle,
  info: Brain,
};

const insightColors: Record<string, string> = {
  warning: "text-warning border-warning/30 bg-warning/5",
  alert: "text-destructive border-destructive/30 bg-destructive/5",
  critical: "text-destructive border-destructive/40 bg-destructive/10",
  success: "text-success border-success/30 bg-success/5",
  info: "text-primary border-primary/30 bg-primary/5",
};

const updateIcons: Record<string, typeof Activity> = {
  assign: UserCheck,
  update: Search,
  evidence: Upload,
  resolved: CheckCircle,
  sos: Siren,
};

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0 },
};

export default function Dashboard() {
  const { allComplaints, stats } = useAllComplaints();
  const navigate = useNavigate();
  const { alerts: liveSOSAlerts, respondToAlert, resolveAlert } = useSOSAlerts();
  const prevComplaintCount = useRef(allComplaints.length);
  const prevSOSCount = useRef(liveSOSAlerts.length);

  // Real-time notification toasts
  useEffect(() => {
    if (allComplaints.length > prevComplaintCount.current) {
      const newest = allComplaints[0];
      if (newest) {
        toast.info("📋 New Complaint Filed", {
          description: `${newest.id} — ${newest.title} (${newest.location})`,
          duration: 6000,
        });
      }
    }
    prevComplaintCount.current = allComplaints.length;
  }, [allComplaints.length]);

  useEffect(() => {
    if (liveSOSAlerts.length > prevSOSCount.current) {
      const newest = liveSOSAlerts[0];
      if (newest) {
        toast.error("🚨 Emergency SOS Alert!", {
          description: `${newest.citizen} — ${newest.location}`,
          duration: 10000,
        });
      }
    }
    prevSOSCount.current = liveSOSAlerts.length;
  }, [liveSOSAlerts.length]);

  // Build live feed from real complaints
  const liveFeed = allComplaints.slice(0, 6).map((c) => {
    const dateObj = new Date(c.date);
    const now = new Date();
    const diffMs = now.getTime() - dateObj.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const timeAgo = diffMins < 1 ? "Just now" : diffMins < 60 ? `${diffMins} min ago` : diffMins < 1440 ? `${Math.floor(diffMins / 60)}h ago` : `${Math.floor(diffMins / 1440)}d ago`;
    return { id: c.id, type: c.category, location: c.location, status: c.status, time: timeAgo };
  });

  // Build recent updates from real complaints + SOS
  const recentUpdates = [
    ...liveSOSAlerts.slice(0, 2).map((a) => ({
      action: "SOS Alert Triggered",
      detail: `${a.id} — ${a.citizen} at ${a.location}`,
      time: a.time,
      iconType: "sos" as const,
    })),
    ...allComplaints.slice(0, 5).map((c) => {
      const iconType = c.status === "Resolved" ? "resolved" as const :
        c.source === "filed" ? "evidence" as const :
        c.status === "Investigating" ? "update" as const : "assign" as const;
      const action = c.status === "Resolved" ? "Case Resolved" :
        c.source === "filed" ? "Complaint Filed" :
        c.status === "Investigating" ? "Investigation Update" : "Case Logged";
      return { action, detail: `${c.id} — ${c.title}`, time: c.date, iconType };
    }),
  ].slice(0, 5);

  // Merge live SOS alerts with mock emergency alerts
  const allEmergencyAlerts = [
    ...liveSOSAlerts.map((a) => ({
      id: a.id,
      citizen: a.citizen,
      location: a.location,
      time: a.time,
      severity: a.severity,
      coordinates: `${a.latitude}, ${a.longitude}`,
      status: a.status,
      isLive: true,
    })),
    ...mockEmergencyAlerts.map((a) => ({ ...a, status: "Active" as const, isLive: false })),
  ];

  return (
    <motion.div className="space-y-6" variants={container} initial="hidden" animate="show">
      {/* Row 1: Stats */}
      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard title="Total Complaints" value={stats.total.toLocaleString()} change="Live from database" changeType="neutral" icon={FileText} />
        <StatCard title="Active Investigations" value={stats.active} change={`${stats.pending} pending`} changeType="neutral" icon={Search} />
        <StatCard title="Resolved Cases" value={stats.resolved.toLocaleString()} change="Auto-updated" changeType="positive" icon={CheckCircle} iconColor="text-success" />
        <StatCard title="Critical Alerts" value={stats.critical} change="Highest priority" changeType="negative" icon={Siren} iconColor="text-destructive" />
        <StatCard title="Officers on Duty" value="45" change="Avg: 12min response" changeType="neutral" icon={Users} iconColor="text-secondary" />
        <StatCard title="Crime Hotspots" value="8" change="2 new detected" changeType="negative" icon={Flame} iconColor="text-warning" />
      </motion.div>

      {/* Row 2: Weekly Trend + Crime Types Pie + Area Distribution */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Weekly Crime Trends */}
        <motion.div variants={item} className="lg:col-span-1 glass-card rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-foreground">Weekly Trend</h3>
            <TrendingUp className="h-4 w-4 text-primary" />
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={weeklyTrends}>
              <defs>
                <linearGradient id="gcmp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(192, 91%, 52%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(192, 91%, 52%)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gres" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(142, 76%, 36%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(142, 76%, 36%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" stroke="hsl(215, 20%, 55%)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(215, 20%, 55%)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: "hsl(222, 47%, 9%)", border: "1px solid hsl(222, 30%, 18%)", borderRadius: "8px", color: "hsl(210, 40%, 96%)" }} />
              <Area type="monotone" dataKey="complaints" stroke="hsl(192, 91%, 52%)" fillOpacity={1} fill="url(#gcmp)" strokeWidth={2} />
              <Area type="monotone" dataKey="resolved" stroke="hsl(142, 76%, 36%)" fillOpacity={1} fill="url(#gres)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Crime Types Pie Chart */}
        <motion.div variants={item} className="glass-card rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-foreground">Crime Types</h3>
            <Activity className="h-4 w-4 text-secondary" />
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={crimeByCategory} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value" stroke="none">
                {crimeByCategory.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: "hsl(222, 47%, 9%)", border: "1px solid hsl(222, 30%, 18%)", borderRadius: "8px", color: "hsl(210, 40%, 96%)" }} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: "11px", color: "hsl(215, 20%, 55%)" }} />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Area Crime Distribution */}
        <motion.div variants={item} className="glass-card rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-foreground">Crime by Area</h3>
            <MapPin className="h-4 w-4 text-warning" />
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={crimeByArea} layout="vertical">
              <XAxis type="number" stroke="hsl(215, 20%, 55%)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="area" stroke="hsl(215, 20%, 55%)" fontSize={11} tickLine={false} axisLine={false} width={80} />
              <Tooltip contentStyle={{ background: "hsl(222, 47%, 9%)", border: "1px solid hsl(222, 30%, 18%)", borderRadius: "8px", color: "hsl(210, 40%, 96%)" }} />
              <Bar dataKey="crimes" radius={[0, 6, 6, 0]} barSize={14}>
                {crimeByArea.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Row 3: Emergency Alerts + Real-Time Feed + AI Insights */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Emergency Alerts */}
        <motion.div variants={item} className="glass-card rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-foreground">🚨 Emergency Alerts</h3>
            <span className="h-2.5 w-2.5 rounded-full bg-destructive animate-pulse" />
          </div>
          <div className="space-y-3">
            {allEmergencyAlerts.slice(0, 5).map((alert) => (
              <div key={alert.id} className={`rounded-lg p-3 border transition-all ${
                alert.severity === "critical" ? "border-destructive/40 bg-destructive/10 glow-danger" :
                alert.severity === "high" ? "border-destructive/20 bg-destructive/5" :
                "border-border bg-muted/30"
              }`}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-mono text-primary">{alert.id}</span>
                  <div className="flex items-center gap-2">
                    {alert.isLive && <span className="text-[9px] font-bold text-destructive bg-destructive/10 rounded-full px-1.5 py-0.5 animate-pulse">LIVE</span>}
                    <span className="text-xs text-muted-foreground">{alert.time}</span>
                  </div>
                </div>
                <p className="text-sm font-medium text-foreground">{alert.citizen}</p>
                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                  <MapPin className="h-3 w-3" /> {alert.location}
                </p>
                {alert.isLive && alert.status === "Active" ? (
                  <button onClick={() => respondToAlert(alert.id)} className="mt-2 w-full rounded-md bg-destructive/20 hover:bg-destructive/30 text-destructive text-xs font-semibold py-1.5 transition-colors">
                    ⚡ Respond Now
                  </button>
                ) : alert.isLive && alert.status === "Responding" ? (
                  <button onClick={() => resolveAlert(alert.id)} className="mt-2 w-full rounded-md bg-warning/20 hover:bg-warning/30 text-warning text-xs font-semibold py-1.5 transition-colors">
                    ✓ Mark Resolved
                  </button>
                ) : (
                  <button className="mt-2 w-full rounded-md bg-destructive/20 hover:bg-destructive/30 text-destructive text-xs font-semibold py-1.5 transition-colors">
                    ⚡ Quick Respond
                  </button>
                )}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Real-Time Complaint Feed */}
        <motion.div variants={item} className="glass-card rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-foreground">Live Complaint Feed</h3>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
              <span className="text-xs text-success font-medium">Live</span>
            </div>
          </div>
          <div className="space-y-2">
            {liveFeed.map((feedItem, i) => (
              <motion.div
                key={feedItem.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center gap-3 rounded-lg bg-muted/30 p-2.5 hover:bg-muted/50 transition-colors"
              >
                <CircleDot className={`h-3.5 w-3.5 shrink-0 ${
                  feedItem.status === "Filed" || feedItem.status === "Submitted" ? "text-secondary" :
                  feedItem.status === "Under Review" ? "text-warning" :
                  feedItem.status === "Investigating" ? "text-primary" : "text-success"
                }`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-primary">{feedItem.id}</span>
                    <span className={`text-[10px] rounded-full px-1.5 py-0.5 font-medium ${statusColors[feedItem.status] || "bg-muted text-muted-foreground"}`}>{feedItem.status}</span>
                  </div>
                  <p className="text-xs text-foreground truncate">{feedItem.type} — {feedItem.location}</p>
                </div>
                <span className="text-[10px] text-muted-foreground whitespace-nowrap">{feedItem.time}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* AI Insights */}
        <motion.div variants={item} className="glass-card rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-foreground">🤖 AI Insights</h3>
            <Brain className="h-4 w-4 text-secondary" />
          </div>
          <div className="space-y-2.5">
            {aiInsights.map((insight, i) => {
              const Icon = insightIcons[insight.type];
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.08 }}
                  className={`rounded-lg border p-3 ${insightColors[insight.type]}`}
                >
                  <div className="flex items-start gap-2.5">
                    <Icon className="h-4 w-4 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs leading-relaxed">{insight.message}</p>
                      <p className="text-[10px] opacity-60 mt-1">{insight.time}</p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Row 4: Officer Activity + Recent Updates */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Officer Activity */}
        <motion.div variants={item} className="glass-card rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-foreground">Officer Activity</h3>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Shield className="h-3.5 w-3.5 text-primary" />
              <span>{officerActivity.filter(o => o.status === "On Patrol").length} on patrol</span>
            </div>
          </div>
          <div className="space-y-2">
            {officerActivity.map((officer, i) => (
              <div key={i} className="flex items-center gap-3 rounded-lg bg-muted/30 p-3 hover:bg-muted/50 transition-colors">
                <div className="h-9 w-9 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                  <span className="text-xs font-bold text-primary">{officer.avatar}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{officer.name}</p>
                  <p className={`text-xs font-medium ${officerStatusColors[officer.status]}`}>{officer.status}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-foreground">{officer.cases}</p>
                  <p className="text-[10px] text-muted-foreground">cases</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Recent Case Updates */}
        <motion.div variants={item} className="glass-card rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-foreground">Recent Updates</h3>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="space-y-1">
            {recentUpdates.map((update, i) => {
              const Icon = updateIcons[update.iconType] || Activity;
              return (
                <div key={i} className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/30 transition-colors">
                  <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                    update.iconType === "resolved" ? "bg-success/20 text-success" :
                    update.iconType === "sos" ? "bg-destructive/20 text-destructive" :
                    update.iconType === "evidence" ? "bg-warning/20 text-warning" :
                    "bg-primary/20 text-primary"
                  }`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{update.action}</p>
                    <p className="text-xs text-muted-foreground">{update.detail}</p>
                  </div>
                  <span className="text-[10px] text-muted-foreground whitespace-nowrap">{update.time}</span>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Row 5: Recent Complaints Table */}
      <motion.div variants={item} className="glass-card rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-semibold text-foreground">Recent Complaints</h3>
          <button onClick={() => navigate("/complaints")} className="text-sm text-primary hover:underline">View All</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="pb-3 text-left font-medium">ID</th>
                <th className="pb-3 text-left font-medium">Title</th>
                <th className="pb-3 text-left font-medium">Category</th>
                <th className="pb-3 text-left font-medium">Status</th>
                <th className="pb-3 text-left font-medium">Urgency</th>
                <th className="pb-3 text-left font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {allComplaints.slice(0, 8).map((c) => (
                <tr key={c.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="py-3 font-mono text-xs text-primary">{c.id}</td>
                  <td className="py-3 text-foreground">{c.title}</td>
                  <td className="py-3 text-muted-foreground">{c.category}</td>
                  <td className="py-3">
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[c.status]}`}>{c.status}</span>
                  </td>
                  <td className="py-3">
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${urgencyColors[c.urgency]}`}>{c.urgency}</span>
                  </td>
                  <td className="py-3 text-muted-foreground">{c.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>
  );
}
