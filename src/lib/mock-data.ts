export const complaintCategories = [
  "Theft", "Cybercrime", "Fraud", "Missing Person", "Harassment", "Accident", "Violence", "Other"
] as const;

export const complaintStatuses = ["Filed", "Under Review", "Investigating", "Resolved", "Closed"] as const;

export const urgencyLevels = ["Low", "Medium", "High", "Critical"] as const;

export type Complaint = {
  id: string;
  title: string;
  category: typeof complaintCategories[number];
  status: typeof complaintStatuses[number];
  urgency: typeof urgencyLevels[number];
  date: string;
  location: string;
  description: string;
  assignedOfficer?: string;
  coordinates?: { lat: number; lng: number };
};

export const mockComplaints: Complaint[] = [
  { id: "CMP-2024-001", title: "Mobile Phone Theft", category: "Theft", status: "Investigating", urgency: "High", date: "2026-03-07", location: "Banjara Hills, Hyderabad, Telangana", description: "Mobile phone snatched near Banjara Hills Road No. 12", assignedOfficer: "SI Rajesh Kumar", coordinates: { lat: 17.4156, lng: 78.4347 } },
  { id: "CMP-2024-002", title: "Online Banking Fraud", category: "Cybercrime", status: "Under Review", urgency: "Critical", date: "2026-03-06", location: "Koramangala, Bengaluru, Karnataka", description: "Unauthorized UPI transactions totaling ₹2,50,000", assignedOfficer: "Inspector Priya Sharma" , coordinates: { lat: 12.9352, lng: 77.6245 } },
  { id: "CMP-2024-003", title: "Missing Child Report", category: "Missing Person", status: "Investigating", urgency: "Critical", date: "2026-03-08", location: "Andheri West, Mumbai, Maharashtra", description: "10-year-old child missing from school premises since afternoon", assignedOfficer: "SI Vikram Patil", coordinates: { lat: 19.1364, lng: 72.8296 } },
  { id: "CMP-2024-004", title: "Workplace Harassment", category: "Harassment", status: "Filed", urgency: "Medium", date: "2026-03-05", location: "Connaught Place, New Delhi", description: "Repeated verbal harassment at office by senior colleague", coordinates: { lat: 28.6315, lng: 77.2167 } },
  { id: "CMP-2024-005", title: "Vehicle Theft", category: "Theft", status: "Resolved", urgency: "Low", date: "2026-03-04", location: "T. Nagar, Chennai, Tamil Nadu", description: "Two-wheeler stolen from parking area near Pondy Bazaar", coordinates: { lat: 13.0418, lng: 80.2341 } },
  { id: "CMP-2024-006", title: "Credit Card Fraud", category: "Fraud", status: "Under Review", urgency: "High", date: "2026-03-07", location: "Salt Lake, Kolkata, West Bengal", description: "Fraudulent credit cards opened using stolen Aadhaar details", coordinates: { lat: 22.5804, lng: 88.4168 } },
  { id: "CMP-2024-007", title: "Chain Snatching", category: "Theft", status: "Investigating", urgency: "High", date: "2026-03-07", location: "MG Road, Pune, Maharashtra", description: "Gold chain snatched while walking near Deccan Gymkhana", assignedOfficer: "PSI Amol Deshmukh", coordinates: { lat: 18.5196, lng: 73.8553 } },
  { id: "CMP-2024-008", title: "Cyber Stalking", category: "Cybercrime", status: "Filed", urgency: "Medium", date: "2026-03-06", location: "Navrangpura, Ahmedabad, Gujarat", description: "Repeated threatening messages on social media from unknown account", coordinates: { lat: 23.0378, lng: 72.5600 } },
];

export const crimeStats = {
  totalComplaints: 1247,
  activeInvestigations: 89,
  resolvedCases: 1034,
  pendingReview: 124,
  responseTimeAvg: "12 min",
  officersOnDuty: 45,
};

export const weeklyTrends = [
  { day: "Mon", complaints: 32, resolved: 28 },
  { day: "Tue", complaints: 45, resolved: 38 },
  { day: "Wed", complaints: 28, resolved: 31 },
  { day: "Thu", complaints: 56, resolved: 42 },
  { day: "Fri", complaints: 41, resolved: 35 },
  { day: "Sat", complaints: 23, resolved: 20 },
  { day: "Sun", complaints: 18, resolved: 15 },
];

export const crimeByCategory = [
  { name: "Theft", value: 320, color: "hsl(192, 91%, 52%)" },
  { name: "Cybercrime", value: 245, color: "hsl(250, 70%, 60%)" },
  { name: "Fraud", value: 198, color: "hsl(38, 92%, 50%)" },
  { name: "Harassment", value: 156, color: "hsl(0, 72%, 51%)" },
  { name: "Accident", value: 134, color: "hsl(142, 76%, 36%)" },
  { name: "Violence", value: 98, color: "hsl(350, 80%, 55%)" },
  { name: "Missing Person", value: 56, color: "hsl(210, 70%, 50%)" },
  { name: "Other", value: 40, color: "hsl(215, 20%, 55%)" },
];

export const monthlyData = [
  { month: "Jan", total: 98, solved: 82 },
  { month: "Feb", total: 112, solved: 95 },
  { month: "Mar", total: 134, solved: 108 },
  { month: "Apr", total: 121, solved: 99 },
  { month: "May", total: 145, solved: 120 },
  { month: "Jun", total: 138, solved: 115 },
  { month: "Jul", total: 156, solved: 130 },
  { month: "Aug", total: 142, solved: 118 },
  { month: "Sep", total: 128, solved: 105 },
  { month: "Oct", total: 135, solved: 112 },
  { month: "Nov", total: 119, solved: 100 },
  { month: "Dec", total: 108, solved: 90 },
];

export const crimeByArea = [
  { area: "Hyderabad", crimes: 245, color: "hsl(192, 91%, 52%)" },
  { area: "Mumbai", crimes: 189, color: "hsl(250, 70%, 60%)" },
  { area: "Bengaluru", crimes: 156, color: "hsl(38, 92%, 50%)" },
  { area: "Delhi", crimes: 134, color: "hsl(142, 76%, 36%)" },
  { area: "Chennai", crimes: 112, color: "hsl(0, 72%, 51%)" },
  { area: "Kolkata", crimes: 198, color: "hsl(350, 80%, 55%)" },
];

export const officerActivity = [
  { name: "Officer Smith", status: "On Patrol", cases: 5, avatar: "JS" },
  { name: "Det. Johnson", status: "Investigating", cases: 3, avatar: "DJ" },
  { name: "Officer Williams", status: "On Patrol", cases: 7, avatar: "OW" },
  { name: "Sgt. Martinez", status: "Available", cases: 2, avatar: "SM" },
  { name: "Officer Chen", status: "On Patrol", cases: 4, avatar: "OC" },
  { name: "Det. Brown", status: "In Court", cases: 6, avatar: "DB" },
];

export const aiInsights = [
  { message: "High theft activity detected in Sector 5. Recommend increased patrols.", type: "warning" as const, time: "5 min ago" },
  { message: "Cybercrime complaints increased by 20% this week compared to last.", type: "alert" as const, time: "12 min ago" },
  { message: "High risk area detected near Central Market — pattern matches weekend surge.", type: "critical" as const, time: "28 min ago" },
  { message: "Response time improved by 15% in East District after new deployment strategy.", type: "success" as const, time: "1 hr ago" },
  { message: "Missing person case CMP-2024-003 matches regional alert database entry.", type: "info" as const, time: "2 hrs ago" },
];

export const realtimeFeed = [
  { id: "CMP-2024-012", type: "Theft", location: "Jubilee Hills, Hyderabad", status: "Filed", time: "Just now" },
  { id: "CMP-2024-011", type: "Cybercrime", location: "HITEC City, Hyderabad", status: "Under Review", time: "3 min ago" },
  { id: "CMP-2024-010", type: "Harassment", location: "IIT Delhi Campus, New Delhi", status: "Filed", time: "8 min ago" },
  { id: "CMP-2024-009", type: "Fraud", location: "Fort Area, Mumbai", status: "Investigating", time: "15 min ago" },
  { id: "CMP-2024-008", type: "Accident", location: "NH-48, Gurugram, Haryana", status: "Resolved", time: "22 min ago" },
  { id: "CMP-2024-007", type: "Violence", location: "Lajpat Nagar, New Delhi", status: "Investigating", time: "35 min ago" },
];

export const recentUpdates = [
  { action: "Case Assigned", detail: "CMP-2024-012 assigned to Officer Smith", time: "2 min ago", icon: "assign" as const },
  { action: "Investigation Update", detail: "New evidence found in CMP-2024-002", time: "18 min ago", icon: "update" as const },
  { action: "Evidence Uploaded", detail: "3 photos added to CMP-2024-003", time: "45 min ago", icon: "evidence" as const },
  { action: "Case Resolved", detail: "CMP-2024-005 marked as resolved", time: "1 hr ago", icon: "resolved" as const },
  { action: "SOS Triggered", detail: "Emergency alert from North Park", time: "2 hrs ago", icon: "sos" as const },
];

export const emergencyAlerts = [
  { id: "SOS-001", citizen: "Anjali Reddy", location: "Madhapur, Hyderabad, Telangana", time: "2 min ago", severity: "critical" as const, coordinates: "17.4486, 78.3908" },
  { id: "SOS-002", citizen: "Rohit Mehra", location: "Chandni Chowk, New Delhi", time: "15 min ago", severity: "high" as const, coordinates: "28.6506, 77.2310" },
  { id: "SOS-003", citizen: "Anonymous", location: "Bandra West, Mumbai, Maharashtra", time: "1 hr ago", severity: "medium" as const, coordinates: "19.0596, 72.8295" },
];
