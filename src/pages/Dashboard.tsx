import { Authenticated, AuthLoading, Unauthenticated } from "convex/react";
import { Outlet } from "react-router-dom";
import { DashboardHeader } from "./_components/dashboard-header.tsx";
import { DashboardSidebar } from "./_components/dashboard-sidebar.tsx";
import { FilterProvider } from "./_components/filter-context.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { Card, CardContent } from "@/components/ui/card.tsx";
import { SignInButton } from "@/components/ui/signin.tsx";
import { Shield, Lock } from "lucide-react";

function DashboardLoading() {
  return (
    <div className="min-h-screen bg-background">
      <div className="fixed left-0 top-0 h-screen w-64 bg-sidebar border-r border-sidebar-border">
        <div className="h-16 border-b border-sidebar-border flex items-center px-6">
          <Skeleton className="h-8 w-32" />
        </div>
        <div className="p-4 space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      </div>
      <div className="pl-64">
        <div className="h-16 border-b border-border bg-card px-8 flex items-center">
          <Skeleton className="h-8 w-48" />
        </div>
        <main className="px-8 py-6">
          <Skeleton className="h-64 w-full" />
        </main>
      </div>
    </div>
  );
}

function LoginRequired() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 flex items-center justify-center p-6">
      <Card className="max-w-md w-full">
        <CardContent className="pt-8 pb-8 text-center space-y-6">
          <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <Lock className="h-8 w-8 text-primary" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold">Authentication Required</h1>
            <p className="text-muted-foreground">
              Please sign in to access the Aadhaar Insight Platform dashboard.
            </p>
          </div>
          <SignInButton />
          <div className="flex items-center gap-2 justify-center text-xs text-muted-foreground">
            <Shield className="h-3 w-3" />
            <span>Secure access via UIDAI authentication</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function AuthenticatedDashboard() {
  return (
    <FilterProvider>
      <div className="min-h-screen bg-background">
        <DashboardSidebar />
        <div className="pl-64">
          <DashboardHeader />
          <main className="px-8 py-6">
            <Outlet />
          </main>
        </div>
      </div>
    </FilterProvider>
  );
}

export default function Dashboard() {
  return (
    <>
      <AuthLoading>
        <DashboardLoading />
      </AuthLoading>
      <Unauthenticated>
        <LoginRequired />
      </Unauthenticated>
      <Authenticated>
        <AuthenticatedDashboard />
      </Authenticated>
    </>
  );
}
