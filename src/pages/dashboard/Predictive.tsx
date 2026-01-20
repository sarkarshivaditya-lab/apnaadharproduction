import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.tsx";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, Legend, Area, ComposedChart } from "recharts";
import { InsightPanel } from "@/components/ui/insight-panel.tsx";
import { ComplianceFooter } from "@/components/ui/compliance-footer.tsx";

const forecastData = [
  { month: "Jan", actual: 4200000, predicted: null, lower: null, upper: null },
  { month: "Feb", actual: 4350000, predicted: null, lower: null, upper: null },
  { month: "Mar", actual: 4280000, predicted: null, lower: null, upper: null },
  { month: "Apr", actual: 4450000, predicted: null, lower: null, upper: null },
  { month: "May", actual: 4380000, predicted: null, lower: null, upper: null },
  { month: "Jun", actual: 4520000, predicted: null, lower: null, upper: null },
  { month: "Jul", actual: null, predicted: 4650000, lower: 4450000, upper: 4850000 },
  { month: "Aug", actual: null, predicted: 4720000, lower: 4490000, upper: 4950000 },
  { month: "Sep", actual: null, predicted: 4580000, lower: 4320000, upper: 4840000 },
  { month: "Oct", actual: null, predicted: 4810000, lower: 4520000, upper: 5100000 },
  { month: "Nov", actual: null, predicted: 4890000, lower: 4580000, upper: 5200000 },
  { month: "Dec", actual: null, predicted: 5050000, lower: 4700000, upper: 5400000 },
];

const updateForecast = [
  { month: "Jan", actual: 12500000, predicted: null },
  { month: "Feb", actual: 12800000, predicted: null },
  { month: "Mar", actual: 13100000, predicted: null },
  { month: "Apr", actual: 12900000, predicted: null },
  { month: "May", actual: 13300000, predicted: null },
  { month: "Jun", actual: 13600000, predicted: null },
  { month: "Jul", actual: null, predicted: 13850000 },
  { month: "Aug", actual: null, predicted: 14100000 },
  { month: "Sep", actual: null, predicted: 13900000 },
  { month: "Oct", actual: null, predicted: 14350000 },
  { month: "Nov", actual: null, predicted: 14600000 },
  { month: "Dec", actual: null, predicted: 14900000 },
];

export default function Predictive() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground tracking-tight">
          Predictive Analytics
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Forecasted enrollment and update demand with confidence intervals
        </p>
      </div>

      <InsightPanel>
        Forecasts highlight upcoming demand pressure to support proactive staffing and resource planning.
      </InsightPanel>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Predicted Enrollments (Jul-Dec)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-foreground">2.9 Cr</div>
            <p className="text-xs text-muted-foreground mt-1">±8% confidence range</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Predicted Updates (Jul-Dec)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-foreground">8.6 Cr</div>
            <p className="text-xs text-muted-foreground mt-1">±6% confidence range</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Peak Demand Month
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-foreground">Dec</div>
            <p className="text-xs text-muted-foreground mt-1">5.05 Cr enrollments expected</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Model Accuracy
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-foreground">92.4%</div>
            <p className="text-xs text-muted-foreground mt-1">Based on last 24 months</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border mb-6">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Enrollment Forecast</CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Historical data (Jan-Jun) and predicted values (Jul-Dec) with confidence bands
          </p>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <ComposedChart data={forecastData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="month" 
                stroke="hsl(var(--muted-foreground))"
                tick={{ fontSize: 12 }}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`}
                domain={[4000000, 5500000]}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "0.25rem",
                }}
                formatter={(value: number) => value ? value.toLocaleString() : "N/A"}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="upper"
                stroke="hsl(var(--chart-2))"
                strokeWidth={1}
                strokeOpacity={0.3}
                fill="hsl(var(--chart-2))"
                fillOpacity={0.15}
                name="Confidence Band (Upper)"
              />
              <Area
                type="monotone"
                dataKey="lower"
                stroke="hsl(var(--chart-2))"
                strokeWidth={1}
                strokeOpacity={0.3}
                fill="hsl(var(--background))"
                fillOpacity={1}
                name="Confidence Band (Lower)"
              />
              <Line 
                type="monotone" 
                dataKey="actual" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2.5}
                name="Historical Data"
                dot={{ r: 4, fill: "hsl(var(--primary))", strokeWidth: 0 }}
                connectNulls={false}
              />
              <Line 
                type="monotone" 
                dataKey="predicted" 
                stroke="hsl(var(--chart-2))" 
                strokeWidth={2.5}
                strokeDasharray="5 5"
                name="Forecast"
                dot={{ r: 4, fill: "hsl(var(--chart-2))", strokeWidth: 0 }}
                connectNulls={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Update Demand Forecast</CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Predicted Aadhaar update requests for upcoming months
          </p>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={updateForecast}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="month" 
                stroke="hsl(var(--muted-foreground))"
                tick={{ fontSize: 12 }}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "0.25rem",
                }}
                formatter={(value: number) => value.toLocaleString()}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="actual" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2}
                name="Historical Updates"
                dot={{ r: 4 }}
              />
              <Line 
                type="monotone" 
                dataKey="predicted" 
                stroke="hsl(var(--chart-2))" 
                strokeWidth={2}
                strokeDasharray="5 5"
                name="Predicted Updates"
                dot={{ r: 4, fill: "hsl(var(--chart-2))" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <ComplianceFooter />
    </div>
  );
}
