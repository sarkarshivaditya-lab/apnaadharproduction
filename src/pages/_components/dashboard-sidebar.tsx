import { Link, useLocation } from "react-router-dom";
import { 
  MapPin, 
  TrendingDown, 
  Building, 
  LineChart,
  AlertTriangle,
  Users,
  ShieldCheck,
  UserCog,
  Eye,
  LogOut,
  FileText
} from "lucide-react";
import { cn } from "@/lib/utils.ts";
import { useUserRole } from "@/hooks/use-user-role.ts";
import { useAuth } from "@/hooks/use-auth.ts";
import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { Separator } from "@/components/ui/separator.tsx";

const analyticsNavigation = [
  { name: "Enrolment Gap Analysis", href: "/dashboard/enrolment-gap", icon: MapPin },
  { name: "Update Anomaly Detection", href: "/dashboard/anomaly-detection", icon: TrendingDown },
  { name: "Centre Efficiency Analysis", href: "/dashboard/centre-efficiency", icon: Building },
  { name: "Predictive Analytics", href: "/dashboard/predictive", icon: LineChart },
  { name: "Risk Scoring Engine", href: "/dashboard/risk-scoring", icon: AlertTriangle },
];

const reportsNavigation = [
  { name: "Reports & Exports", href: "/dashboard/reports", icon: FileText },
];

const adminNavigation = [
  { name: "User Administration", href: "/dashboard/admin", icon: Users },
];

const roleConfig = {
  admin: { label: "Administrator", icon: ShieldCheck, color: "bg-red-500/10 text-red-600" },
  analyst: { label: "Analyst", icon: UserCog, color: "bg-blue-500/10 text-blue-600" },
  viewer: { label: "Viewer", icon: Eye, color: "bg-gray-500/10 text-gray-600" },
};

export function DashboardSidebar() {
  const location = useLocation();
  const { user, isAdmin, isLoading } = useUserRole();
  const { signoutRedirect } = useAuth();

  const handleSignOut = () => {
    signoutRedirect();
  };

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
      
      <nav className="px-3 py-4 flex-1 overflow-y-auto">
        <div className="mb-2 px-3">
          <span className="text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wider">
            Analytics
          </span>
        </div>
        <div className="space-y-1">
          {analyticsNavigation.map((item) => {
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

        {/* Reports Section */}
        <Separator className="my-4" />
        <div className="mb-2 px-3">
          <span className="text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wider">
            Reports
          </span>
        </div>
        <div className="space-y-1">
          {reportsNavigation.map((item) => {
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

        {isAdmin && (
          <>
            <Separator className="my-4" />
            <div className="mb-2 px-3">
              <span className="text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wider">
                Administration
              </span>
            </div>
            <div className="space-y-1">
              {adminNavigation.map((item) => {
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
          </>
        )}
      </nav>
      
      <div className="border-t border-sidebar-border">
        {/* User Info */}
        <div className="px-4 py-3">
          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-5 w-20" />
            </div>
          ) : user ? (
            <div className="space-y-2">
              <p className="text-sm font-medium text-sidebar-foreground truncate">
                {user.name || "User"}
              </p>
              {user.role && roleConfig[user.role] && (
                <Badge variant="outline" className={cn("text-xs", roleConfig[user.role].color)}>
                  {(() => {
                    const Icon = roleConfig[user.role].icon;
                    return <Icon className="h-3 w-3 mr-1" />;
                  })()}
                  {roleConfig[user.role].label}
                </Badge>
              )}
            </div>
          ) : null}
        </div>

        {/* Sign Out Button */}
        {user && (
          <div className="px-4 pb-3">
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start gap-2 text-sidebar-foreground/70"
              onClick={handleSignOut}
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </div>
        )}

        <div className="px-4 py-3 border-t border-sidebar-border">
          <p className="text-xs text-sidebar-foreground/50 leading-relaxed">
            Transforming anonymised Aadhaar data into actionable intelligence for UIDAI through analytics, prediction, and anomaly detection.
          </p>
        </div>
      </div>
    </aside>
  );
}
