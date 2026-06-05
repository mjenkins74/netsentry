import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Activity, Server, Users, Clock, ArrowDownToLine, ArrowUpFromLine } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

export default function ActivityLog() {
  const { data: servers = [] } = useQuery({
    queryKey: ["vpn-servers"],
    queryFn: () => base44.entities.VpnServer.list(),
  });

  const { data: clients = [] } = useQuery({
    queryKey: ["vpn-clients"],
    queryFn: () => base44.entities.VpnClient.list("-updated_date"),
  });

  // Build activity items from clients and servers based on creation/update dates
  const activities = [
    ...clients.map((c) => ({
      id: c.id,
      type: "client",
      name: c.name,
      action: c.created_date === c.updated_date ? "created" : "updated",
      date: c.updated_date,
      status: c.status,
      dataIn: c.data_received || 0,
      dataOut: c.data_sent || 0,
    })),
    ...servers.map((s) => ({
      id: s.id,
      type: "server",
      name: s.name,
      action: s.created_date === s.updated_date ? "added" : "modified",
      date: s.updated_date,
      status: s.status,
    })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="space-y-8 pb-20 lg:pb-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-heading font-bold tracking-tight">Activity</h1>
        <p className="text-muted-foreground text-sm mt-1">Recent changes and events</p>
      </div>

      {activities.length === 0 ? (
        <div className="text-center py-24 rounded-xl border border-dashed border-border">
          <Activity className="w-12 h-12 mx-auto mb-4 text-muted-foreground/40" />
          <h3 className="font-heading font-semibold mb-1">No activity yet</h3>
          <p className="text-sm text-muted-foreground">Actions will appear here as you manage servers and clients</p>
        </div>
      ) : (
        <div className="space-y-2">
          {activities.map((item) => (
            <div key={`${item.type}-${item.id}`} className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border hover:border-primary/20 transition-all">
              <div className={cn(
                "w-10 h-10 rounded-lg flex items-center justify-center",
                item.type === "server" ? "bg-primary/10" : "bg-accent/10"
              )}>
                {item.type === "server" ? (
                  <Server className="w-5 h-5 text-primary" />
                ) : (
                  <Users className="w-5 h-5 text-accent" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">
                  <span className="capitalize">{item.type}</span>{" "}
                  <span className="text-foreground font-semibold">{item.name}</span>{" "}
                  <span className="text-muted-foreground">{item.action}</span>
                </p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {item.date ? format(new Date(item.date), "MMM d, HH:mm") : "—"}
                  </span>
                  {item.type === "client" && (
                    <span className="text-xs text-muted-foreground flex items-center gap-2">
                      <ArrowDownToLine className="w-3 h-3 text-primary" /> {item.dataIn.toFixed(0)} MB
                      <ArrowUpFromLine className="w-3 h-3 text-accent" /> {item.dataOut.toFixed(0)} MB
                    </span>
                  )}
                </div>
              </div>
              <Badge variant="outline" className={cn(
                "text-[10px] font-mono capitalize",
                item.status === "online" || item.status === "active" ? "text-primary border-primary/20" :
                item.status === "maintenance" ? "text-[hsl(45,90%,55%)] border-[hsl(45,90%,55%)]/20" :
                "text-muted-foreground border-border"
              )}>
                {item.status}
              </Badge>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}