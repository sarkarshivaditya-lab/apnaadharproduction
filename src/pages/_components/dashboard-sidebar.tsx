import { Link, useLocation } from "react-router-dom";
import { 
  MapPin, 
  TrendingDown, 
  Building, 
  LineChart,
  AlertTriangle
} from "lucide-react";
import { cn } from "@/lib/utils.ts";

const navigation = [
  { name: "Enrolment Gap Analysis", href: "/dashboard/enrolment-gap", icon: MapPin },
  { name: "Update Anomaly Detection", href: "/dashboard/anomaly-detection", icon: TrendingDown },
  { name: "Centre Efficiency Analysis", href: "/dashboard/centre-efficiency", icon: Building },
  { name: "Predictive Analytics", href: "/dashboard/predictive", icon: LineChart },
  { name: "Risk Scoring Engine", href: "/dashboard/risk-scoring", icon: AlertTriangle },
];

export function DashboardSidebar() {
  const location = useLocation();

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-sidebar border-r border-sidebar-border flex flex-col">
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
      
      <nav className="px-3 py-4 flex-1">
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
      
      <div className="px-4 py-4 border-t border-sidebar-border">
        <p className="text-xs text-sidebar-foreground/50 leading-relaxed">
          Transforming anonymised Aadhaar data into actionable intelligence for UIDAI through analytics, prediction, and anomaly detection.
        </p>
      </div>
    </aside>
  );
}
