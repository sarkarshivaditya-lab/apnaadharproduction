import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.tsx";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table.tsx";
import { Button } from "@/components/ui/button.tsx";
import { useFilters } from "../_components/filter-context.tsx";
import { useMemo, useState, useEffect } from "react";
import { InsightPanel } from "@/components/ui/insight-panel.tsx";
import { ComplianceFooter } from "@/components/ui/compliance-footer.tsx";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Cell, Tooltip, Legend } from "recharts";
import { loadStateData, filterByState, type StateAggregate, type DataIntegrityReport } from "@/lib/data-loader.ts";
import { exportToCSV, exportToPDF, type StateGapData, type ReportMetadata } from "@/lib/export-utils.ts";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { CheckCircle2, AlertTriangle, Download, FileText, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";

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
  const { state } = useFilters();
  const [stateData, setStateData] = useState<StateAggregate[]>([]);
  const [integrityReport, setIntegrityReport] = useState<DataIntegrityReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load UIDAI state summary on mount with integrity checks
  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    
    try {
      const { states, integrityReport } = loadStateData();
      if (mounted) {
        setStateData(states);
        setIntegrityReport(integrityReport);
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Failed to load state data:", error);
      if (mounted) {
        setStateData([]);
        setIntegrityReport(null);
        setIsLoading(false);
      }
    }
    
    return () => { mounted = false; };
  }, []);

  // Calculate national average enrolment
  const nationalAvgEnrolment = useMemo(() => {
    if (stateData.length === 0) return 0;
    const totalEnrolments = stateData.reduce((sum, s) => sum + s.totalEnrolments, 0);
    return totalEnrolments / stateData.length;
  }, [stateData]);

  // Process data based on state filter
  const processedData = useMemo(() => {
    if (stateData.length === 0) return [];

    const filteredData = filterByState(stateData, state);
    
    return filteredData.map(s => {
      const gapScore = calculateGapScore(s.totalEnrolments, nationalAvgEnrolment);
      return {
        name: s.state,
        totalEnrolments: s.totalEnrolments,
        gapScore,
        severity: classifyGapSeverity(gapScore),
      };
    }).sort((a, b) => b.gapScore - a.gapScore);
  }, [stateData, state, nationalAvgEnrolment]);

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

  // Export data preparation
  const exportData = useMemo((): StateGapData[] => {
    return processedData.map((item, index) => ({
      rank: index + 1,
      state: item.name,
      totalEnrolments: item.totalEnrolments,
      gapScore: item.gapScore,
      severity: item.severity,
    }));
  }, [processedData]);

  const handleExportCSV = () => {
    if (exportData.length === 0) {
      toast.error("No data available for export");
      return;
    }
    const timestamp = new Date().toISOString().split("T")[0];
    exportToCSV(exportData, `enrolment-gap-analysis-${timestamp}`);
    toast.success("CSV file downloaded");
  };

  const handleExportPDF = () => {
    if (exportData.length === 0) {
      toast.error("No data available for export");
      return;
    }
    const metadata: ReportMetadata = {
      title: "Enrolment Gap Analysis Report",
      generatedAt: new Date().toLocaleString("en-IN", { dateStyle: "full", timeStyle: "short" }),
      totalStates: summaryMetrics.totalRegions,
      totalEnrolments: summaryMetrics.totalEnrolments,
      highGapCount: summaryMetrics.highGapCount,
      avgGapScore: summaryMetrics.avgGapScore,
    };
    const timestamp = new Date().toISOString().split("T")[0];
    exportToPDF(exportData, metadata, `enrolment-gap-analysis-${timestamp}`);
    toast.success("PDF report downloaded");
  };

  if (isLoading) {
    return (
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-foreground tracking-tight">
            Enrolment Gap Analysis
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Loading verified UIDAI state summary...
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

  if (stateData.length === 0) {
    return (
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-foreground tracking-tight">
            Enrolment Gap Analysis
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Unable to load UIDAI state summary
          </p>
        </div>
        <Card className="border-border">
          <CardContent className="pt-6">
            <p className="text-muted-foreground text-center">
              Failed to load state summary data. Please refresh the page and try again.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const chartData = processedData.slice(0, 15);

  return (
    <div>
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground tracking-tight">
            Enrolment Gap Analysis
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Verified state-level analysis of {summaryMetrics.totalEnrolments.toLocaleString()} enrolments across {summaryMetrics.totalRegions} states from UIDAI summary
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExportCSV} className="gap-2">
            <FileSpreadsheet className="h-4 w-4" />
            CSV
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportPDF} className="gap-2">
            <FileText className="h-4 w-4" />
            PDF
          </Button>
        </div>
      </div>

      <InsightPanel>
        Identifies regions with below-average enrolment rates to support targeted intervention planning.
      </InsightPanel>

      <div className="mb-6 p-3 bg-muted/30 border border-border rounded-lg">
        <p className="text-xs text-muted-foreground leading-relaxed">
          <strong>Data Source:</strong> Verified UIDAI state-level summary (representative sample for Stage-1 demonstration). 
          This dataset represents aggregated enrolments at state level only. District-level and pincode-level granularity 
          requires full backend integration (planned for production stage).
        </p>
      </div>

      {/* Data Integrity Summary Card */}
      {integrityReport && (
        <Card className={`mb-6 border-2 ${integrityReport.passed ? "border-green-500/30 bg-green-500/5" : "border-destructive/30 bg-destructive/5"}`}>
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              {integrityReport.passed ? (
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              ) : (
                <AlertTriangle className="h-5 w-5 text-destructive" />
              )}
              Data Integrity Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
              <div>
                <div className="text-xs text-muted-foreground">Raw Entries</div>
                <div className="text-lg font-semibold">{integrityReport.rawStateCount}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Valid States</div>
                <div className="text-lg font-semibold">{integrityReport.normalizedStateCount}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Total Enrolments</div>
                <div className="text-lg font-semibold">{(integrityReport.totalEnrolments / 1000).toFixed(1)}K</div>
              </div>
            </div>
            
            <div className="space-y-2 pt-3 border-t border-border">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                <div className="text-xs text-muted-foreground">
                  <strong>State Normalization:</strong> {integrityReport.normalizedStates} entries canonicalized to standard names
                </div>
              </div>
              {integrityReport.invalidEntriesRemoved > 0 && (
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <div className="text-xs text-muted-foreground">
                    <strong>Data Cleaning:</strong> {integrityReport.invalidEntriesRemoved} invalid entries removed
                  </div>
                </div>
              )}
              {integrityReport.duplicatesConsolidated > 0 && (
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <div className="text-xs text-muted-foreground">
                    <strong>Consolidation:</strong> {integrityReport.duplicatesConsolidated} duplicate state entries merged by summing enrolments
                  </div>
                </div>
              )}
              {integrityReport.warnings.map((warning, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                  <div className="text-xs text-muted-foreground">{warning}</div>
                </div>
              ))}
              {integrityReport.errors.length > 0 && (
                <div className="mt-2 p-2 bg-destructive/10 rounded border border-destructive/20">
                  <div className="text-xs font-semibold text-destructive mb-1">Critical Errors:</div>
                  {integrityReport.errors.map((error, idx) => (
                    <div key={idx} className="text-xs text-destructive">• {error}</div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Only display analytics if integrity checks pass */}
      {integrityReport && integrityReport.passed ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total States
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-foreground">{summaryMetrics.totalRegions}</div>
            <p className="text-xs text-muted-foreground mt-1">Verified from UIDAI summary</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              High Gap States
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
            <p className="text-xs text-muted-foreground mt-1">Across all states</p>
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
            <p className="text-xs text-muted-foreground mt-1">From state-level summary</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border mb-6">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            State-wise Enrolment Gap Comparison
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Top 15 states by gap score (descending). Gap score measures deviation from national average enrolment.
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
            State Rankings by Gap Score
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Top 20 states requiring priority attention (sorted by gap severity)
          </p>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">Rank</TableHead>
                <TableHead>State</TableHead>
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
        </>
      ) : (
        <Card className="border-border border-destructive/30 bg-destructive/5">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <AlertTriangle className="h-12 w-12 text-destructive mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Data Integrity Check Failed
              </h3>
              <p className="text-sm text-muted-foreground max-w-md">
                Analytics cannot be displayed until all data integrity checks pass. Please review the errors in the Data Integrity Summary above.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <ComplianceFooter />
    </div>
  );
}
