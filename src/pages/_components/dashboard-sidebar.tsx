import { Link, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, 
  BarChart3, 
  Users, 
  FileText,
  Database,
  Shield,
  TrendingUp
} from "lucide-react";
import { cn } from "@/lib/utils.ts";

const navigation = [
  { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Enrollments", href: "/enrollments", icon: Users },
  { name: "Reports", href: "/reports", icon: FileText },
  { name: "Data Management", href: "/data", icon: Database },
  { name: "Security", href: "/security", icon: Shield },
  { name: "Performance", href: "/performance", icon: TrendingUp },
];

export function DashboardSidebar() {
  const location = useLocation();

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-sidebar border-r border-sidebar-border">
      <div className="h-16 border-b border-sidebar-border flex items-center px-6">
        <div>
          <h1 className="text-lg font-semibold text-sidebar-foreground tracking-tight">
            Apna Aadhaar
          </h1>
          <p className="text-xs text-sidebar-foreground/60 font-medium">
            UIDAI Decision Support System
          </p>
        </div>
      </div>
      
      <nav className="px-3 py-4">
        <div className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.href;
            
            return (
              <Link
                key={item.name}
                to={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-sm text-sm font-medium transition-colors",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.name}
              </Link>
            );
          })}
        </div>
      </nav>
    </aside>
  );
}
