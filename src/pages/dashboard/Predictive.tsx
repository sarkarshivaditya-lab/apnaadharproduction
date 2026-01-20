import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.tsx";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import { InsightPanel } from "@/components/ui/insight-panel.tsx";
import { ComplianceFooter } from "@/components/ui/compliance-footer.tsx";

/**
 * IMPORTANT:
 * Historical and forecast data are rendered as TWO CONTINUOUS SERIES.
 * This avoids Recharts null-fragment rendering bugs and guarantees stability.
 */

const historicalData = [
  { month: "Jan", value: 4200000 },
  { month: "Feb", value: 4350000 },
  { month: "Mar", value: 4280000 },
  { month: "Apr", value: 4450000 },
  { month: "May", value: 4380000 },
  { month: "Jun", value: 4520000 },
];

const forecastData = [
  { month: "Jul", value: 4650000 },
  { month: "Aug", value: 4720000 },
  { month: "Sep", value: 4580000 },
  { month: "Oct", value: 4810000 },
  { month: "Nov", value: 4890000 },
  { month: "Dec", value: 5050000 },
];

const updateHistorical = [
  { month: "Jan", value: 12500000 },
  { month: "Feb", value: 12800000 },
  { month: "Mar", value: 13100000 },
  { month: "Apr", value: 12900000 },
  { month: "May", value: 13300000 },
  { month: "Jun", value: 13600000 },
];

const updateForecast = [
  { month: "Jul", value: 13850000 },
  { month: "Aug", value: 14100000 },
  { month: "Sep", value: 13900000 },
  { month: "Oct", value: 14350000 },
  { month: "Nov", value: 14600000 },
  { month: "Dec", value: 14900000 },
];

export default function Predictive() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">
          Predictive Analytics
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Forecasted enrolment and update demand to support proactive planning
        </p>
      </div>

      <InsightPanel>
        Forecasts highlight upcoming demand pressure to support proactive staffing and resource planning.
      </InsightPanel>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Predicted Enrolments (Jul–Dec)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">2.9 Cr</div>
            <p className="text-xs text-muted-foreground mt-1">±8% confidence range</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Predicted Updates (Jul–Dec)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">8.6 Cr</div>
            <p className="text-xs text-muted-foreground mt-1">±6% confidence range</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Peak Demand Month
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">Dec</div>
            <p className="text-xs text-muted-foreground mt-1">
              5.05 Cr enrolments expected
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Model Accuracy
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">92.4%</div>
            <p className="text-xs text-muted-foreground mt-1">
              Based on last 24 months
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>
            Enrolment Forecast (Historical vs Projected)
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Historical data (Jan–Jun) and projected values (Jul–Dec)
          </p>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" type="category" />
              <YAxis
                tickFormatter={(v) => `${(v / 1_000_000).toFixed(1)}M`}
                domain={["auto", "auto"]}
              />
              <Tooltip formatter={(v: number) => v.toLocaleString()} />
              <Legend />

              <Line
                data={historicalData}
                dataKey="value"
                name="Historical Enrolments"
                stroke="#0f172a"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />

              <Line
                data={forecastData}
                dataKey="value"
                name="Projected Enrolments"
                stroke="#64748b"
                strokeDasharray="5 5"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>

          <p className="text-xs text-muted-foreground mt-3 italic">
            Forecast values are indicative projections; confidence bounds are available in the analytical model.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Update Demand Forecastiskorecast</CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Predicted Aadhaar update requests for upcoming months
          </p>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis
                tickFormatter={(v) => `${(v / 1_000_000).toFixed(1)}M`}
                domain={["auto", "auto"]}
              />
              <Tooltip formatter={(v: number) => v.toLocaleString()} />
              <Legend />

              <Line
                data={updateHistorical}
                dataKey="value"
                name="Historical Updates"
                stroke="#2563eb"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />

              <Line
                data={updateForecast}
                dataKey="value"
                name="Projected Updates"
                stroke="#64748b"
                strokeDasharray="5 5"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <ComplianceFooter />
    </div>
  );
}
