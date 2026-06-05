import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const mockData = [
  { time: "00:00", download: 120, upload: 45 },
  { time: "04:00", download: 80, upload: 30 },
  { time: "08:00", download: 250, upload: 120 },
  { time: "12:00", download: 380, upload: 180 },
  { time: "16:00", download: 420, upload: 200 },
  { time: "20:00", download: 310, upload: 150 },
  { time: "Now", download: 290, upload: 140 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg p-3 shadow-xl">
      <p className="text-xs text-muted-foreground font-mono mb-2">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} className="text-xs font-medium" style={{ color: entry.color }}>
          {entry.name}: {entry.value} MB/s
        </p>
      ))}
    </div>
  );
};

export default function TrafficChart() {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={mockData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="gradDown" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(162, 72%, 50%)" stopOpacity={0.3} />
              <stop offset="100%" stopColor="hsl(162, 72%, 50%)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradUp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(270, 60%, 60%)" stopOpacity={0.3} />
              <stop offset="100%" stopColor="hsl(270, 60%, 60%)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="time" tick={{ fontSize: 10, fill: "hsl(215, 14%, 50%)" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 10, fill: "hsl(215, 14%, 50%)" }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="download" name="Download" stroke="hsl(162, 72%, 50%)" fill="url(#gradDown)" strokeWidth={2} />
          <Area type="monotone" dataKey="upload" name="Upload" stroke="hsl(270, 60%, 60%)" fill="url(#gradUp)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}