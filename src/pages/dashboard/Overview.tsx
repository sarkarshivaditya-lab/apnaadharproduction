import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.tsx";
import { Users, FileCheck, AlertTriangle, TrendingUp, Shield, Target, BarChart3, Activity } from "lucide-react";
import { Authenticated, Unauthenticated, AuthLoading } from "convex/react";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { SignInButton } from "@/components/ui/signin.tsx";
import { Link } from "react-router-dom";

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

const modules = [
  {
    title: "Enrolment Gap Analysis",
    description: "Identify regions with low enrolment penetration requiring targeted outreach",
    icon: Target,
    path: "/dashboard/enrolment-gap",
    color: "text-chart-1",
  },
  {
    title: "Anomaly Detection",
    description: "Monitor update activity spikes and drops indicating operational issues",
    icon: Activity,
    path: "/dashboard/anomaly-detection",
    color: "text-chart-5",
  },
  {
    title: "Centre Efficiency",
    description: "Optimize resource allocation across overloaded and underutilized centres",
    icon: BarChart3,
    path: "/dashboard/centre-efficiency",
    color: "text-chart-2",
  },
  {
    title: "Predictive Analytics",
    description: "Forecast future demand to enable proactive staffing and planning",
    icon: TrendingUp,
    path: "/dashboard/predictive",
    color: "text-chart-3",
  },
  {
    title: "Risk Scoring",
    description: "Prioritize regions with converging stress signals for focused intervention",
    icon: AlertTriangle,
    path: "/dashboard/risk-scoring",
    color: "text-destructive",
  },
];

function OverviewContent() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-foreground tracking-tight">
          Aadhaar Insight Platform
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Unified intelligence layer for UIDAI decision-making · Data → Analytics → Intelligence → Decisions
        </p>
      </div>

      <div className="p-6 mb-8 bg-primary/5 border border-primary/20 rounded-sm">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-primary/10 rounded-sm">
            <Shield className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1">
            <h2 className="text-base font-semibold text-foreground mb-2">System Architecture</h2>
            <p className="text-sm text-muted-foreground leading-relaxed mb-3">
              This platform transforms large-scale Aadhaar datasets into actionable intelligence through five integrated analytics modules:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
              {modules.map((module) => {
                const Icon = module.icon;
                return (
                  <Link
                    key={module.title}
                    to={module.path}
                    className="p-3 bg-card hover:bg-muted/50 border border-border rounded-sm transition-colors"
                  >
                    <Icon className={`h-5 w-5 ${module.color} mb-2`} />
                    <div className="text-xs font-semibold text-foreground mb-1">{module.title}</div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{module.description}</p>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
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

      <div className="mt-8 pt-6 border-t border-border">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Shield className="h-3.5 w-3.5" />
          <span>
            All analytics are performed on anonymised, aggregated data with no individual-level inference.
          </span>
        </div>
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
