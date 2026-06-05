import { cn } from "@/lib/utils";
import { Server, Wifi, WifiOff, Wrench } from "lucide-react";

const statusConfig = {
  online: { icon: Wifi, color: "text-primary", bg: "bg-primary/10", dot: "bg-primary shadow-[0_0_6px_hsl(162,72%,50%)]" },
  offline: { icon: WifiOff, color: "text-destructive", bg: "bg-destructive/10", dot: "bg-destructive" },
  maintenance: { icon: Wrench, color: "text-[hsl(45,90%,55%)]", bg: "bg-[hsl(45,90%,55%)]/10", dot: "bg-[hsl(45,90%,55%)]" },
};

export default function ServerStatusList({ servers }) {
  if (!servers.length) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <Server className="w-8 h-8 mx-auto mb-3 opacity-40" />
        <p className="text-sm">No servers configured</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {servers.map((server) => {
        const cfg = statusConfig[server.status] || statusConfig.offline;
        return (
          <div
            key={server.id}
            className="flex items-center gap-4 p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
          >
            <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center", cfg.bg)}>
              <cfg.icon className={cn("w-4 h-4", cfg.color)} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{server.name}</p>
              <p className="text-xs text-muted-foreground font-mono">{server.host}:{server.port}</p>
            </div>
            <div className="flex items-center gap-2">
              <div className={cn("w-2 h-2 rounded-full", cfg.dot)} />
              <span className={cn("text-xs font-medium capitalize", cfg.color)}>{server.status}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}