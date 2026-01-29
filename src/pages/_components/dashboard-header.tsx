import { Bell, Settings, User, ShieldCheck, UserCog, Eye } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { GlobalFilters } from "./global-filters.tsx";
import { useUserRole } from "@/hooks/use-user-role.ts";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { cn } from "@/lib/utils.ts";

const roleConfig = {
  admin: { label: "Admin", icon: ShieldCheck, color: "bg-red-500/10 text-red-600 border-red-200" },
  analyst: { label: "Analyst", icon: UserCog, color: "bg-blue-500/10 text-blue-600 border-blue-200" },
  viewer: { label: "Viewer", icon: Eye, color: "bg-gray-500/10 text-gray-600 border-gray-200" },
};

export function DashboardHeader() {
  const { user, isLoading } = useUserRole();

  return (
    <div className="border-b border-border bg-card">
      <div className="h-16 px-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-lg font-semibold text-foreground">Aadhaar Insight Platform</h1>
            <p className="text-xs text-muted-foreground">Government of India · UIDAI</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="rounded-sm">
            <Bell className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="rounded-sm">
            <Settings className="h-4 w-4" />
          </Button>
          <div className="flex items-center gap-3 pl-3 border-l border-border">
            {isLoading ? (
              <div className="flex items-center gap-2">
                <Skeleton className="h-8 w-8 rounded-sm" />
                <div>
                  <Skeleton className="h-4 w-24 mb-1" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
            ) : user ? (
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-sm bg-primary/10 flex items-center justify-center">
                  <User className="h-4 w-4 text-primary" />
                </div>
                <div className="text-sm">
                  <div className="font-medium flex items-center gap-2">
                    {user.name || "Official"}
                    {user.role && roleConfig[user.role] && (
                      <Badge variant="outline" className={cn("text-[10px] px-1.5 py-0", roleConfig[user.role].color)}>
                        {roleConfig[user.role].label}
                      </Badge>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground">{user.email}</div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
      
      <div className="px-8 py-4 border-t border-border">
        <GlobalFilters />
      </div>
    </div>
  );
}
