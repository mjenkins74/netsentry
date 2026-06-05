import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Settings, Shield, Globe, Bell, Save } from "lucide-react";
import { toast } from "sonner";

const defaultSettings = {
  default_dns: "1.1.1.1, 1.0.0.1",
  default_subnet: "10.0.0.0/24",
  default_port: "51820",
  persistent_keepalive: "25",
  mtu: "1420",
  enable_kill_switch: true,
  enable_auto_key_rotation: false,
  enable_logging: true,
  log_retention_days: "30",
};

export default function VpnSettings() {
  const [settings, setSettings] = useState(defaultSettings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    base44.auth.me().then((user) => {
      if (user?.vpn_settings) {
        setSettings((prev) => ({ ...prev, ...user.vpn_settings }));
      }
    });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    await base44.auth.updateMe({ vpn_settings: settings });
    setSaving(false);
    toast.success("Settings saved");
  };

  const setField = (key, val) => setSettings((prev) => ({ ...prev, [key]: val }));

  return (
    <div className="space-y-8 pb-20 lg:pb-8 max-w-2xl">
      <div>
        <h1 className="text-2xl md:text-3xl font-heading font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">Global VPN configuration defaults</p>
      </div>

      {/* Network Defaults */}
      <div className="rounded-xl border border-border bg-card p-6 space-y-5">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Globe className="w-4 h-4 text-primary" />
          </div>
          <h2 className="font-heading font-semibold">Network Defaults</h2>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs">Default DNS</Label>
            <Input value={settings.default_dns} onChange={(e) => setField("default_dns", e.target.value)} className="bg-secondary border-border font-mono text-xs" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Default Subnet</Label>
            <Input value={settings.default_subnet} onChange={(e) => setField("default_subnet", e.target.value)} className="bg-secondary border-border font-mono text-xs" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Default Port</Label>
            <Input value={settings.default_port} onChange={(e) => setField("default_port", e.target.value)} className="bg-secondary border-border font-mono text-xs" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Persistent Keepalive (sec)</Label>
            <Input value={settings.persistent_keepalive} onChange={(e) => setField("persistent_keepalive", e.target.value)} className="bg-secondary border-border font-mono text-xs" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">MTU</Label>
            <Input value={settings.mtu} onChange={(e) => setField("mtu", e.target.value)} className="bg-secondary border-border font-mono text-xs" />
          </div>
        </div>
      </div>

      {/* Security */}
      <div className="rounded-xl border border-border bg-card p-6 space-y-5">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
            <Shield className="w-4 h-4 text-accent" />
          </div>
          <h2 className="font-heading font-semibold">Security</h2>
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Kill Switch</p>
              <p className="text-xs text-muted-foreground">Block traffic when VPN disconnects</p>
            </div>
            <Switch checked={settings.enable_kill_switch} onCheckedChange={(v) => setField("enable_kill_switch", v)} />
          </div>
          <Separator className="bg-border" />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Auto Key Rotation</p>
              <p className="text-xs text-muted-foreground">Automatically rotate keys periodically</p>
            </div>
            <Switch checked={settings.enable_auto_key_rotation} onCheckedChange={(v) => setField("enable_auto_key_rotation", v)} />
          </div>
        </div>
      </div>

      {/* Logging */}
      <div className="rounded-xl border border-border bg-card p-6 space-y-5">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 rounded-lg bg-[hsl(200,80%,55%)]/10 flex items-center justify-center">
            <Bell className="w-4 h-4 text-[hsl(200,80%,55%)]" />
          </div>
          <h2 className="font-heading font-semibold">Logging</h2>
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Enable Logging</p>
              <p className="text-xs text-muted-foreground">Track connection events</p>
            </div>
            <Switch checked={settings.enable_logging} onCheckedChange={(v) => setField("enable_logging", v)} />
          </div>
          {settings.enable_logging && (
            <div className="space-y-1.5 max-w-xs">
              <Label className="text-xs">Log Retention (days)</Label>
              <Input value={settings.log_retention_days} onChange={(e) => setField("log_retention_days", e.target.value)} className="bg-secondary border-border font-mono text-xs" />
            </div>
          )}
        </div>
      </div>

      <Button onClick={handleSave} disabled={saving} className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
        <Save className="w-4 h-4" /> {saving ? "Saving..." : "Save Settings"}
      </Button>
    </div>
  );
}