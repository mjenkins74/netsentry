import { Monitor, Smartphone, Router, Server, HelpCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const deviceIcons = {
  desktop: Monitor,
  mobile: Smartphone,
  router: Router,
  server: Server,
  other: HelpCircle,
};

const statusStyles = {
  active: "bg-primary/10 text-primary border-primary/20",
  disabled: "bg-muted text-muted-foreground border-border",
  expired: "bg-destructive/10 text-destructive border-destructive/20",
};

export default function RecentClients({ clients }) {
  if (!clients.length) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <Monitor className="w-8 h-8 mx-auto mb-3 opacity-40" />
        <p className="text-sm">No clients configured</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {clients.slice(0, 6).map((client) => {
        const DeviceIcon = deviceIcons[client.device_type] || deviceIcons.other;
        return (
          <div
            key={client.id}
            className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
          >
            <DeviceIcon className="w-4 h-4 text-muted-foreground" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{client.name}</p>
              <p className="text-xs text-muted-foreground font-mono">{client.assigned_ip || "Not assigned"}</p>
            </div>
            <Badge variant="outline" className={cn("text-[10px] font-mono", statusStyles[client.status])}>
              {client.status}
            </Badge>
          </div>
        );
      })}
    </div>
  );
}