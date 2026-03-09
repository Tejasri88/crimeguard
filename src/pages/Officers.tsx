import { useState } from "react";
import { motion } from "framer-motion";
import {
  Users, Shield, Search, MapPin, Phone, Mail, Clock, Eye,
  Filter, ChevronDown, Star, Award, TrendingUp, Activity,
  UserCheck, AlertTriangle, CheckCircle, BarChart3
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";

const officersData = [
  {
    id: "OFF-001", name: "SI Rajesh Kumar", avatar: "RK", rank: "Sub Inspector",
    station: "Banjara Hills PS, Hyderabad", status: "On Patrol", phone: "+91 98765 43210",
    email: "rajesh.kumar@police.gov.in", activeCases: 5, resolvedCases: 142, rating: 4.8,
    specialization: "Theft & Robbery", experience: "12 years", badge: "Badge #4521",
    area: "Hyderabad", joinDate: "2014-06-15", responseTime: "8 min",
    recentActivity: [
      { action: "Responded to SOS", time: "15 min ago" },
      { action: "Filed report CMP-2024-012", time: "1 hr ago" },
      { action: "Patrol completed - Sector 7", time: "3 hrs ago" },
    ],
    performance: { caseClearance: 92, responseScore: 95, citizenFeedback: 88, attendance: 98 },
  },
  {
    id: "OFF-002", name: "Inspector Priya Sharma", avatar: "PS", rank: "Inspector",
    station: "Koramangala PS, Bengaluru", status: "Investigating", phone: "+91 98765 43211",
    email: "priya.sharma@police.gov.in", activeCases: 3, resolvedCases: 218, rating: 4.9,
    specialization: "Cybercrime", experience: "15 years", badge: "Badge #3187",
    area: "Bengaluru", joinDate: "2011-03-22", responseTime: "6 min",
    recentActivity: [
      { action: "Evidence collected - CMP-2024-002", time: "30 min ago" },
      { action: "Witness interview completed", time: "2 hrs ago" },
      { action: "Case brief submitted", time: "4 hrs ago" },
    ],
    performance: { caseClearance: 96, responseScore: 98, citizenFeedback: 94, attendance: 100 },
  },
  {
    id: "OFF-003", name: "SI Vikram Patil", avatar: "VP", rank: "Sub Inspector",
    station: "Andheri PS, Mumbai", status: "On Patrol", phone: "+91 98765 43212",
    email: "vikram.patil@police.gov.in", activeCases: 7, resolvedCases: 178, rating: 4.6,
    specialization: "Missing Persons", experience: "10 years", badge: "Badge #5693",
    area: "Mumbai", joinDate: "2016-01-10", responseTime: "10 min",
    recentActivity: [
      { action: "Search operation - CMP-2024-003", time: "45 min ago" },
      { action: "Coordinated with NGO team", time: "2 hrs ago" },
      { action: "Area sweep completed", time: "5 hrs ago" },
    ],
    performance: { caseClearance: 88, responseScore: 90, citizenFeedback: 85, attendance: 96 },
  },
  {
    id: "OFF-004", name: "PSI Amol Deshmukh", avatar: "AD", rank: "Police Sub Inspector",
    station: "Deccan PS, Pune", status: "Available", phone: "+91 98765 43213",
    email: "amol.deshmukh@police.gov.in", activeCases: 2, resolvedCases: 95, rating: 4.5,
    specialization: "Theft & Snatching", experience: "6 years", badge: "Badge #7842",
    area: "Pune", joinDate: "2020-08-05", responseTime: "11 min",
    recentActivity: [
      { action: "Report filed - CMP-2024-007", time: "1 hr ago" },
      { action: "CCTV footage reviewed", time: "3 hrs ago" },
      { action: "Informant meeting", time: "6 hrs ago" },
    ],
    performance: { caseClearance: 82, responseScore: 85, citizenFeedback: 80, attendance: 94 },
  },
  {
    id: "OFF-005", name: "Det. Arun Mehta", avatar: "AM", rank: "Detective",
    station: "Cyber Cell, New Delhi", status: "Investigating", phone: "+91 98765 43214",
    email: "arun.mehta@police.gov.in", activeCases: 4, resolvedCases: 267, rating: 4.9,
    specialization: "Financial Fraud", experience: "18 years", badge: "Badge #1234",
    area: "Delhi", joinDate: "2008-11-20", responseTime: "5 min",
    recentActivity: [
      { action: "Arrested suspect - Fraud ring", time: "2 hrs ago" },
      { action: "Bank records analyzed", time: "5 hrs ago" },
      { action: "Inter-state coordination call", time: "8 hrs ago" },
    ],
    performance: { caseClearance: 97, responseScore: 99, citizenFeedback: 96, attendance: 100 },
  },
  {
    id: "OFF-006", name: "Sgt. Meena Iyer", avatar: "MI", rank: "Sergeant",
    station: "T. Nagar PS, Chennai", status: "In Court", phone: "+91 98765 43215",
    email: "meena.iyer@police.gov.in", activeCases: 6, resolvedCases: 156, rating: 4.7,
    specialization: "Domestic Violence", experience: "14 years", badge: "Badge #2956",
    area: "Chennai", joinDate: "2012-04-18", responseTime: "9 min",
    recentActivity: [
      { action: "Court hearing - CMP-2024-005", time: "Ongoing" },
      { action: "Victim counselling session", time: "Yesterday" },
      { action: "FIR registered", time: "Yesterday" },
    ],
    performance: { caseClearance: 90, responseScore: 92, citizenFeedback: 91, attendance: 97 },
  },
  {
    id: "OFF-007", name: "Officer Ravi Shankar", avatar: "RS", rank: "Constable",
    station: "Salt Lake PS, Kolkata", status: "On Patrol", phone: "+91 98765 43216",
    email: "ravi.shankar@police.gov.in", activeCases: 4, resolvedCases: 67, rating: 4.3,
    specialization: "Traffic & Accidents", experience: "4 years", badge: "Badge #9012",
    area: "Kolkata", joinDate: "2022-02-14", responseTime: "12 min",
    recentActivity: [
      { action: "Traffic patrol - NH section", time: "20 min ago" },
      { action: "Accident report filed", time: "4 hrs ago" },
      { action: "Community outreach event", time: "Yesterday" },
    ],
    performance: { caseClearance: 78, responseScore: 80, citizenFeedback: 82, attendance: 92 },
  },
  {
    id: "OFF-008", name: "Inspector Deepa Nair", avatar: "DN", rank: "Inspector",
    station: "Navrangpura PS, Ahmedabad", status: "Available", phone: "+91 98765 43217",
    email: "deepa.nair@police.gov.in", activeCases: 1, resolvedCases: 203, rating: 4.8,
    specialization: "Women Safety", experience: "16 years", badge: "Badge #3456",
    area: "Ahmedabad", joinDate: "2010-07-01", responseTime: "7 min",
    recentActivity: [
      { action: "Safety audit - University area", time: "1 hr ago" },
      { action: "Training session conducted", time: "3 hrs ago" },
      { action: "Policy review meeting", time: "Yesterday" },
    ],
    performance: { caseClearance: 94, responseScore: 96, citizenFeedback: 93, attendance: 99 },
  },
];

const statusColors: Record<string, string> = {
  "On Patrol": "bg-success/20 text-success border-success/30",
  Investigating: "bg-primary/20 text-primary border-primary/30",
  Available: "bg-warning/20 text-warning border-warning/30",
  "In Court": "bg-muted text-muted-foreground border-border",
};

const statusDotColors: Record<string, string> = {
  "On Patrol": "bg-success",
  Investigating: "bg-primary",
  Available: "bg-warning",
  "In Court": "bg-muted-foreground",
};

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0 },
};

export default function Officers() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [areaFilter, setAreaFilter] = useState("all");
  const [selectedOfficer, setSelectedOfficer] = useState<typeof officersData[0] | null>(null);

  const filtered = officersData.filter((o) => {
    const matchesSearch = o.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.station.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.specialization.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || o.status === statusFilter;
    const matchesArea = areaFilter === "all" || o.area === areaFilter;
    return matchesSearch && matchesStatus && matchesArea;
  });

  const totalOfficers = officersData.length;
  const onPatrol = officersData.filter((o) => o.status === "On Patrol").length;
  const investigating = officersData.filter((o) => o.status === "Investigating").length;
  const available = officersData.filter((o) => o.status === "Available").length;

  const areas = [...new Set(officersData.map((o) => o.area))];

  return (
    <motion.div className="space-y-6" variants={container} initial="hidden" animate="show">
      {/* Stats */}
      <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Officers", value: totalOfficers, icon: Users, color: "text-primary", bg: "bg-primary/10" },
          { label: "On Patrol", value: onPatrol, icon: Shield, color: "text-success", bg: "bg-success/10" },
          { label: "Investigating", value: investigating, icon: Search, color: "text-primary", bg: "bg-primary/10" },
          { label: "Available", value: available, icon: UserCheck, color: "text-warning", bg: "bg-warning/10" },
        ].map((stat) => (
          <div key={stat.label} className="glass-card rounded-xl p-5 flex items-center gap-4">
            <div className={`h-11 w-11 rounded-lg ${stat.bg} flex items-center justify-center`}>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Filters */}
      <motion.div variants={item} className="glass-card rounded-xl p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search officers, stations, specialization..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-muted/50 border-border"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[160px] bg-muted/50">
            <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="On Patrol">On Patrol</SelectItem>
            <SelectItem value="Investigating">Investigating</SelectItem>
            <SelectItem value="Available">Available</SelectItem>
            <SelectItem value="In Court">In Court</SelectItem>
          </SelectContent>
        </Select>
        <Select value={areaFilter} onValueChange={setAreaFilter}>
          <SelectTrigger className="w-[160px] bg-muted/50">
            <MapPin className="h-4 w-4 mr-2 text-muted-foreground" />
            <SelectValue placeholder="Area" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Areas</SelectItem>
            {areas.map((a) => (
              <SelectItem key={a} value={a}>{a}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </motion.div>

      {/* Officers Grid */}
      <motion.div variants={item} className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((officer) => (
          <motion.div
            key={officer.id}
            variants={item}
            className="glass-card rounded-xl p-5 hover:border-primary/30 transition-all cursor-pointer group"
            onClick={() => setSelectedOfficer(officer)}
          >
            <div className="flex items-start gap-4">
              <div className="relative">
                <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center">
                  <span className="text-sm font-bold text-primary">{officer.avatar}</span>
                </div>
                <span className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-card ${statusDotColors[officer.status]}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <h4 className="text-sm font-semibold text-foreground truncate">{officer.name}</h4>
                  {officer.rating >= 4.8 && <Star className="h-3.5 w-3.5 text-warning fill-warning" />}
                </div>
                <p className="text-xs text-muted-foreground">{officer.rank} • {officer.badge}</p>
                <div className="flex items-center gap-1 mt-1">
                  <MapPin className="h-3 w-3 text-muted-foreground" />
                  <p className="text-xs text-muted-foreground truncate">{officer.station}</p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 flex-wrap">
              <Badge className={`text-[10px] ${statusColors[officer.status]}`}>{officer.status}</Badge>
              <Badge variant="outline" className="text-[10px]">{officer.specialization}</Badge>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="text-center">
                <p className="text-lg font-bold text-foreground">{officer.activeCases}</p>
                <p className="text-[10px] text-muted-foreground">Active</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-foreground">{officer.resolvedCases}</p>
                <p className="text-[10px] text-muted-foreground">Resolved</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-warning">{officer.rating}</p>
                <p className="text-[10px] text-muted-foreground">Rating</p>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-border/50 flex items-center justify-between">
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                <span>Avg: {officer.responseTime}</span>
              </div>
              <span className="text-xs text-primary opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                View Profile <Eye className="h-3 w-3" />
              </span>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {filtered.length === 0 && (
        <div className="glass-card rounded-xl p-12 text-center">
          <Users className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">No officers found matching your filters.</p>
        </div>
      )}

      {/* Officer Detail Dialog */}
      <Dialog open={!!selectedOfficer} onOpenChange={() => setSelectedOfficer(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto bg-card border-border">
          {selectedOfficer && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <div className="relative">
                    <div className="h-14 w-14 rounded-full bg-primary/20 flex items-center justify-center">
                      <span className="text-lg font-bold text-primary">{selectedOfficer.avatar}</span>
                    </div>
                    <span className={`absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full border-2 border-card ${statusDotColors[selectedOfficer.status]}`} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-foreground">{selectedOfficer.name}</span>
                      {selectedOfficer.rating >= 4.8 && <Award className="h-4 w-4 text-warning" />}
                    </div>
                    <p className="text-sm font-normal text-muted-foreground">{selectedOfficer.rank} • {selectedOfficer.badge}</p>
                  </div>
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-5 mt-2">
                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { icon: MapPin, label: "Station", value: selectedOfficer.station },
                    { icon: Phone, label: "Phone", value: selectedOfficer.phone },
                    { icon: Mail, label: "Email", value: selectedOfficer.email },
                    { icon: Shield, label: "Specialization", value: selectedOfficer.specialization },
                    { icon: Clock, label: "Experience", value: selectedOfficer.experience },
                    { icon: Activity, label: "Avg Response", value: selectedOfficer.responseTime },
                  ].map((info) => (
                    <div key={info.label} className="flex items-start gap-2 rounded-lg bg-muted/30 p-3">
                      <info.icon className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                      <div>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{info.label}</p>
                        <p className="text-sm text-foreground">{info.value}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Status & Stats */}
                <div className="flex items-center gap-3 flex-wrap">
                  <Badge className={`${statusColors[selectedOfficer.status]}`}>{selectedOfficer.status}</Badge>
                  <span className="text-xs text-muted-foreground">•</span>
                  <span className="text-xs text-muted-foreground">{selectedOfficer.activeCases} active cases</span>
                  <span className="text-xs text-muted-foreground">•</span>
                  <span className="text-xs text-muted-foreground">{selectedOfficer.resolvedCases} resolved</span>
                  <span className="text-xs text-muted-foreground">•</span>
                  <span className="text-xs text-warning font-medium flex items-center gap-1">
                    <Star className="h-3 w-3 fill-warning" /> {selectedOfficer.rating}
                  </span>
                </div>

                {/* Performance Metrics */}
                <div className="rounded-xl border border-border bg-muted/20 p-4">
                  <div className="flex items-center gap-2 mb-4">
                    <BarChart3 className="h-4 w-4 text-primary" />
                    <h4 className="text-sm font-semibold text-foreground">Performance Metrics</h4>
                  </div>
                  <div className="space-y-3">
                    {[
                      { label: "Case Clearance Rate", value: selectedOfficer.performance.caseClearance },
                      { label: "Response Score", value: selectedOfficer.performance.responseScore },
                      { label: "Citizen Feedback", value: selectedOfficer.performance.citizenFeedback },
                      { label: "Attendance", value: selectedOfficer.performance.attendance },
                    ].map((metric) => (
                      <div key={metric.label}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-muted-foreground">{metric.label}</span>
                          <span className={`text-xs font-bold ${
                            metric.value >= 90 ? "text-success" : metric.value >= 80 ? "text-warning" : "text-destructive"
                          }`}>{metric.value}%</span>
                        </div>
                        <Progress value={metric.value} className="h-1.5" />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="rounded-xl border border-border bg-muted/20 p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <TrendingUp className="h-4 w-4 text-primary" />
                    <h4 className="text-sm font-semibold text-foreground">Recent Activity</h4>
                  </div>
                  <div className="space-y-2">
                    {selectedOfficer.recentActivity.map((act, i) => (
                      <div key={i} className="flex items-center gap-3 rounded-lg bg-muted/30 p-2.5">
                        <div className="h-2 w-2 rounded-full bg-primary shrink-0" />
                        <p className="text-xs text-foreground flex-1">{act.action}</p>
                        <span className="text-[10px] text-muted-foreground whitespace-nowrap">{act.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
