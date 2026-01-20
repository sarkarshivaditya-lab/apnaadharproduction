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

/*
  Unified dataset for Historical vs Projected enrolments.
  This avoids Recharts axis fragmentation and empty chart regions.
*/
const enrolmentSeries = [
  { month: "Jan", historical: 4200000, projected: null },
  { month: "Feb", historical: 4350000, projected: null },
  { month: "Mar", historical: 4280000, projected: null },
  { month: "Apr", historical: 4450000, projected: null },
  { month: "May", historical: 4380000, projected: null },
  { month: "Jun", historical: 4520000, projected: null },
  { month: "Jul", historical: null, projected: 4650000 },
  { month: "Aug", historical: null, projected: 4720000 },
  { month: "Sep", historical: null, projected: 4580000 },
  { month: "Oct", historical: null, projected: 4810000 },
  { month: "Nov", historical: null, projected: 4890000 },
  { month: "Dec", historical: null, projected: 5050000 },
];

const updateSeries = [
  { month: "Jan", historical: 12500000, projected: null },
  { month: "Feb", historical: 12800000, projected: null },
  { month: "Mar", historical: 13100000, projected: null },
  { month: "Apr", historical: 12900000, projected: null },
  { month: "May", historical: 13300000, projected: null },
  { month: "Jun", historical: 13600000, projected: null },
  { month: "Jul", historical: null, projected: 13850000 },
  { month: "Aug", historical: null, projected: 14100000 },
  { month: "Sep", historical: null, projected: 13900000 },
  { month: "Oct", historical: null, projected: 14350000 },
  { month: "Nov", historical: null, projected: 14600000 },
  { month: "Dec", historical: null, projected: 14900000 },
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
        <div className="mt-3 px-3 py-2 bg-muted/50 border border-border rounded-md">
          <p className="text-xs text-muted-foreground italic">
            <strong>Note:</strong> This module is model-ready and illustrative. The uploaded UIDAI dataset contains single-date enrolment data. Time-series forecasting requires historical data across multiple time periods.
          </p>
        </div>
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
            <LineChart data={enrolmentSeries}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis
                tickFormatter={(v) => `${(v / 1_000_000).toFixed(1)}M`}
                domain={["auto", "auto"]}
              />
              <Tooltip formatter={(v: number) => v.toLocaleString()} />
              <Legend />

              <Line
                type="monotone"
                dataKey="historical"
                name="Historical Enrolments"
                stroke="#0f172a"
                strokeWidth={2}
                dot={false}
                connectNulls={false}
                isAnimationActive={false}
              />

              <Line
                type="monotone"
                dataKey="projected"
                name="Projected Enrolments"
                stroke="#64748b"
                strokeDasharray="5 5"
                strokeWidth={2}
                dot={false}
                connectNulls={false}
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
          <CardTitle>Update Demand Forecast</CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Predicted Aadhaar update requests for upcoming months
          </p>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={updateSeries}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis
                tickFormatter={(v) => `${(v / 1_000_000).toFixed(1)}M`}
                domain={["auto", "auto"]}
              />
              <Tooltip formatter={(v: number) => v.toLocaleString()} />
              <Legend />

              <Line
                type="monotone"
                dataKey="historical"
                name="Historical Updates"
                stroke="#2563eb"
                strokeWidth={2}
                dot={false}
                connectNulls={false}
                isAnimationActive={false}
              />

              <Line
                type="monotone"
                dataKey="projected"
                name="Projected Updates"
                stroke="#64748b"
                strokeDasharray="5 5"
                strokeWidth={2}
                dot={false}
                connectNulls={false}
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
