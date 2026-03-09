import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Settings as SettingsIcon, Shield, Bell, Moon, Sun, Globe, Lock,
  Eye, EyeOff, Save, User, Mail, Phone, MapPin, Building2,
  AlertTriangle, CheckCircle,
  Volume2, Smartphone, Monitor, Palette
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Language } from "@/lib/translations";

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0 },
};

export default function Settings() {
  const { language, setLanguage, t } = useLanguage();
  const [showPassword, setShowPassword] = useState(false);

  const [profile, setProfile] = useState({
    name: "John Doe",
    email: "john.doe@example.com",
    phone: "+91 98765 43210",
    address: "Banjara Hills, Hyderabad",
    role: "Citizen",
    station: "Banjara Hills PS",
  });

  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    pushNotifications: true,
    smsAlerts: false,
    sosAlerts: true,
    complaintUpdates: true,
    weeklyReport: true,
    soundEnabled: true,
    desktopNotifications: false,
  });

  const [security, setSecurity] = useState({
    twoFactor: false,
    loginAlerts: true,
    sessionTimeout: "30",
    biometric: false,
  });

  const [appearanceLocal, setAppearanceLocal] = useState(() => ({
    theme: localStorage.getItem("cg-theme") || "dark",
    fontSize: localStorage.getItem("cg-fontSize") || "medium",
    compactMode: localStorage.getItem("cg-compactMode") === "true",
    animations: localStorage.getItem("cg-animations") !== "false",
  }));

  // Apply theme
  useEffect(() => {
    const root = document.documentElement;
    if (appearanceLocal.theme === "light") {
      root.classList.add("light");
    } else {
      root.classList.remove("light");
    }
    localStorage.setItem("cg-theme", appearanceLocal.theme);
  }, [appearanceLocal.theme]);

  // Apply font size
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("font-size-small", "font-size-medium", "font-size-large");
    root.classList.add(`font-size-${appearanceLocal.fontSize}`);
    localStorage.setItem("cg-fontSize", appearanceLocal.fontSize);
  }, [appearanceLocal.fontSize]);

  useEffect(() => {
    localStorage.setItem("cg-compactMode", String(appearanceLocal.compactMode));
    localStorage.setItem("cg-animations", String(appearanceLocal.animations));
  }, [appearanceLocal.compactMode, appearanceLocal.animations]);

  const handleSave = (section: string) => {
    toast.success(`${section} ${t("settings.saved")}`);
  };

  const handleLanguageChange = (lang: string) => {
    setLanguage(lang as Language);
  };

  return (
    <motion.div className="space-y-6" variants={container} initial="hidden" animate="show">
      {/* Header */}
      <motion.div variants={item} className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-lg bg-primary/20 flex items-center justify-center">
          <SettingsIcon className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h2 className="text-xl font-display font-bold text-foreground">{t("settings.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("settings.subtitle")}</p>
        </div>
      </motion.div>

      <motion.div variants={item}>
        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="bg-muted/50 border border-border">
            <TabsTrigger value="profile" className="gap-2 data-[state=active]:bg-primary/15 data-[state=active]:text-primary">
              <User className="h-4 w-4" /> {t("settings.tab.profile")}
            </TabsTrigger>
            <TabsTrigger value="notifications" className="gap-2 data-[state=active]:bg-primary/15 data-[state=active]:text-primary">
              <Bell className="h-4 w-4" /> {t("settings.tab.notifications")}
            </TabsTrigger>
            <TabsTrigger value="security" className="gap-2 data-[state=active]:bg-primary/15 data-[state=active]:text-primary">
              <Lock className="h-4 w-4" /> {t("settings.tab.security")}
            </TabsTrigger>
            <TabsTrigger value="appearance" className="gap-2 data-[state=active]:bg-primary/15 data-[state=active]:text-primary">
              <Palette className="h-4 w-4" /> {t("settings.tab.appearance")}
            </TabsTrigger>
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile">
            <div className="glass-card rounded-xl p-6 space-y-6">
              <div className="flex items-center gap-4 pb-4 border-b border-border">
                <div className="h-16 w-16 rounded-full bg-primary/20 flex items-center justify-center">
                  <span className="text-xl font-bold text-primary">JD</span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">{profile.name}</h3>
                  <p className="text-sm text-muted-foreground">{profile.role} • {profile.station}</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <User className="h-3 w-3" /> {t("profile.fullName")}
                  </Label>
                  <Input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className="bg-muted/50 border-border" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <Mail className="h-3 w-3" /> {t("profile.email")}
                  </Label>
                  <Input value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} className="bg-muted/50 border-border" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <Phone className="h-3 w-3" /> {t("profile.phone")}
                  </Label>
                  <Input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} className="bg-muted/50 border-border" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <MapPin className="h-3 w-3" /> {t("profile.address")}
                  </Label>
                  <Input value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} className="bg-muted/50 border-border" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <Shield className="h-3 w-3" /> {t("profile.role")}
                  </Label>
                  <Select value={profile.role} onValueChange={(v) => setProfile({ ...profile, role: v })}>
                    <SelectTrigger className="bg-muted/50 border-border"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Citizen">{t("profile.citizen")}</SelectItem>
                      <SelectItem value="Police Officer">{t("profile.officer")}</SelectItem>
                      <SelectItem value="Investigator">{t("profile.investigator")}</SelectItem>
                      <SelectItem value="Admin">{t("profile.admin")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <Building2 className="h-3 w-3" /> {t("profile.station")}
                  </Label>
                  <Input value={profile.station} onChange={(e) => setProfile({ ...profile, station: e.target.value })} className="bg-muted/50 border-border" />
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={() => handleSave(t("settings.tab.profile"))} className="gap-2">
                  <Save className="h-4 w-4" /> {t("settings.save.profile")}
                </Button>
              </div>
            </div>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications">
            <div className="glass-card rounded-xl p-6 space-y-5">
              <div className="flex items-center gap-2 mb-2">
                <Bell className="h-5 w-5 text-primary" />
                <h3 className="font-semibold text-foreground">{t("notif.title")}</h3>
              </div>

              {[
                { key: "emailAlerts", labelKey: "notif.emailAlerts", descKey: "notif.emailAlerts.desc", icon: Mail },
                { key: "pushNotifications", labelKey: "notif.push", descKey: "notif.push.desc", icon: Smartphone },
                { key: "smsAlerts", labelKey: "notif.sms", descKey: "notif.sms.desc", icon: Phone },
                { key: "sosAlerts", labelKey: "notif.sos", descKey: "notif.sos.desc", icon: AlertTriangle },
                { key: "complaintUpdates", labelKey: "notif.complaints", descKey: "notif.complaints.desc", icon: CheckCircle },
                { key: "weeklyReport", labelKey: "notif.weekly", descKey: "notif.weekly.desc", icon: Monitor },
                { key: "soundEnabled", labelKey: "notif.sound", descKey: "notif.sound.desc", icon: Volume2 },
                { key: "desktopNotifications", labelKey: "notif.desktop", descKey: "notif.desktop.desc", icon: Monitor },
              ].map((setting) => (
                <div key={setting.key} className="flex items-center justify-between rounded-lg bg-muted/30 p-4 hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
                      <setting.icon className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{t(setting.labelKey)}</p>
                      <p className="text-xs text-muted-foreground">{t(setting.descKey)}</p>
                    </div>
                  </div>
                  <Switch
                    checked={notifications[setting.key as keyof typeof notifications]}
                    onCheckedChange={(checked) => setNotifications({ ...notifications, [setting.key]: checked })}
                  />
                </div>
              ))}

              <div className="flex justify-end pt-2">
                <Button onClick={() => handleSave(t("settings.tab.notifications"))} className="gap-2">
                  <Save className="h-4 w-4" /> {t("settings.save.preferences")}
                </Button>
              </div>
            </div>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security">
            <div className="space-y-4">
              <div className="glass-card rounded-xl p-6 space-y-5">
                <div className="flex items-center gap-2 mb-2">
                  <Lock className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold text-foreground">{t("security.title")}</h3>
                </div>

                <div className="rounded-lg border border-border bg-muted/20 p-4 space-y-4">
                  <h4 className="text-sm font-medium text-foreground">{t("security.changePassword")}</h4>
                  <div className="grid md:grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground">{t("security.currentPassword")}</Label>
                      <div className="relative">
                        <Input type={showPassword ? "text" : "password"} placeholder="••••••••" className="bg-muted/50 border-border pr-10" />
                        <button onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground">{t("security.newPassword")}</Label>
                      <Input type={showPassword ? "text" : "password"} placeholder="••••••••" className="bg-muted/50 border-border" />
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => handleSave("Password")}>
                    {t("security.updatePassword")}
                  </Button>
                </div>

                {[
                  { key: "twoFactor", labelKey: "security.twoFactor", descKey: "security.twoFactor.desc", icon: Shield },
                  { key: "loginAlerts", labelKey: "security.loginAlerts", descKey: "security.loginAlerts.desc", icon: AlertTriangle },
                  { key: "biometric", labelKey: "security.biometric", descKey: "security.biometric.desc", icon: Smartphone },
                ].map((setting) => (
                  <div key={setting.key} className="flex items-center justify-between rounded-lg bg-muted/30 p-4 hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
                        <setting.icon className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{t(setting.labelKey)}</p>
                        <p className="text-xs text-muted-foreground">{t(setting.descKey)}</p>
                      </div>
                    </div>
                    <Switch
                      checked={security[setting.key as keyof typeof security] as boolean}
                      onCheckedChange={(checked) => setSecurity({ ...security, [setting.key]: checked })}
                    />
                  </div>
                ))}

                <div className="flex items-center justify-between rounded-lg bg-muted/30 p-4">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Lock className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{t("security.sessionTimeout")}</p>
                      <p className="text-xs text-muted-foreground">{t("security.sessionTimeout.desc")}</p>
                    </div>
                  </div>
                  <Select value={security.sessionTimeout} onValueChange={(v) => setSecurity({ ...security, sessionTimeout: v })}>
                    <SelectTrigger className="w-[130px] bg-muted/50"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15">{t("security.15min")}</SelectItem>
                      <SelectItem value="30">{t("security.30min")}</SelectItem>
                      <SelectItem value="60">{t("security.1hr")}</SelectItem>
                      <SelectItem value="120">{t("security.2hr")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex justify-end pt-2">
                  <Button onClick={() => handleSave(t("settings.tab.security"))} className="gap-2">
                    <Save className="h-4 w-4" /> {t("settings.save.security")}
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Appearance Tab */}
          <TabsContent value="appearance">
            <div className="glass-card rounded-xl p-6 space-y-5">
              <div className="flex items-center gap-2 mb-2">
                <Palette className="h-5 w-5 text-primary" />
                <h3 className="font-semibold text-foreground">{t("appearance.title")}</h3>
              </div>

              {/* Theme */}
              <div className="flex items-center justify-between rounded-lg bg-muted/30 p-4">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
                    {appearanceLocal.theme === "dark" ? <Moon className="h-4 w-4 text-primary" /> : <Sun className="h-4 w-4 text-primary" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{t("appearance.theme")}</p>
                    <p className="text-xs text-muted-foreground">{t("appearance.theme.desc")}</p>
                  </div>
                </div>
                <Select value={appearanceLocal.theme} onValueChange={(v) => setAppearanceLocal({ ...appearanceLocal, theme: v })}>
                  <SelectTrigger className="w-[130px] bg-muted/50"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="dark">{t("appearance.theme.dark")}</SelectItem>
                    <SelectItem value="light">{t("appearance.theme.light")}</SelectItem>
                    <SelectItem value="system">{t("appearance.theme.system")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Language */}
              <div className="flex items-center justify-between rounded-lg bg-muted/30 p-4">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Globe className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{t("appearance.language")}</p>
                    <p className="text-xs text-muted-foreground">{t("appearance.language.desc")}</p>
                  </div>
                </div>
                <Select value={language} onValueChange={handleLanguageChange}>
                  <SelectTrigger className="w-[130px] bg-muted/50"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="hi">हिन्दी</SelectItem>
                    <SelectItem value="te">తెలుగు</SelectItem>
                    <SelectItem value="ta">தமிழ்</SelectItem>
                    <SelectItem value="kn">ಕನ್ನಡ</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Font Size */}
              <div className="flex items-center justify-between rounded-lg bg-muted/30 p-4">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
                    <span className="text-sm font-bold text-primary">Aa</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{t("appearance.fontSize")}</p>
                    <p className="text-xs text-muted-foreground">{t("appearance.fontSize.desc")}</p>
                  </div>
                </div>
                <Select value={appearanceLocal.fontSize} onValueChange={(v) => setAppearanceLocal({ ...appearanceLocal, fontSize: v })}>
                  <SelectTrigger className="w-[130px] bg-muted/50"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small">{t("appearance.fontSize.small")}</SelectItem>
                    <SelectItem value="medium">{t("appearance.fontSize.medium")}</SelectItem>
                    <SelectItem value="large">{t("appearance.fontSize.large")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Toggles */}
              {[
                { key: "compactMode", labelKey: "appearance.compactMode", descKey: "appearance.compactMode.desc" },
                { key: "animations", labelKey: "appearance.animations", descKey: "appearance.animations.desc" },
              ].map((setting) => (
                <div key={setting.key} className="flex items-center justify-between rounded-lg bg-muted/30 p-4 hover:bg-muted/50 transition-colors">
                  <div>
                    <p className="text-sm font-medium text-foreground">{t(setting.labelKey)}</p>
                    <p className="text-xs text-muted-foreground">{t(setting.descKey)}</p>
                  </div>
                  <Switch
                    checked={appearanceLocal[setting.key as keyof typeof appearanceLocal] as boolean}
                    onCheckedChange={(checked) => setAppearanceLocal({ ...appearanceLocal, [setting.key]: checked })}
                  />
                </div>
              ))}

              <div className="flex justify-end pt-2">
                <Button onClick={() => handleSave(t("settings.tab.appearance"))} className="gap-2">
                  <Save className="h-4 w-4" /> {t("settings.save.appearance")}
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </motion.div>
    </motion.div>
  );
}
