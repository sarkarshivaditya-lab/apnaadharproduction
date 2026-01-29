import { Button } from "@/components/ui/button.tsx";
import { Card, CardContent } from "@/components/ui/card.tsx";
import { ArrowRight, Target, Activity, BarChart3, TrendingUp, AlertTriangle, Shield, Database, Zap, LogIn } from "lucide-react";
import { Link } from "react-router-dom";
import { Authenticated, Unauthenticated, AuthLoading } from "convex/react";
import { SignInButton } from "@/components/ui/signin.tsx";
import { useAuth } from "@/hooks/use-auth.ts";
import { Skeleton } from "@/components/ui/skeleton.tsx";

export default function Index() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="h-6 w-6 text-primary" />
            <span className="font-semibold">Aadhaar Insight Platform</span>
          </div>
          <div className="flex items-center gap-4">
            <AuthLoading>
              <Skeleton className="h-9 w-24" />
            </AuthLoading>
            <Authenticated>
              <span className="text-sm text-muted-foreground">{user?.profile.name}</span>
              <Link to="/dashboard">
                <Button size="sm" className="gap-2">
                  Go to Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </Authenticated>
            <Unauthenticated>
              <SignInButton />
            </Unauthenticated>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="container mx-auto px-6 py-20">
        <div className="max-w-4xl mx-auto text-center space-y-6 mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-sm text-sm font-medium mb-4">
            <Shield className="h-4 w-4" />
            <span>UIDAI Decision Support System</span>
          </div>
          <h1 className="text-5xl text-balance font-bold tracking-tight">
            Aadhaar Insight Platform
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
            Unified intelligence layer transforming large-scale datasets into actionable intelligence for proactive decision-making
          </p>
          <div className="flex items-center justify-center gap-4 pt-4">
            <AuthLoading>
              <Skeleton className="h-11 w-40" />
            </AuthLoading>
            <Authenticated>
              <Link to="/dashboard">
                <Button size="lg" className="gap-2">
                  Access Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </Authenticated>
            <Unauthenticated>
              <SignInButton size="lg" className="gap-2">
                <LogIn className="h-4 w-4" />
                Sign In to Access
              </SignInButton>
            </Unauthenticated>
          </div>
        </div>

        {/* System Architecture */}
        <div className="max-w-5xl mx-auto mb-20">
          <Card className="border-border bg-card/50 backdrop-blur">
            <CardContent className="p-8">
              <h2 className="text-2xl font-semibold text-foreground mb-6 text-center">System Architecture</h2>
              <div className="flex items-center justify-center gap-4 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-primary/10 rounded-sm">
                    <Database className="h-5 w-5 text-primary" />
                  </div>
                  <span className="text-sm font-medium">Data</span>
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground" />
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-chart-2/10 rounded-sm">
                    <BarChart3 className="h-5 w-5 text-chart-2" />
                  </div>
                  <span className="text-sm font-medium">Analytics</span>
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground" />
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-chart-3/10 rounded-sm">
                    <Zap className="h-5 w-5 text-chart-3" />
                  </div>
                  <span className="text-sm font-medium">Intelligence</span>
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground" />
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-chart-5/10 rounded-sm">
                    <Target className="h-5 w-5 text-chart-5" />
                  </div>
                  <span className="text-sm font-medium">Decisions</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Analytics Modules */}
        <div className="max-w-6xl mx-auto mb-20">
          <h2 className="text-2xl font-semibold text-foreground mb-3 text-center">Five Integrated Analytics Modules</h2>
          <p className="text-sm text-muted-foreground mb-8 text-center max-w-2xl mx-auto">
            Each module provides specific intelligence to enable faster detection, proactive planning, and prioritized intervention
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="border-border hover:border-primary/50 transition-colors">
              <CardContent className="p-6">
                <div className="p-3 bg-chart-1/10 rounded-sm w-fit mb-4">
                  <Target className="h-6 w-6 text-chart-1" />
                </div>
                <h3 className="text-base font-semibold text-foreground mb-2">Enrolment Gap Analysis</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Identify regions with low enrolment penetration requiring targeted outreach or infrastructure support
                </p>
                <Link to="/dashboard/enrolment-gap" className="text-sm text-primary hover:underline inline-flex items-center gap-1">
                  View Module <ArrowRight className="h-3 w-3" />
                </Link>
              </CardContent>
            </Card>

            <Card className="border-border hover:border-primary/50 transition-colors">
              <CardContent className="p-6">
                <div className="p-3 bg-chart-5/10 rounded-sm w-fit mb-4">
                  <Activity className="h-6 w-6 text-chart-5" />
                </div>
                <h3 className="text-base font-semibold text-foreground mb-2">Update Anomaly Detection</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Monitor spikes and drops indicating operational disruptions, backlog clearance, or data reporting issues
                </p>
                <Link to="/dashboard/anomaly-detection" className="text-sm text-primary hover:underline inline-flex items-center gap-1">
                  View Module <ArrowRight className="h-3 w-3" />
                </Link>
              </CardContent>
            </Card>

            <Card className="border-border hover:border-primary/50 transition-colors">
              <CardContent className="p-6">
                <div className="p-3 bg-chart-2/10 rounded-sm w-fit mb-4">
                  <BarChart3 className="h-6 w-6 text-chart-2" />
                </div>
                <h3 className="text-base font-semibold text-foreground mb-2">Centre Efficiency Analysis</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Optimize capacity allocation to prevent service delays at overloaded centres and reduce waste at underutilized centres
                </p>
                <Link to="/dashboard/centre-efficiency" className="text-sm text-primary hover:underline inline-flex items-center gap-1">
                  View Module <ArrowRight className="h-3 w-3" />
                </Link>
              </CardContent>
            </Card>

            <Card className="border-border hover:border-primary/50 transition-colors">
              <CardContent className="p-6">
                <div className="p-3 bg-chart-3/10 rounded-sm w-fit mb-4">
                  <TrendingUp className="h-6 w-6 text-chart-3" />
                </div>
                <h3 className="text-base font-semibold text-foreground mb-2">Predictive Analytics</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Forecast future demand to enable proactive staffing and resource planning with confidence intervals
                </p>
                <Link to="/dashboard/predictive" className="text-sm text-primary hover:underline inline-flex items-center gap-1">
                  View Module <ArrowRight className="h-3 w-3" />
                </Link>
              </CardContent>
            </Card>

            <Card className="border-border hover:border-primary/50 transition-colors lg:col-span-2">
              <CardContent className="p-6">
                <div className="p-3 bg-destructive/10 rounded-sm w-fit mb-4">
                  <AlertTriangle className="h-6 w-6 text-destructive" />
                </div>
                <h3 className="text-base font-semibold text-foreground mb-2">Risk Scoring Engine</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Prioritize regions where multiple stress signals converge, enabling focused intervention through composite risk assessment
                </p>
                <Link to="/dashboard/risk-scoring" className="text-sm text-primary hover:underline inline-flex items-center gap-1">
                  View Module <ArrowRight className="h-3 w-3" />
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Why This Helps UIDAI */}
        <div className="max-w-4xl mx-auto mb-20">
          <h2 className="text-2xl font-semibold text-foreground mb-8 text-center">Why This Helps UIDAI</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-border bg-card/50">
              <CardContent className="p-6 text-center">
                <div className="p-3 bg-chart-2/10 rounded-sm w-fit mx-auto mb-4">
                  <Zap className="h-6 w-6 text-chart-2" />
                </div>
                <h3 className="text-base font-semibold text-foreground mb-2">Faster Detection</h3>
                <p className="text-sm text-muted-foreground">
                  Real-time monitoring identifies issues before they escalate
                </p>
              </CardContent>
            </Card>

            <Card className="border-border bg-card/50">
              <CardContent className="p-6 text-center">
                <div className="p-3 bg-chart-3/10 rounded-sm w-fit mx-auto mb-4">
                  <TrendingUp className="h-6 w-6 text-chart-3" />
                </div>
                <h3 className="text-base font-semibold text-foreground mb-2">Proactive Planning</h3>
                <p className="text-sm text-muted-foreground">
                  Forecasts enable resource allocation ahead of demand spikes
                </p>
              </CardContent>
            </Card>

            <Card className="border-border bg-card/50">
              <CardContent className="p-6 text-center">
                <div className="p-3 bg-chart-5/10 rounded-sm w-fit mx-auto mb-4">
                  <Target className="h-6 w-6 text-chart-5" />
                </div>
                <h3 className="text-base font-semibold text-foreground mb-2">Prioritized Intervention</h3>
                <p className="text-sm text-muted-foreground">
                  Composite scoring focuses efforts where impact is greatest
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Compliance Statement */}
        <div className="max-w-4xl mx-auto">
          <Card className="border-border bg-primary/5 border-primary/20">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <Shield className="h-5 w-5 text-primary flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-foreground mb-1">Privacy & Compliance</p>
                  <p className="text-sm text-muted-foreground">
                    All analytics are performed on anonymised, aggregated data with no individual-level inference. The platform is designed for auditable, policy-safe decision support.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
