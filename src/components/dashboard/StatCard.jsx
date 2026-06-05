import { cn } from "@/lib/utils";

export default function StatCard({ label, value, icon: Icon, trend, color = "primary" }) {
  const colorMap = {
    primary: "text-primary bg-primary/10 border-primary/20 shadow-[0_0_20px_-5px_hsl(162,72%,50%,0.15)]",
    accent: "text-accent bg-accent/10 border-accent/20 shadow-[0_0_20px_-5px_hsl(270,60%,60%,0.15)]",
    destructive: "text-destructive bg-destructive/10 border-destructive/20",
    chart3: "text-[hsl(200,80%,55%)] bg-[hsl(200,80%,55%)]/10 border-[hsl(200,80%,55%)]/20",
    chart4: "text-[hsl(45,90%,55%)] bg-[hsl(45,90%,55%)]/10 border-[hsl(45,90%,55%)]/20",
  };

  return (
    <div className={cn("rounded-xl border p-5 transition-all duration-300 hover:scale-[1.02]", colorMap[color])}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-mono uppercase tracking-wider opacity-70">{label}</span>
        {Icon && <Icon className="w-4 h-4 opacity-50" />}
      </div>
      <div className="text-3xl font-heading font-bold tracking-tight">{value}</div>
      {trend && (
        <p className="text-xs mt-2 opacity-60">{trend}</p>
      )}
    </div>
  );
}