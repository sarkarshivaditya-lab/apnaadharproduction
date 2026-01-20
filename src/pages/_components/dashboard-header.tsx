import { Bell, Settings, User } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import { SignInButton } from "@/components/ui/signin.tsx";
import { Authenticated, Unauthenticated } from "convex/react";
import { useAuth } from "@/hooks/use-auth.ts";

export function DashboardHeader() {
  const { user } = useAuth();

  return (
    <header className="h-16 border-b border-border bg-card px-8 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <h2 className="text-sm font-medium text-muted-foreground">
          Government of India
        </h2>
      </div>
      
      <div className="flex items-center gap-3">
        <Authenticated>
          <Button variant="ghost" size="icon" className="rounded-sm">
            <Bell className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="rounded-sm">
            <Settings className="h-4 w-4" />
          </Button>
          <div className="flex items-center gap-3 pl-3 border-l border-border">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-sm bg-primary/10 flex items-center justify-center">
                <User className="h-4 w-4 text-primary" />
              </div>
              <div className="text-sm">
                <div className="font-medium">{user?.profile.name || "Official"}</div>
                <div className="text-xs text-muted-foreground">{user?.profile.email}</div>
              </div>
            </div>
          </div>
        </Authenticated>
        <Unauthenticated>
          <SignInButton />
        </Unauthenticated>
      </div>
    </header>
  );
}
