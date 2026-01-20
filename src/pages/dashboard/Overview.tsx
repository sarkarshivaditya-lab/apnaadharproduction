import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.tsx";
import { Users, FileCheck, AlertTriangle, TrendingUp, Shield } from "lucide-react";
import { Authenticated, Unauthenticated, AuthLoading } from "convex/react";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { SignInButton } from "@/components/ui/signin.tsx";

const metrics = [
  {
    title: "Total Enrollments",
    value: "138.5 Cr",
    change: "+2.3% from last month",
    icon: Users,
    trend: "up",
  },
  {
    title: "Verified Today",
    value: "12.4 L",
    change: "+5.1% from yesterday",
    icon: FileCheck,
    trend: "up",
  },
  {
    title: "Pending Verifications",
    value: "2,847",
    change: "-12% from last week",
    icon: AlertTriangle,
    trend: "down",
  },
  {
    title: "System Uptime",
    value: "99.97%",
    change: "Last 30 days",
    icon: TrendingUp,
    trend: "stable",
  },
];

function OverviewContent() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground tracking-tight">
          Dashboard Overview
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Real-time analytics and system performance metrics
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.title} className="border-border">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {metric.title}
                  </CardTitle>
                  <div className="h-8 w-8 rounded-sm bg-primary/10 flex items-center justify-center">
                    <Icon className="h-4 w-4 text-primary" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-semibold text-foreground">
                  {metric.value}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {metric.change}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Regional Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { region: "North India", percentage: 28, count: "38.7 Cr" },
                { region: "South India", percentage: 24, count: "33.2 Cr" },
                { region: "West India", percentage: 22, count: "30.5 Cr" },
                { region: "East India", percentage: 18, count: "24.9 Cr" },
                { region: "Central India", percentage: 8, count: "11.2 Cr" },
              ].map((item) => (
                <div key={item.region} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-foreground">{item.region}</span>
                    <span className="text-muted-foreground">{item.count}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-sm overflow-hidden">
                    <div
                      className="h-full bg-primary"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Recent Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { 
                  type: "High Priority", 
                  message: "Server response time increased by 15%", 
                  time: "2 minutes ago",
                  severity: "high"
                },
                { 
                  type: "Medium Priority", 
                  message: "Database backup completed successfully", 
                  time: "1 hour ago",
                  severity: "medium"
                },
                { 
                  type: "Low Priority", 
                  message: "System maintenance scheduled for tomorrow", 
                  time: "3 hours ago",
                  severity: "low"
                },
              ].map((alert, index) => (
                <div key={index} className="flex items-start gap-3 p-3 rounded-sm bg-muted/50">
                  <div className={`h-2 w-2 rounded-full mt-1.5 ${
                    alert.severity === "high" ? "bg-destructive" :
                    alert.severity === "medium" ? "bg-chart-5" :
                    "bg-chart-2"
                  }`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-foreground">{alert.type}</span>
                      <span className="text-xs text-muted-foreground">{alert.time}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-0.5">{alert.message}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function Overview() {
  return (
    <>
      <Unauthenticated>
        <div className="flex flex-col items-center justify-center py-20">
          <div className="text-center space-y-4 max-w-md">
            <Shield className="h-12 w-12 text-muted-foreground mx-auto" />
            <h2 className="text-xl font-semibold text-foreground">Authentication Required</h2>
            <p className="text-sm text-muted-foreground">
              Please sign in with your authorized UIDAI credentials to access the decision support system.
            </p>
            <SignInButton />
          </div>
        </div>
      </Unauthenticated>
      <AuthLoading>
        <div className="space-y-4">
          <Skeleton className="h-8 w-64" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        </div>
      </AuthLoading>
      <Authenticated>
        <OverviewContent />
      </Authenticated>
    </>
  );
}
