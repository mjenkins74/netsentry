import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import {
  Plus, Trash2, Edit2, Play, Square, RotateCcw,
  Container, Cpu, MemoryStick, Network, Server, Link2, Unlink
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const statusConfig = {
  running:    { color: "text-primary",                      bg: "bg-primary/10 border-primary/20",      dot: "bg-primary shadow-[0_0_6px_hsl(162,72%,50%)]", label: "Running" },
  stopped:    { color: "text-muted-foreground",             bg: "bg-muted border-border",               dot: "bg-muted-foreground",                           label: "Stopped" },
  paused:     { color: "text-[hsl(45,90%,55%)]",           bg: "bg-[hsl(45,90%,55%)]/10 border-[hsl(45,90%,55%)]/20", dot: "bg-[hsl(45,90%,55%)]",          label: "Paused" },
  restarting: { color: "text-[hsl(200,80%,55%)]",          bg: "bg-[hsl(200,80%,55%)]/10 border-[hsl(200,80%,55%)]/20", dot: "bg-[hsl(200,80%,55%)]",       label: "Restarting" },
  exited:     { color: "text-destructive",                  bg: "bg-destructive/10 border-destructive/20", dot: "bg-destructive",                             label: "Exited" },
  created:    { color: "text-accent",                       bg: "bg-accent/10 border-accent/20",        dot: "bg-accent",                                     label: "Created" },
};

const emptyContainer = {
  name: "", image: "linuxserver/wireguard:latest", server_id: "",
  container_id: "", status: "created", ports: "51820:51820/udp",
  volumes: "/config:/config", environment: "PUID=1000\nPGID=1000\nTZ=UTC",
  network: "bridge", cpu_usage: 0, memory_usage: 0, memory_limit: 512,
  restart_policy: "unless-stopped", cap_add: "NET_ADMIN,SYS_MODULE", privileged: false, notes: ""
};

const POPULAR_IMAGES = [
  "linuxserver/wireguard:latest",
  "linuxserver/openvpn-as:latest",
  "kylemanna/openvpn",
  "place1/wg-easy:latest",
  "weejewel/wg-easy",
  "ghcr.io/wg-easy/wg-easy",
];

export default function DockerContainers() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editContainer, setEditContainer] = useState(null);
  const [form, setForm] = useState(emptyContainer);
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();

  const { data: containers = [], isLoading } = useQuery({
    queryKey: ["docker-containers"],
    queryFn: () => base44.entities.DockerContainer.list(),
  });

  const { data: servers = [] } = useQuery({
    queryKey: ["vpn-servers"],
    queryFn: () => base44.entities.VpnServer.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.DockerContainer.create(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["docker-containers"] }); closeDialog(); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.DockerContainer.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["docker-containers"] }); closeDialog(); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.DockerContainer.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["docker-containers"] }),
  });

  const setStatusMutation = useMutation({
    mutationFn: ({ id, status }) => base44.entities.DockerContainer.update(id, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["docker-containers"] }),
  });

  const connectServerMutation = useMutation({
    mutationFn: ({ id, server_id }) => base44.entities.DockerContainer.update(id, { server_id }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["docker-containers"] }),
  });

  const openCreate = () => { setEditContainer(null); setForm(emptyContainer); setDialogOpen(true); };
  const openEdit = (c) => { setEditContainer(c); setForm(c); setDialogOpen(true); };
  const closeDialog = () => { setDialogOpen(false); setEditContainer(null); setForm(emptyContainer); };
  const setField = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  const handleSave = () => {
    if (editContainer) {
      updateMutation.mutate({ id: editContainer.id, data: form });
    } else {
      createMutation.mutate(form);
    }
  };

  const filtered = containers.filter(c =>
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.image?.toLowerCase().includes(search.toLowerCase())
  );

  const stats = {
    total: containers.length,
    running: containers.filter(c => c.status === "running").length,
    stopped: containers.filter(c => c.status === "stopped" || c.status === "exited").length,
  };

  return (
    <div className="space-y-8 pb-20 lg:pb-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-heading font-bold tracking-tight">Docker Containers</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage VPN containers and their lifecycle</p>
        </div>
        <Button onClick={openCreate} className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
          <Plus className="w-4 h-4" /> New Container
        </Button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
          <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-1">Total</p>
          <p className="text-2xl font-bold font-heading text-primary">{stats.total}</p>
        </div>
        <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
          <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-1">Running</p>
          <p className="text-2xl font-bold font-heading text-primary">{stats.running}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-1">Stopped</p>
          <p className="text-2xl font-bold font-heading text-muted-foreground">{stats.stopped}</p>
        </div>
      </div>

      {/* Search */}
      <Input
        placeholder="Search containers..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="bg-secondary border-border max-w-sm"
      />

      {/* Container Grid */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => <div key={i} className="h-56 rounded-xl bg-card border border-border animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24 rounded-xl border border-dashed border-border">
          <Container className="w-12 h-12 mx-auto mb-4 text-muted-foreground/40" />
          <h3 className="font-heading font-semibold mb-1">No containers yet</h3>
          <p className="text-sm text-muted-foreground mb-4">Add a Docker container to manage VPN deployments</p>
          <Button onClick={openCreate} variant="outline" className="gap-2">
            <Plus className="w-4 h-4" /> New Container
          </Button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((c) => {
            const cfg = statusConfig[c.status] || statusConfig.stopped;
            const server = servers.find(s => s.id === c.server_id);
            return (
              <div key={c.id} className="rounded-xl border border-border bg-card p-5 hover:border-primary/30 transition-all duration-300 flex flex-col gap-4">
                {/* Top */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center border", cfg.bg)}>
                      <Container className={cn("w-5 h-5", cfg.color)} />
                    </div>
                    <div>
                      <h3 className="font-heading font-semibold leading-tight">{c.name}</h3>
                      <p className="text-[11px] text-muted-foreground font-mono truncate max-w-[160px]">{c.image}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <div className={cn("w-2 h-2 rounded-full", cfg.dot)} />
                    <span className={cn("text-xs font-medium", cfg.color)}>{cfg.label}</span>
                  </div>
                </div>

                {/* Meta */}
                <div className="space-y-1.5 text-xs text-muted-foreground">
                  {c.ports && (
                    <div className="flex items-center gap-2">
                      <Network className="w-3.5 h-3.5 shrink-0" />
                      <span className="font-mono">{c.ports}</span>
                    </div>
                  )}
                  {server && (
                    <div className="flex items-center gap-2">
                      <Server className="w-3.5 h-3.5 shrink-0" />
                      <span>{server.name}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-4 pt-1">
                    <div className="flex items-center gap-1.5">
                      <Cpu className="w-3.5 h-3.5" />
                      <span>{c.cpu_usage ?? 0}%</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MemoryStick className="w-3.5 h-3.5" />
                      <span>{c.memory_usage ?? 0} / {c.memory_limit ?? 512} MB</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 pt-2 border-t border-border mt-auto">
                  {c.status !== "running" && (
                    <Button size="sm" variant="ghost" onClick={() => setStatusMutation.mutate({ id: c.id, status: "running" })}
                      className="flex-1 gap-1 text-xs text-primary hover:text-primary hover:bg-primary/10">
                      <Play className="w-3 h-3" /> Start
                    </Button>
                  )}
                  {c.status === "running" && (
                    <Button size="sm" variant="ghost" onClick={() => setStatusMutation.mutate({ id: c.id, status: "stopped" })}
                      className="flex-1 gap-1 text-xs text-destructive hover:text-destructive hover:bg-destructive/10">
                      <Square className="w-3 h-3" /> Stop
                    </Button>
                  )}
                  <Button size="sm" variant="ghost" onClick={() => setStatusMutation.mutate({ id: c.id, status: "restarting" })}
                    className="gap-1 text-xs">
                    <RotateCcw className="w-3 h-3" />
                  </Button>

                  {/* Connect to VPN Server */}
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button size="sm" variant="ghost"
                        className={cn("gap-1 text-xs", c.server_id ? "text-primary hover:text-primary" : "")}>
                        {c.server_id ? <Link2 className="w-3 h-3" /> : <Link2 className="w-3 h-3" />}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-52 p-2 bg-card border-border" align="end">
                      <p className="text-xs font-semibold mb-2 text-muted-foreground uppercase tracking-wider">Connect to VPN Server</p>
                      <div className="space-y-1">
                        {servers.map(s => (
                          <button key={s.id} onClick={() => connectServerMutation.mutate({ id: c.id, server_id: s.id })}
                            className={cn(
                              "w-full text-left text-xs px-2 py-1.5 rounded-md flex items-center gap-2 transition-colors",
                              c.server_id === s.id
                                ? "bg-primary/20 text-primary"
                                : "hover:bg-secondary text-foreground"
                            )}>
                            <Server className="w-3 h-3 shrink-0" />
                            <span className="truncate">{s.name}</span>
                            {c.server_id === s.id && <span className="ml-auto text-[10px] text-primary">●</span>}
                          </button>
                        ))}
                        {c.server_id && (
                          <button onClick={() => connectServerMutation.mutate({ id: c.id, server_id: "" })}
                            className="w-full text-left text-xs px-2 py-1.5 rounded-md flex items-center gap-2 hover:bg-destructive/10 text-destructive transition-colors mt-1 border-t border-border pt-2">
                            <Unlink className="w-3 h-3" /> Disconnect
                          </button>
                        )}
                        {servers.length === 0 && (
                          <p className="text-xs text-muted-foreground px-2 py-1">No servers available</p>
                        )}
                      </div>
                    </PopoverContent>
                  </Popover>

                  <Button size="sm" variant="ghost" onClick={() => openEdit(c)} className="gap-1 text-xs">
                    <Edit2 className="w-3 h-3" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => deleteMutation.mutate(c.id)}
                    className="gap-1 text-xs text-destructive hover:text-destructive hover:bg-destructive/10">
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-card border-border max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading">{editContainer ? "Edit Container" : "New Container"}</DialogTitle>
          </DialogHeader>

          <Tabs defaultValue="basic" className="mt-2">
            <TabsList className="bg-secondary w-full">
              <TabsTrigger value="basic" className="flex-1 text-xs">Basic</TabsTrigger>
              <TabsTrigger value="network" className="flex-1 text-xs">Network & Storage</TabsTrigger>
              <TabsTrigger value="advanced" className="flex-1 text-xs">Advanced</TabsTrigger>
            </TabsList>

            {/* Basic Tab */}
            <TabsContent value="basic" className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">Container Name</Label>
                  <Input value={form.name} onChange={(e) => setField("name", e.target.value)} placeholder="wg-server-1" className="bg-secondary border-border" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Status</Label>
                  <Select value={form.status} onValueChange={(v) => setField("status", v)}>
                    <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(statusConfig).map(([k, v]) => (
                        <SelectItem key={k} value={k}>{v.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Image</Label>
                <Input value={form.image} onChange={(e) => setField("image", e.target.value)} placeholder="linuxserver/wireguard:latest" className="bg-secondary border-border font-mono text-xs" />
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {POPULAR_IMAGES.map(img => (
                    <button key={img} onClick={() => setField("image", img)}
                      className="text-[10px] px-2 py-0.5 rounded border border-border hover:border-primary/50 text-muted-foreground hover:text-foreground font-mono transition-colors">
                      {img.split("/").pop()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Linked VPN Server (optional)</Label>
                <Select value={form.server_id || "none"} onValueChange={(v) => setField("server_id", v === "none" ? "" : v)}>
                  <SelectTrigger className="bg-secondary border-border"><SelectValue placeholder="Select server..." /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {servers.map(s => (
                      <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Container ID (short hash)</Label>
                <Input value={form.container_id} onChange={(e) => setField("container_id", e.target.value)} placeholder="a1b2c3d4" className="bg-secondary border-border font-mono text-xs" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">Restart Policy</Label>
                  <Select value={form.restart_policy} onValueChange={(v) => setField("restart_policy", v)}>
                    <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="no">No</SelectItem>
                      <SelectItem value="always">Always</SelectItem>
                      <SelectItem value="on-failure">On Failure</SelectItem>
                      <SelectItem value="unless-stopped">Unless Stopped</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Memory Limit (MB)</Label>
                  <Input type="number" value={form.memory_limit} onChange={(e) => setField("memory_limit", parseInt(e.target.value))} className="bg-secondary border-border" />
                </div>
              </div>
            </TabsContent>

            {/* Network & Storage Tab */}
            <TabsContent value="network" className="space-y-4 pt-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Port Mappings</Label>
                <Input value={form.ports} onChange={(e) => setField("ports", e.target.value)} placeholder="51820:51820/udp, 8080:80/tcp" className="bg-secondary border-border font-mono text-xs" />
                <p className="text-[10px] text-muted-foreground">Comma-separated: host:container/proto</p>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Docker Network</Label>
                <Input value={form.network} onChange={(e) => setField("network", e.target.value)} placeholder="bridge" className="bg-secondary border-border" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Volume Mounts</Label>
                <textarea
                  value={form.volumes}
                  onChange={(e) => setField("volumes", e.target.value)}
                  placeholder="/config:/config&#10;/etc/localtime:/etc/localtime:ro"
                  rows={3}
                  className="w-full rounded-md border border-border bg-secondary px-3 py-2 text-xs font-mono resize-none focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Environment Variables</Label>
                <textarea
                  value={form.environment}
                  onChange={(e) => setField("environment", e.target.value)}
                  placeholder="PUID=1000&#10;PGID=1000&#10;TZ=UTC"
                  rows={4}
                  className="w-full rounded-md border border-border bg-secondary px-3 py-2 text-xs font-mono resize-none focus:outline-none focus:ring-1 focus:ring-ring"
                />
                <p className="text-[10px] text-muted-foreground">One per line: KEY=VALUE</p>
              </div>
            </TabsContent>

            {/* Advanced Tab */}
            <TabsContent value="advanced" className="space-y-4 pt-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Cap Add (Linux Capabilities)</Label>
                <Input value={form.cap_add} onChange={(e) => setField("cap_add", e.target.value)} placeholder="NET_ADMIN,SYS_MODULE" className="bg-secondary border-border font-mono text-xs" />
                <p className="text-[10px] text-muted-foreground">Comma-separated capabilities required for VPN</p>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg border border-border bg-secondary/50">
                <div>
                  <p className="text-sm font-medium">Privileged Mode</p>
                  <p className="text-xs text-muted-foreground">Run container with full host privileges</p>
                </div>
                <Switch checked={!!form.privileged} onCheckedChange={(v) => setField("privileged", v)} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">CPU Usage %</Label>
                  <Input type="number" value={form.cpu_usage} onChange={(e) => setField("cpu_usage", parseFloat(e.target.value))} className="bg-secondary border-border" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Memory Usage (MB)</Label>
                  <Input type="number" value={form.memory_usage} onChange={(e) => setField("memory_usage", parseFloat(e.target.value))} className="bg-secondary border-border" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Notes</Label>
                <textarea
                  value={form.notes}
                  onChange={(e) => setField("notes", e.target.value)}
                  placeholder="Additional notes..."
                  rows={3}
                  className="w-full rounded-md border border-border bg-secondary px-3 py-2 text-xs resize-none focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={closeDialog}>Cancel</Button>
            <Button onClick={handleSave} disabled={!form.name || !form.image} className="bg-primary text-primary-foreground hover:bg-primary/90">
              {editContainer ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}