import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LanguageProvider } from "@/contexts/LanguageContext";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Analytics from "./pages/Analytics";
import FileComplaint from "./pages/FileComplaint";
import Complaints from "./pages/Complaints";
import CrimeMap from "./pages/CrimeMap";
import SOSEmergency from "./pages/SOSEmergency";
import Messages from "./pages/Messages";
import NearbyStations from "./pages/NearbyStations";
import DashboardLayout from "./components/DashboardLayout";
import NotFound from "./pages/NotFound";
import VerifyComplaint from "./pages/VerifyComplaint";
import Officers from "./pages/Officers";
import Settings from "./pages/Settings";
import AdvancedComplaintHub from "./pages/AdvancedComplaintHub";
import OfficerLogin from "./pages/officer/OfficerLogin";
import OfficerLayout from "./components/OfficerLayout";
import OfficerDashboard from "./pages/officer/OfficerDashboard";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-complaint/:complaintId" element={<VerifyComplaint />} />
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/complaints" element={<Complaints />} />
            <Route path="/file-complaint" element={<FileComplaint />} />
            <Route path="/crime-map" element={<CrimeMap />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/nearby-stations" element={<NearbyStations />} />
            <Route path="/sos" element={<SOSEmergency />} />
            <Route path="/officers" element={<Officers />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/advanced-hub" element={<AdvancedComplaintHub />} />
          </Route>
          <Route path="/officer-login" element={<OfficerLogin />} />
          <Route element={<OfficerLayout />}>
            <Route path="/officer/dashboard" element={<OfficerDashboard />} />
            <Route path="/officer/complaints" element={<OfficerDashboard />} />
            <Route path="/officer/escalated" element={<OfficerDashboard />} />
            <Route path="/officer/sos" element={<OfficerDashboard />} />
            <Route path="/officer/map" element={<OfficerDashboard />} />
            <Route path="/officer/stations" element={<OfficerDashboard />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
    </LanguageProvider>
  </QueryClientProvider>
);

export default App;
