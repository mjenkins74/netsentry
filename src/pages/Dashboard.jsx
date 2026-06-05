import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Server, Users, Activity, Shield } from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import ServerStatusList from "@/components/dashboard/ServerStatusList";
import TrafficChart from "@/components/dashboard/TrafficChart";
import RecentClients from "@/components/dashboard/RecentClients";

export default function Dashboard() {
  const { data: servers = [] } = useQuery({
    queryKey: ["vpn-servers"],
    queryFn: () => base44.entities.VpnServer.list(),
  });

  const { data: clients = [] } = useQuery({
    queryKey: ["vpn-clients"],
    queryFn: () => base44.entities.VpnClient.list(),
  });

  const onlineServers = servers.filter((s) => s.status === "online").length;
  const activeClients = clients.filter((c) => c.status === "active").length;
  const totalTraffic = clients.reduce((sum, c) => sum + (c.data_received || 0) + (c.data_sent || 0), 0);

  return (
    <div className="space-y-8 pb-20 lg:pb-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-heading font-bold tracking-tight">
          Dashboard
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Network overview and monitoring
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Servers" value={servers.length} icon={Server} color="primary" trend={`${onlineServers} online`} />
        <StatCard label="Clients" value={clients.length} icon={Users} color="accent" trend={`${activeClients} active`} />
        <StatCard label="Traffic" value={`${(totalTraffic / 1024).toFixed(1)}G`} icon={Activity} color="chart3" trend="Total transferred" />
        <StatCard label="Security" value="AES-256" icon={Shield} color="chart4" trend="Encryption standard" />
      </div>

      {/* Charts + Lists */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Traffic Chart */}
        <div className="lg:col-span-2 rounded-xl border border-border bg-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading font-semibold">Network Traffic</h2>
            <div className="flex gap-4 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-primary" /> Download
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-accent" /> Upload
              </span>
            </div>
          </div>
          <TrafficChart />
        </div>

        {/* Server Status */}
        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="font-heading font-semibold mb-4">Server Status</h2>
          <ServerStatusList servers={servers} />
        </div>
      </div>

      {/* Recent Clients */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="font-heading font-semibold mb-4">Recent Clients</h2>
        <RecentClients clients={clients} />
      </div>
    </div>
  );
}