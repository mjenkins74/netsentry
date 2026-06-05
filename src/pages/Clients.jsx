import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Trash2, Edit2, Download, Monitor, Smartphone, Router, Server, HelpCircle, Search, Copy } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const deviceIcons = { desktop: Monitor, mobile: Smartphone, router: Router, server: Server, other: HelpCircle };
const statusStyles = {
  active: "bg-primary/10 text-primary border-primary/20",
  disabled: "bg-muted text-muted-foreground border-border",
  expired: "bg-destructive/10 text-destructive border-destructive/20",
};

const emptyClient = { name: "", server_id: "", assigned_ip: "", public_key: "", private_key: "", preshared_key: "", allowed_ips: "0.0.0.0/0", dns: "", status: "active", device_type: "desktop", expires_at: "", notes: "" };

export default function Clients() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editClient, setEditClient] = useState(null);
  const [form, setForm] = useState(emptyClient);
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();

  const { data: clients = [], isLoading } = useQuery({
    queryKey: ["vpn-clients"],
    queryFn: () => base44.entities.VpnClient.list(),
  });

  const { data: servers = [] } = useQuery({
    queryKey: ["vpn-servers"],
    queryFn: () => base44.entities.VpnServer.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.VpnClient.create(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["vpn-clients"] }); closeDialog(); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.VpnClient.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["vpn-clients"] }); closeDialog(); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.VpnClient.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["vpn-clients"] }),
  });

  const openCreate = () => { setEditClient(null); setForm(emptyClient); setDialogOpen(true); };
  const openEdit = (client) => { setEditClient(client); setForm(client); setDialogOpen(true); };
  const closeDialog = () => { setDialogOpen(false); setEditClient(null); };

  const handleSave = () => {
    if (editClient) {
      updateMutation.mutate({ id: editClient.id, data: form });
    } else {
      createMutation.mutate(form);
    }
  };

  const setField = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  const generateConfig = (client) => {
    const server = servers.find((s) => s.id === client.server_id);
    const config = `[Interface]
PrivateKey = ${client.private_key || "<your-private-key>"}
Address = ${client.assigned_ip || "10.0.0.x/32"}
DNS = ${client.dns || server?.dns || "1.1.1.1"}

[Peer]
PublicKey = ${server?.public_key || "<server-public-key>"}
${client.preshared_key ? `PresharedKey = ${client.preshared_key}` : ""}
AllowedIPs = ${client.allowed_ips || "0.0.0.0/0"}
Endpoint = ${server?.endpoint || server?.host + ":" + server?.port || "<endpoint>"}
PersistentKeepalive = 25`;

    navigator.clipboard.writeText(config);
    toast.success("Config copied to clipboard");
  };

  const downloadConfig = (client) => {
    const server = servers.find((s) => s.id === client.server_id);
    const config = `[Interface]
PrivateKey = ${client.private_key || "<your-private-key>"}
Address = ${client.assigned_ip || "10.0.0.x/32"}
DNS = ${client.dns || server?.dns || "1.1.1.1"}

[Peer]
PublicKey = ${server?.public_key || "<server-public-key>"}
${client.preshared_key ? `PresharedKey = ${client.preshared_key}` : ""}
AllowedIPs = ${client.allowed_ips || "0.0.0.0/0"}
Endpoint = ${server?.endpoint || server?.host + ":" + server?.port || "<endpoint>"}
PersistentKeepalive = 25`;

    const blob = new Blob([config], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${client.name.replace(/\s+/g, "-").toLowerCase()}.conf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filtered = clients.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.assigned_ip || "").includes(search)
  );

  const getServerName = (id) => servers.find((s) => s.id === id)?.name || "—";

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-heading font-bold tracking-tight">Clients</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage VPN client configurations</p>
        </div>
        <Button onClick={openCreate} className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 w-fit">
          <Plus className="w-4 h-4" /> Add Client
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search clients..."
          className="pl-10 bg-secondary border-border"
        />
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Client</TableHead>
                <TableHead className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Server</TableHead>
                <TableHead className="text-xs font-mono uppercase tracking-wider text-muted-foreground">IP</TableHead>
                <TableHead className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Status</TableHead>
                <TableHead className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Traffic</TableHead>
                <TableHead className="text-xs font-mono uppercase tracking-wider text-muted-foreground text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array(3).fill(0).map((_, i) => (
                  <TableRow key={i} className="border-border">
                    <TableCell colSpan={6}><div className="h-8 bg-secondary animate-pulse rounded" /></TableCell>
                  </TableRow>
                ))
              ) : filtered.length === 0 ? (
                <TableRow className="border-border">
                  <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                    {search ? "No clients match your search" : "No clients configured yet"}
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((client) => {
                  const DeviceIcon = deviceIcons[client.device_type] || deviceIcons.other;
                  return (
                    <TableRow key={client.id} className="border-border hover:bg-secondary/50 transition-colors">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <DeviceIcon className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium text-sm">{client.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{getServerName(client.server_id)}</TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">{client.assigned_ip || "—"}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={cn("text-[10px] font-mono", statusStyles[client.status])}>
                          {client.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        ↓ {(client.data_received || 0).toFixed(0)} MB / ↑ {(client.data_sent || 0).toFixed(0)} MB
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => generateConfig(client)} title="Copy config">
                            <Copy className="w-3.5 h-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => downloadConfig(client)} title="Download config">
                            <Download className="w-3.5 h-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(client)}>
                            <Edit2 className="w-3.5 h-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => deleteMutation.mutate(client.id)}>
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-card border-border max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading">{editClient ? "Edit Client" : "Add Client"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Name</Label>
                <Input value={form.name} onChange={(e) => setField("name", e.target.value)} placeholder="John's Laptop" className="bg-secondary border-border" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Server</Label>
                <Select value={form.server_id} onValueChange={(v) => setField("server_id", v)}>
                  <SelectTrigger className="bg-secondary border-border"><SelectValue placeholder="Select server" /></SelectTrigger>
                  <SelectContent>
                    {servers.map((s) => (
                      <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Assigned IP</Label>
                <Input value={form.assigned_ip} onChange={(e) => setField("assigned_ip", e.target.value)} placeholder="10.0.0.2/32" className="bg-secondary border-border font-mono text-xs" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Device Type</Label>
                <Select value={form.device_type} onValueChange={(v) => setField("device_type", v)}>
                  <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="desktop">Desktop</SelectItem>
                    <SelectItem value="mobile">Mobile</SelectItem>
                    <SelectItem value="router">Router</SelectItem>
                    <SelectItem value="server">Server</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Status</Label>
                <Select value={form.status} onValueChange={(v) => setField("status", v)}>
                  <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="disabled">Disabled</SelectItem>
                    <SelectItem value="expired">Expired</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Allowed IPs</Label>
                <Input value={form.allowed_ips} onChange={(e) => setField("allowed_ips", e.target.value)} placeholder="0.0.0.0/0" className="bg-secondary border-border font-mono text-xs" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Public Key</Label>
              <Input value={form.public_key} onChange={(e) => setField("public_key", e.target.value)} placeholder="Client public key" className="bg-secondary border-border font-mono text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Private Key</Label>
              <Input value={form.private_key} onChange={(e) => setField("private_key", e.target.value)} placeholder="Client private key" className="bg-secondary border-border font-mono text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Pre-shared Key (optional)</Label>
              <Input value={form.preshared_key} onChange={(e) => setField("preshared_key", e.target.value)} placeholder="PSK for additional security" className="bg-secondary border-border font-mono text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">DNS Override (optional)</Label>
              <Input value={form.dns} onChange={(e) => setField("dns", e.target.value)} placeholder="Defaults to server DNS" className="bg-secondary border-border" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>Cancel</Button>
            <Button onClick={handleSave} disabled={!form.name || !form.server_id} className="bg-primary text-primary-foreground hover:bg-primary/90">
              {editClient ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}