import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Edit2, Wifi, WifiOff, Wrench, Server, MapPin, Globe } from "lucide-react";
import { cn } from "@/lib/utils";

const statusConfig = {
  online: { icon: Wifi, color: "text-primary", bg: "bg-primary/10 border-primary/20", dot: "bg-primary shadow-[0_0_6px_hsl(162,72%,50%)]" },
  offline: { icon: WifiOff, color: "text-destructive", bg: "bg-destructive/10 border-destructive/20", dot: "bg-destructive" },
  maintenance: { icon: Wrench, color: "text-[hsl(45,90%,55%)]", bg: "bg-[hsl(45,90%,55%)]/10 border-[hsl(45,90%,55%)]/20", dot: "bg-[hsl(45,90%,55%)]" },
};

const emptyServer = { name: "", host: "", port: 51820, protocol: "WireGuard", status: "online", subnet: "10.0.0.0/24", dns: "1.1.1.1, 1.0.0.1", location: "", endpoint: "", max_clients: 50, public_key: "", notes: "" };

export default function Servers() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editServer, setEditServer] = useState(null);
  const [form, setForm] = useState(emptyServer);
  const queryClient = useQueryClient();

  const { data: servers = [], isLoading } = useQuery({
    queryKey: ["vpn-servers"],
    queryFn: () => base44.entities.VpnServer.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.VpnServer.create(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["vpn-servers"] }); closeDialog(); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.VpnServer.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["vpn-servers"] }); closeDialog(); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.VpnServer.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["vpn-servers"] }),
  });

  const openCreate = () => { setEditServer(null); setForm(emptyServer); setDialogOpen(true); };
  const openEdit = (server) => { setEditServer(server); setForm(server); setDialogOpen(true); };
  const closeDialog = () => { setDialogOpen(false); setEditServer(null); setForm(emptyServer); };

  const handleSave = () => {
    if (editServer) {
      updateMutation.mutate({ id: editServer.id, data: form });
    } else {
      createMutation.mutate(form);
    }
  };

  const setField = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  return (
    <div className="space-y-8 pb-20 lg:pb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-heading font-bold tracking-tight">Servers</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage your VPN server instances</p>
        </div>
        <Button onClick={openCreate} className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
          <Plus className="w-4 h-4" /> Add Server
        </Button>
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 rounded-xl bg-card border border-border animate-pulse" />
          ))}
        </div>
      ) : servers.length === 0 ? (
        <div className="text-center py-24 rounded-xl border border-dashed border-border">
          <Server className="w-12 h-12 mx-auto mb-4 text-muted-foreground/40" />
          <h3 className="font-heading font-semibold mb-1">No servers yet</h3>
          <p className="text-sm text-muted-foreground mb-4">Add your first VPN server to get started</p>
          <Button onClick={openCreate} variant="outline" className="gap-2">
            <Plus className="w-4 h-4" /> Add Server
          </Button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {servers.map((server) => {
            const cfg = statusConfig[server.status] || statusConfig.offline;
            return (
              <div key={server.id} className="rounded-xl border border-border bg-card p-5 hover:border-primary/30 transition-all duration-300 group">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center border", cfg.bg)}>
                      <cfg.icon className={cn("w-5 h-5", cfg.color)} />
                    </div>
                    <div>
                      <h3 className="font-heading font-semibold">{server.name}</h3>
                      <p className="text-xs text-muted-foreground font-mono">{server.protocol}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className={cn("w-2 h-2 rounded-full", cfg.dot)} />
                    <span className={cn("text-xs font-medium capitalize", cfg.color)}>{server.status}</span>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Globe className="w-3.5 h-3.5" />
                    <span className="font-mono text-xs">{server.host}:{server.port}</span>
                  </div>
                  {server.location && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="w-3.5 h-3.5" />
                      <span className="text-xs">{server.location}</span>
                    </div>
                  )}
                  {server.subnet && (
                    <Badge variant="outline" className="text-[10px] font-mono mt-2">
                      {server.subnet}
                    </Badge>
                  )}
                </div>

                <div className="flex gap-2 mt-4 pt-4 border-t border-border">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(server)} className="flex-1 gap-1 text-xs">
                    <Edit2 className="w-3 h-3" /> Edit
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => deleteMutation.mutate(server.id)} className="text-destructive hover:text-destructive hover:bg-destructive/10 gap-1 text-xs">
                    <Trash2 className="w-3 h-3" /> Delete
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-card border-border max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading">{editServer ? "Edit Server" : "Add Server"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Name</Label>
                <Input value={form.name} onChange={(e) => setField("name", e.target.value)} placeholder="My VPN Server" className="bg-secondary border-border" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Host / IP</Label>
                <Input value={form.host} onChange={(e) => setField("host", e.target.value)} placeholder="vpn.example.com" className="bg-secondary border-border" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Port</Label>
                <Input type="number" value={form.port} onChange={(e) => setField("port", parseInt(e.target.value))} className="bg-secondary border-border" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Protocol</Label>
                <Select value={form.protocol} onValueChange={(v) => setField("protocol", v)}>
                  <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="WireGuard">WireGuard</SelectItem>
                    <SelectItem value="OpenVPN">OpenVPN</SelectItem>
                    <SelectItem value="IKEv2">IKEv2</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Status</Label>
                <Select value={form.status} onValueChange={(v) => setField("status", v)}>
                  <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="online">Online</SelectItem>
                    <SelectItem value="offline">Offline</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Subnet</Label>
                <Input value={form.subnet} onChange={(e) => setField("subnet", e.target.value)} placeholder="10.0.0.0/24" className="bg-secondary border-border" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">DNS</Label>
                <Input value={form.dns} onChange={(e) => setField("dns", e.target.value)} placeholder="1.1.1.1" className="bg-secondary border-border" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Location</Label>
                <Input value={form.location} onChange={(e) => setField("location", e.target.value)} placeholder="US East" className="bg-secondary border-border" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Max Clients</Label>
                <Input type="number" value={form.max_clients} onChange={(e) => setField("max_clients", parseInt(e.target.value))} className="bg-secondary border-border" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Endpoint</Label>
              <Input value={form.endpoint} onChange={(e) => setField("endpoint", e.target.value)} placeholder="vpn.example.com:51820" className="bg-secondary border-border" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Public Key</Label>
              <Input value={form.public_key} onChange={(e) => setField("public_key", e.target.value)} placeholder="Server public key" className="bg-secondary border-border font-mono text-xs" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>Cancel</Button>
            <Button onClick={handleSave} disabled={!form.name || !form.host} className="bg-primary text-primary-foreground hover:bg-primary/90">
              {editServer ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}