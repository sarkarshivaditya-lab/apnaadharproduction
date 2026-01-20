import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.tsx";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table.tsx";
import { AlertTriangle, AlertCircle, CheckCircle } from "lucide-react";
import { InsightPanel } from "@/components/ui/insight-panel.tsx";
import { ComplianceFooter } from "@/components/ui/compliance-footer.tsx";

const riskRegions = [
  {
    rank: 1,
    state: "Bihar",
    district: "Katihar",
    riskScore: 92.4,
    classification: "High",
    gapScore: 87,
    anomalyCount: 12,
    centreEfficiency: 45,
    predictedDemand: 245000,
  },
  {
    rank: 2,
    state: "Uttar Pradesh",
    district: "Balrampur",
    riskScore: 89.7,
    classification: "High",
    gapScore: 82,
    anomalyCount: 9,
    centreEfficiency: 52,
    predictedDemand: 198000,
  },
  {
    rank: 3,
    state: "Madhya Pradesh",
    district: "Alirajpur",
    riskScore: 86.3,
    classification: "High",
    gapScore: 80,
    anomalyCount: 7,
    centreEfficiency: 58,
    predictedDemand: 142000,
  },
  {
    rank: 4,
    state: "Jharkhand",
    district: "Pakur",
    riskScore: 81.5,
    classification: "High",
    gapScore: 75,
    anomalyCount: 8,
    centreEfficiency: 48,
    predictedDemand: 165000,
  },
  {
    rank: 5,
    state: "Rajasthan",
    district: "Jaisalmer",
    riskScore: 78.2,
    classification: "High",
    gapScore: 76,
    anomalyCount: 5,
    centreEfficiency: 62,
    predictedDemand: 112000,
  },
  {
    rank: 6,
    state: "Chhattisgarh",
    district: "Bijapur",
    riskScore: 74.8,
    classification: "Medium",
    gapScore: 71,
    anomalyCount: 6,
    centreEfficiency: 55,
    predictedDemand: 89000,
  },
  {
    rank: 7,
    state: "Assam",
    district: "Dhubri",
    riskScore: 71.3,
    classification: "Medium",
    gapScore: 70,
    anomalyCount: 4,
    centreEfficiency: 68,
    predictedDemand: 178000,
  },
  {
    rank: 8,
    state: "West Bengal",
    district: "Uttar Dinajpur",
    riskScore: 68.9,
    classification: "Medium",
    gapScore: 67,
    anomalyCount: 3,
    centreEfficiency: 72,
    predictedDemand: 215000,
  },
  {
    rank: 9,
    state: "Odisha",
    district: "Malkangiri",
    riskScore: 65.2,
    classification: "Medium",
    gapScore: 64,
    anomalyCount: 5,
    centreEfficiency: 65,
    predictedDemand: 95000,
  },
  {
    rank: 10,
    state: "Maharashtra",
    district: "Gadchiroli",
    riskScore: 62.7,
    classification: "Medium",
    gapScore: 61,
    anomalyCount: 2,
    centreEfficiency: 78,
    predictedDemand: 78000,
  },
];

const riskDistribution = {
  high: { count: 47, percentage: 19 },
  medium: { count: 89, percentage: 36 },
  low: { count: 111, percentage: 45 },
};

export default function RiskScoring() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground tracking-tight">
          Risk Scoring Engine
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Composite risk assessment combining gap analysis, anomalies, and efficiency metrics
        </p>
        <div className="mt-3 px-3 py-2 bg-muted/50 border border-border rounded-md">
          <p className="text-xs text-muted-foreground italic">
            <strong>Note:</strong> This module is model-ready and illustrative. Composite risk scoring requires multiple data dimensions (anomalies, centre efficiency, demand forecasts) not available in the current dataset.
          </p>
        </div>
      </div>

      <InsightPanel>
        Composite risk prioritizes regions where multiple stress signals converge, enabling focused intervention.
      </InsightPanel>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <Card className="border-border border-l-4 border-l-destructive">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                High Risk Regions
              </CardTitle>
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-foreground">{riskDistribution.high.count}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {riskDistribution.high.percentage}% of flagged regions
            </p>
          </CardContent>
        </Card>

        <Card className="border-border border-l-4 border-l-chart-5">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Medium Risk Regions
              </CardTitle>
              <AlertCircle className="h-5 w-5 text-chart-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-foreground">{riskDistribution.medium.count}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {riskDistribution.medium.percentage}% of flagged regions
            </p>
          </CardContent>
        </Card>

        <Card className="border-border border-l-4 border-l-chart-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Low Risk Regions
              </CardTitle>
              <CheckCircle className="h-5 w-5 text-chart-2" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-foreground">{riskDistribution.low.count}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {riskDistribution.low.percentage}% of flagged regions
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border mb-6">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Risk Score Calculation Methodology</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 border border-border rounded-sm">
              <div className="text-sm font-semibold text-foreground mb-2">Enrolment Gap</div>
              <div className="text-xs text-muted-foreground mb-2">Weight: 40%</div>
              <p className="text-xs text-muted-foreground">
                Districts with low enrollment relative to population
              </p>
            </div>
            <div className="p-4 border border-border rounded-sm">
              <div className="text-sm font-semibold text-foreground mb-2">Anomaly Frequency</div>
              <div className="text-xs text-muted-foreground mb-2">Weight: 25%</div>
              <p className="text-xs text-muted-foreground">
                Number of detected update anomalies in past 30 days
              </p>
            </div>
            <div className="p-4 border border-border rounded-sm">
              <div className="text-sm font-semibold text-foreground mb-2">Centre Efficiency</div>
              <div className="text-xs text-muted-foreground mb-2">Weight: 20%</div>
              <p className="text-xs text-muted-foreground">
                Performance index of enrollment centres
              </p>
            </div>
            <div className="p-4 border border-border rounded-sm">
              <div className="text-sm font-semibold text-foreground mb-2">Predicted Demand</div>
              <div className="text-xs text-muted-foreground mb-2">Weight: 15%</div>
              <p className="text-xs text-muted-foreground">
                Forecasted enrollment demand for next quarter
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Priority Ranking - Top Risk Regions</CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Regions requiring immediate intervention sorted by composite risk score
          </p>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-xs w-16">Rank</TableHead>
                <TableHead className="text-xs">Region</TableHead>
                <TableHead className="text-xs text-right">Risk Score</TableHead>
                <TableHead className="text-xs">Classification</TableHead>
                <TableHead className="text-xs text-right">Gap Score</TableHead>
                <TableHead className="text-xs text-right">Anomalies</TableHead>
                <TableHead className="text-xs text-right">Efficiency</TableHead>
                <TableHead className="text-xs text-right">Predicted Demand</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {riskRegions.map((region) => (
                <TableRow key={region.rank}>
                  <TableCell className="text-sm font-semibold text-foreground">
                    #{region.rank}
                  </TableCell>
                  <TableCell className="text-sm">
                    <div className="font-medium text-foreground">{region.district}</div>
                    <div className="text-xs text-muted-foreground">{region.state}</div>
                  </TableCell>
                  <TableCell className="text-sm text-right">
                    <span className="font-semibold text-foreground">{region.riskScore}</span>
                  </TableCell>
                  <TableCell>
                    <span className={`text-xs font-semibold px-2 py-1 rounded-sm ${
                      region.classification === "High" ? "bg-destructive/10 text-destructive" :
                      region.classification === "Medium" ? "bg-chart-5/10 text-chart-5" :
                      "bg-chart-2/10 text-chart-2"
                    }`}>
                      {region.classification}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm text-right text-muted-foreground">
                    {region.gapScore}
                  </TableCell>
                  <TableCell className="text-sm text-right text-muted-foreground">
                    {region.anomalyCount}
                  </TableCell>
                  <TableCell className="text-sm text-right text-muted-foreground">
                    {region.centreEfficiency}%
                  </TableCell>
                  <TableCell className="text-sm text-right text-muted-foreground">
                    {region.predictedDemand.toLocaleString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <ComplianceFooter />
    </div>
  );
}
