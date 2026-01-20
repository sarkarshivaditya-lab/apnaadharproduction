import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.tsx";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table.tsx";
import { useFilters } from "../_components/filter-context.tsx";
import { useMemo, useState, useEffect } from "react";
import { InsightPanel } from "@/components/ui/insight-panel.tsx";
import { ComplianceFooter } from "@/components/ui/compliance-footer.tsx";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Cell, Tooltip, Legend } from "recharts";
import { loadEnrolmentData, aggregateByState, aggregateByDistrict, filterByState, type EnrolmentRecord, type StateAggregate, type DistrictAggregate } from "@/lib/data-loader.ts";
import { Skeleton } from "@/components/ui/skeleton.tsx";

interface GapAnalysis {
  name: string;
  totalEnrolments: number;
  gapScore: number;
  severity: "Low" | "Medium" | "High";
}

function calculateGapScore(enrolments: number, avgEnrolments: number): number {
  if (avgEnrolments === 0) return 0;
  const deviation = ((avgEnrolments - enrolments) / avgEnrolments) * 100;
  return Math.max(0, Math.min(100, deviation));
}

function classifyGapSeverity(gapScore: number): "Low" | "Medium" | "High" {
  if (gapScore < 50) return "Low";
  if (gapScore < 70) return "Medium";
  return "High";
}

function getColorForSeverity(severity: "Low" | "Medium" | "High"): string {
  switch (severity) {
    case "Low":
      return "hsl(var(--chart-1))";
    case "Medium":
      return "hsl(var(--chart-3))";
    case "High":
      return "hsl(var(--destructive))";
  }
}

export default function EnrolmentGap() {
  const { state, geographyScope, timeGranularity } = useFilters();
  const [rawData, setRawData] = useState<EnrolmentRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load UIDAI dataset on mount
  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    
    loadEnrolmentData()
      .then(data => {
        if (mounted) {
          setRawData(data);
          setIsLoading(false);
        }
      })
      .catch(error => {
        console.error("Failed to load enrolment data:", error);
        if (mounted) {
          setRawData([]);
          setIsLoading(false);
        }
      });
    
    return () => { mounted = false; };
  }, []);

  // Calculate national average enrolment
  const nationalAvgEnrolment = useMemo(() => {
    if (rawData.length === 0) return 0;
    const stateAgg = aggregateByState(rawData);
    const totalEnrolments = stateAgg.reduce((sum, s) => sum + s.totalEnrolments, 0);
    return totalEnrolments / stateAgg.length;
  }, [rawData]);

  // Process data based on filters (including time granularity)
  const processedData = useMemo(() => {
    if (rawData.length === 0) return [];

    const filteredData = filterByState(rawData, state);
    // Note: Time granularity filtering is placeholder for Stage 1
    // Full implementation requires time-series aggregation in backend stage

    if (geographyScope === "state") {
      // State-level analysis
      const stateAgg = aggregateByState(filteredData);
      
      return stateAgg.map(s => {
        const gapScore = calculateGapScore(s.totalEnrolments, nationalAvgEnrolment);
        return {
          name: s.state,
          totalEnrolments: s.totalEnrolments,
          gapScore,
          severity: classifyGapSeverity(gapScore),
        };
      }).sort((a, b) => b.gapScore - a.gapScore);
    } else {
      // District-level analysis
      const districtAgg = aggregateByDistrict(filteredData);
      
      // Calculate state-specific avg for district comparison
      const stateAvg = districtAgg.reduce((sum, d) => sum + d.totalEnrolments, 0) / districtAgg.length;
      
      return districtAgg.map(d => {
        const gapScore = calculateGapScore(d.totalEnrolments, stateAvg);
        return {
          name: d.district,
          totalEnrolments: d.totalEnrolments,
          gapScore,
          severity: classifyGapSeverity(gapScore),
        };
      }).sort((a, b) => b.gapScore - a.gapScore);
    }
  }, [rawData, state, geographyScope, nationalAvgEnrolment, timeGranularity]);

  // Summary metrics
  const summaryMetrics = useMemo(() => {
    if (processedData.length === 0) {
      return {
        totalRegions: 0,
        highGapCount: 0,
        avgGapScore: 0,
        totalEnrolments: 0,
      };
    }

    const highGapCount = processedData.filter(d => d.severity === "High").length;
    const totalGapScore = processedData.reduce((sum, d) => sum + d.gapScore, 0);
    const totalEnrolments = processedData.reduce((sum, d) => sum + d.totalEnrolments, 0);

    return {
      totalRegions: processedData.length,
      highGapCount,
      avgGapScore: totalGapScore / processedData.length,
      totalEnrolments,
    };
  }, [processedData]);

  if (isLoading) {
    return (
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-foreground tracking-tight">
            Enrolment Gap Analysis
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Loading real UIDAI data...
          </p>
        </div>
        <div className="space-y-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (rawData.length === 0) {
    return (
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-foreground tracking-tight">
            Enrolment Gap Analysis
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Unable to load UIDAI dataset
          </p>
        </div>
        <Card className="border-border">
          <CardContent className="pt-6">
            <p className="text-muted-foreground text-center">
              Failed to load enrolment data. Please check your connection and try again.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const chartData = processedData.slice(0, 15);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground tracking-tight">
          Enrolment Gap Analysis
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Real-time analysis of {summaryMetrics.totalEnrolments.toLocaleString()} enrolments across {summaryMetrics.totalRegions} regions from UIDAI dataset
        </p>
      </div>

      <InsightPanel>
        Identifies regions with below-average enrolment rates to support targeted intervention planning.
      </InsightPanel>

      <div className="mb-6 p-3 bg-muted/30 border border-border rounded-lg">
        <p className="text-xs text-muted-foreground leading-relaxed">
          <strong>Data Source:</strong> Prototype uses a representative sample of UIDAI enrolment data due to UI platform limits. Full datasets validated offline and supported in backend stage.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total {geographyScope === "state" ? "States" : "Districts"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-foreground">{summaryMetrics.totalRegions}</div>
            <p className="text-xs text-muted-foreground mt-1">Analyzed from UIDAI data</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              High Gap Regions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-destructive">{summaryMetrics.highGapCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Gap score &gt; 70</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Average Gap Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-foreground">{summaryMetrics.avgGapScore.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground mt-1">Across all regions</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Enrolments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-foreground">
              {(summaryMetrics.totalEnrolments / 1000).toFixed(1)}K
            </div>
            <p className="text-xs text-muted-foreground mt-1">From uploaded dataset</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border mb-6">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            {geographyScope === "state" ? "State" : "District"}-wise Enrolment Gap Comparison
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Top 15 regions by gap score (descending). Gap score measures deviation from average enrolment.
          </p>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={450}>
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 5, right: 30, left: 120, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis
                type="number"
                stroke="hsl(var(--muted-foreground))"
                tick={{ fontSize: 11 }}
                label={{ value: 'Gap Score', position: 'insideBottom', offset: -5, fontSize: 12 }}
              />
              <YAxis
                type="category"
                dataKey="name"
                stroke="hsl(var(--muted-foreground))"
                tick={{ fontSize: 11 }}
                width={110}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "0.25rem",
                }}
                formatter={(value: number, name: string) => {
                  if (name === "gapScore") return [value.toFixed(1), "Gap Score"];
                  return [value, name];
                }}
              />
              <Legend />
              <Bar dataKey="gapScore" name="Gap Score" radius={[0, 4, 4, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getColorForSeverity(entry.severity)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          <div className="flex items-center justify-center gap-6 mt-4 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded" style={{ backgroundColor: "hsl(var(--chart-1))" }} />
              <span className="text-muted-foreground">Low (&lt;50)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded" style={{ backgroundColor: "hsl(var(--chart-3))" }} />
              <span className="text-muted-foreground">Medium (50-70)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded" style={{ backgroundColor: "hsl(var(--destructive))" }} />
              <span className="text-muted-foreground">High (&gt;70)</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border mb-6">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            {geographyScope === "state" ? "State" : "District"} Rankings by Gap Score
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Top 20 regions requiring priority attention (sorted by gap severity)
          </p>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">Rank</TableHead>
                <TableHead>{geographyScope === "state" ? "State" : "District"}</TableHead>
                <TableHead className="text-right">Total Enrolments</TableHead>
                <TableHead className="text-right">Gap Score</TableHead>
                <TableHead>Severity</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {processedData.slice(0, 20).map((row, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{index + 1}</TableCell>
                  <TableCell>{row.name}</TableCell>
                  <TableCell className="text-right">{row.totalEnrolments.toLocaleString()}</TableCell>
                  <TableCell className="text-right font-mono">{row.gapScore.toFixed(1)}</TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                        row.severity === "High"
                          ? "bg-destructive/10 text-destructive"
                          : row.severity === "Medium"
                          ? "bg-yellow-500/10 text-yellow-600 dark:text-yellow-500"
                          : "bg-green-500/10 text-green-600 dark:text-green-500"
                      }`}
                    >
                      {row.severity}
                    </span>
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
