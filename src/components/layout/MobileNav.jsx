import { Link, useLocation } from "react-router-dom";
import { Shield, Server, Users, LayoutDashboard, Settings, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Home", icon: LayoutDashboard, path: "/" },
  { label: "Servers", icon: Server, path: "/servers" },
  { label: "Clients", icon: Users, path: "/clients" },
  { label: "Activity", icon: Activity, path: "/activity" },
  { label: "Settings", icon: Settings, path: "/settings" },
];

export default function MobileNav() {
  const location = useLocation();

  return (
    <>
      {/* Top bar */}
      <div className="fixed top-0 left-0 right-0 h-14 bg-card border-b border-border flex items-center px-4 z-50">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" />
          <span className="font-heading font-bold text-sm">VPN<span className="text-primary">Guard</span></span>
        </div>
      </div>
      {/* Bottom tabs */}
      <div className="fixed bottom-0 left-0 right-0 h-16 bg-card border-t border-border flex items-center justify-around z-50 pb-safe">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex flex-col items-center gap-1 text-[10px] font-medium transition-colors",
                isActive ? "text-primary" : "text-muted-foreground"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </Link>
          );
        })}
      </div>
      {/* Spacers */}
      <div className="h-14" />
    </>
  );
}