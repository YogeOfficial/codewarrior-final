import { useState } from "react";
import { motion } from "framer-motion";
import { Settings, Save, Shield, Bell, Palette, Database, Globe } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

interface SettingSection {
  title: string;
  icon: React.ElementType;
  color: string;
}

const sections: SettingSection[] = [
  { title: "General", icon: Globe, color: "text-neon-cyan" },
  { title: "Security", icon: Shield, color: "text-neon-green" },
  { title: "Notifications", icon: Bell, color: "text-accent" },
  { title: "Appearance", icon: Palette, color: "text-neon-pink" },
];

export default function AdminSettings() {
  const [active, setActive] = useState("General");

  // General settings state
  const [siteName, setSiteName] = useState("CodeWarrior Quest");
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [registrationOpen, setRegistrationOpen] = useState(true);
  const [maxUsersPerDay, setMaxUsersPerDay] = useState("500");

  // Security
  const [emailVerification, setEmailVerification] = useState(true);
  const [twoFactorRequired, setTwoFactorRequired] = useState(false);
  const [sessionTimeout, setSessionTimeout] = useState("24");

  // Notifications
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [activityDigest, setActivityDigest] = useState(true);
  const [adminAlerts, setAdminAlerts] = useState(true);

  // Appearance
  const [defaultTheme, setDefaultTheme] = useState("dark");
  const [showAnimations, setShowAnimations] = useState(true);
  const [compactMode, setCompactMode] = useState(false);

  const handleSave = () => {
    toast.success("Settings saved successfully.");
  };

  const ToggleRow = ({
    label, description, checked, onChange,
  }: { label: string; description: string; checked: boolean; onChange: (v: boolean) => void }) => (
    <div className="flex items-center justify-between py-3">
      <div>
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Platform configuration and preferences.</p>
      </div>

      <div className="flex gap-6 flex-col lg:flex-row">
        {/* Sidebar nav */}
        <div className="lg:w-48 shrink-0">
          <nav className="space-y-1">
            {sections.map((s) => (
              <button
                key={s.title}
                onClick={() => setActive(s.title)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                  active === s.title
                    ? "bg-secondary/80 text-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/40"
                }`}
              >
                <s.icon className={`h-4 w-4 ${active === s.title ? s.color : ""}`} />
                {s.title}
              </button>
            ))}
          </nav>
        </div>

        {/* Settings panel */}
        <motion.div
          key={active}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2 }}
          className="flex-1"
        >
          <Card className="gradient-card border-border/50 p-6 space-y-1">
            {active === "General" && (
              <>
                <h2 className="font-display font-semibold text-foreground mb-4">General Settings</h2>
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm text-foreground">Platform Name</Label>
                    <Input
                      value={siteName}
                      onChange={(e) => setSiteName(e.target.value)}
                      className="mt-1.5 bg-secondary/50 border-border/50"
                    />
                  </div>
                  <div>
                    <Label className="text-sm text-foreground">Max Signups Per Day</Label>
                    <Input
                      type="number"
                      value={maxUsersPerDay}
                      onChange={(e) => setMaxUsersPerDay(e.target.value)}
                      className="mt-1.5 bg-secondary/50 border-border/50 w-32"
                    />
                  </div>
                </div>
                <Separator className="my-4 bg-border/50" />
                <ToggleRow
                  label="Maintenance Mode"
                  description="Temporarily disable the platform for all users."
                  checked={maintenanceMode}
                  onChange={setMaintenanceMode}
                />
                <ToggleRow
                  label="Open Registration"
                  description="Allow new users to create accounts."
                  checked={registrationOpen}
                  onChange={setRegistrationOpen}
                />
              </>
            )}

            {active === "Security" && (
              <>
                <h2 className="font-display font-semibold text-foreground mb-4">Security Settings</h2>
                <div className="mb-4">
                  <Label className="text-sm text-foreground">Session Timeout (hours)</Label>
                  <Input
                    type="number"
                    value={sessionTimeout}
                    onChange={(e) => setSessionTimeout(e.target.value)}
                    className="mt-1.5 bg-secondary/50 border-border/50 w-32"
                  />
                </div>
                <Separator className="my-4 bg-border/50" />
                <ToggleRow
                  label="Email Verification"
                  description="Require users to verify email on signup."
                  checked={emailVerification}
                  onChange={setEmailVerification}
                />
                <ToggleRow
                  label="Require 2FA for Admins"
                  description="Enforce two-factor authentication for all admin accounts."
                  checked={twoFactorRequired}
                  onChange={setTwoFactorRequired}
                />
              </>
            )}

            {active === "Notifications" && (
              <>
                <h2 className="font-display font-semibold text-foreground mb-4">Notification Settings</h2>
                <ToggleRow
                  label="Email Notifications"
                  description="Send system emails for key platform events."
                  checked={emailNotifs}
                  onChange={setEmailNotifs}
                />
                <ToggleRow
                  label="Daily Activity Digest"
                  description="Send admins a daily summary of platform activity."
                  checked={activityDigest}
                  onChange={setActivityDigest}
                />
                <ToggleRow
                  label="Admin Alerts"
                  description="Immediate alerts for critical events (errors, abuse)."
                  checked={adminAlerts}
                  onChange={setAdminAlerts}
                />
              </>
            )}

            {active === "Appearance" && (
              <>
                <h2 className="font-display font-semibold text-foreground mb-4">Appearance Settings</h2>
                <div className="mb-4">
                  <Label className="text-sm text-foreground">Default Theme</Label>
                  <div className="flex gap-2 mt-2">
                    {["dark", "light"].map((t) => (
                      <button
                        key={t}
                        onClick={() => setDefaultTheme(t)}
                        className={`px-4 py-2 rounded-lg text-sm capitalize border transition-all ${
                          defaultTheme === t
                            ? "border-neon-cyan bg-neon-cyan/10 text-neon-cyan"
                            : "border-border/50 text-muted-foreground hover:border-border"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <Separator className="my-4 bg-border/50" />
                <ToggleRow
                  label="Enable Animations"
                  description="Show framer-motion transitions and celebrations."
                  checked={showAnimations}
                  onChange={setShowAnimations}
                />
                <ToggleRow
                  label="Compact Mode"
                  description="Reduce spacing for denser information display."
                  checked={compactMode}
                  onChange={setCompactMode}
                />
              </>
            )}

            <div className="pt-4">
              <Button onClick={handleSave} className="gap-2 bg-neon-cyan/20 hover:bg-neon-cyan/30 text-neon-cyan border border-neon-cyan/30">
                <Save className="h-4 w-4" />
                Save Changes
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
