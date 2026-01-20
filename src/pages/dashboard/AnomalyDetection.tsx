import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.tsx";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { TrendingUp, TrendingDown } from "lucide-react";
import { useFilters } from "../_components/filter-context.tsx";
import { InsightPanel } from "@/components/ui/insight-panel.tsx";
import { ComplianceFooter } from "@/components/ui/compliance-footer.tsx";

const timeSeriesData = [
  { date: "Jan 1", updates: 125000, baseline: 120000 },
  { date: "Jan 8", updates: 128000, baseline: 122000 },
  { date: "Jan 15", updates: 131000, baseline: 125000 },
  { date: "Jan 22", updates: 127000, baseline: 123000 },
  { date: "Jan 29", updates: 185000, baseline: 126000, anomaly: true }, // Spike
  { date: "Feb 5", updates: 132000, baseline: 128000 },
  { date: "Feb 12", updates: 135000, baseline: 130000 },
  { date: "Feb 19", updates: 78000, baseline: 132000, anomaly: true }, // Drop
  { date: "Feb 26", updates: 136000, baseline: 134000 },
  { date: "Mar 5", updates: 140000, baseline: 136000 },
  { date: "Mar 12", updates: 142000, baseline: 138000 },
  { date: "Mar 19", updates: 145000, baseline: 140000 },
];

const alerts = [
  {
    type: "Spike",
    severity: "High",
    location: "Maharashtra - Mumbai",
    date: "Jan 29, 2026",
    deviation: "+46.8%",
    value: "185,000 updates",
  },
  {
    type: "Drop",
    severity: "Critical",
    location: "Uttar Pradesh - Lucknow",
    date: "Feb 19, 2026",
    deviation: "-40.9%",
    value: "78,000 updates",
  },
  {
    type: "Spike",
    severity: "Medium",
    location: "Karnataka - Bangalore",
    date: "Mar 10, 2026",
    deviation: "+28.3%",
    value: "162,000 updates",
  },
];

export default function AnomalyDetection() {
  const { period } = useFilters();
  
  // Adjust anomaly count based on period
  const anomalyMultiplier = period === "last-7" ? 0.3 : 
                           period === "last-30" ? 1 :
                           period === "last-90" ? 2.5 :
                           period === "last-180" ? 4.8 : 7.2;
  
  const totalAnomalies = Math.floor(23 * anomalyMultiplier);
  const spikes = Math.floor(15 * anomalyMultiplier);
  const drops = Math.floor(8 * anomalyMultiplier);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground tracking-tight">
          Update Anomaly Detection
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Sudden spikes and drops in Aadhaar update activity
        </p>
        <div className="mt-3 px-3 py-2 bg-muted/50 border border-border rounded-md">
          <p className="text-xs text-muted-foreground italic">
            <strong>Note:</strong> This module is model-ready and illustrative. The uploaded UIDAI dataset contains enrolment data only. Update activity data is not available in the current dataset.
          </p>
        </div>
      </div>

      <InsightPanel>
        Sudden spikes or drops may indicate operational disruptions, backlog clearance drives, or data reporting issues requiring verification.
      </InsightPanel>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Anomalies Detected ({period === "last-7" ? "7d" : period === "last-30" ? "30d" : period === "last-90" ? "90d" : period === "last-180" ? "180d" : "all"})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-foreground">{totalAnomalies}</div>
            <p className="text-xs text-muted-foreground mt-1">{spikes} spikes, {drops} drops</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Average Deviation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-foreground">±34.2%</div>
            <p className="text-xs text-muted-foreground mt-1">From baseline</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Critical Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-destructive">5</div>
            <p className="text-xs text-muted-foreground mt-1">Require immediate action</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border mb-6">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Update Activity Trend</CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Daily update volume with anomaly detection
          </p>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={timeSeriesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="date" 
                stroke="hsl(var(--muted-foreground))"
                tick={{ fontSize: 12 }}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => `${value / 1000}K`}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "0.25rem",
                }}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="baseline" 
                stroke="hsl(var(--muted-foreground))" 
                strokeDasharray="5 5"
                strokeWidth={1}
                name="Baseline"
                dot={false}
              />
              <Line 
                type="monotone" 
                dataKey="updates" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2}
                name="Actual Updates"
                dot={(props) => {
                  const { cx, cy, payload } = props;
                  if (payload.anomaly) {
                    return (
                      <circle 
                        cx={cx} 
                        cy={cy} 
                        r={6} 
                        fill="hsl(var(--destructive))"
                        stroke="hsl(var(--card))"
                        strokeWidth={2}
                      />
                    );
                  }
                  return <circle cx={cx} cy={cy} r={3} fill="hsl(var(--primary))" />;
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Recent Anomaly Alerts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {alerts.map((alert, index) => (
              <div key={index} className="flex items-start gap-4 p-4 border border-border rounded-sm">
                <div className={`p-2 rounded-sm ${
                  alert.type === "Spike" ? "bg-chart-5/10" : "bg-destructive/10"
                }`}>
                  {alert.type === "Spike" ? (
                    <TrendingUp className={`h-5 w-5 ${
                      alert.severity === "High" ? "text-chart-5" : "text-chart-5"
                    }`} />
                  ) : (
                    <TrendingDown className="h-5 w-5 text-destructive" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          {alert.type} Detected
                        </span>
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-sm ${
                          alert.severity === "Critical" ? "bg-destructive/10 text-destructive" :
                          alert.severity === "High" ? "bg-chart-5/10 text-chart-5" :
                          "bg-chart-2/10 text-chart-2"
                        }`}>
                          {alert.severity}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{alert.location}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold text-foreground">{alert.deviation}</div>
                      <p className="text-xs text-muted-foreground mt-0.5">{alert.date}</p>
                    </div>
                  </div>
                  <div className="mt-2 text-sm text-foreground">
                    <span className="font-medium">Volume: </span>{alert.value}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <ComplianceFooter />
    </div>
  );
}
