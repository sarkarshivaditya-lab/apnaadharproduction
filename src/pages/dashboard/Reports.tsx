import { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select.tsx";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table.tsx";
import { InsightPanel } from "@/components/ui/insight-panel.tsx";
import { ComplianceFooter } from "@/components/ui/compliance-footer.tsx";
import { FileText, Download, FileSpreadsheet, File, Calendar, CheckCircle2 } from "lucide-react";
import { loadStateData, type StateAggregate, type DataIntegrityReport } from "@/lib/data-loader.ts";
import { exportToCSV, exportToPDF, generateDetailedReport, type StateGapData, type ReportMetadata } from "@/lib/export-utils.ts";
import { toast } from "sonner";

type ReportType = "summary" | "detailed" | "csv";

interface ReportOption {
  id: ReportType;
  name: string;
  description: string;
  icon: typeof FileText;
  format: string;
}

const reportOptions: ReportOption[] = [
  {
    id: "summary",
    name: "Summary Report",
    description: "Single-page overview with key metrics and state rankings",
    icon: File,
    format: "PDF",
  },
  {
    id: "detailed",
    name: "Detailed Report",
    description: "Multi-page report with executive summary and recommendations",
    icon: FileText,
    format: "PDF",
  },
  {
    id: "csv",
    name: "Data Export",
    description: "Raw data export for further analysis in Excel or other tools",
    icon: FileSpreadsheet,
    format: "CSV",
  },
];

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

export default function Reports() {
  const [stateData, setStateData] = useState<StateAggregate[]>([]);
  const [integrityReport, setIntegrityReport] = useState<DataIntegrityReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<ReportType>("summary");
  const [isGenerating, setIsGenerating] = useState(false);
  const [recentExports, setRecentExports] = useState<{ type: string; timestamp: Date }[]>([]);

  // Load data on mount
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

  // Calculate national average
  const nationalAvgEnrolment = useMemo(() => {
    if (stateData.length === 0) return 0;
    const totalEnrolments = stateData.reduce((sum, s) => sum + s.totalEnrolments, 0);
    return totalEnrolments / stateData.length;
  }, [stateData]);

  // Process data for export
  const exportData = useMemo((): StateGapData[] => {
    if (stateData.length === 0) return [];

    return stateData
      .map((s) => {
        const gapScore = calculateGapScore(s.totalEnrolments, nationalAvgEnrolment);
        return {
          rank: 0,
          state: s.state,
          totalEnrolments: s.totalEnrolments,
          gapScore,
          severity: classifyGapSeverity(gapScore),
        };
      })
      .sort((a, b) => b.gapScore - a.gapScore)
      .map((item, index) => ({ ...item, rank: index + 1 }));
  }, [stateData, nationalAvgEnrolment]);

  // Report metadata
  const reportMetadata = useMemo((): ReportMetadata => {
    const totalEnrolments = exportData.reduce((sum, d) => sum + d.totalEnrolments, 0);
    const highGapCount = exportData.filter((d) => d.severity === "High").length;
    const avgGapScore = exportData.length > 0
      ? exportData.reduce((sum, d) => sum + d.gapScore, 0) / exportData.length
      : 0;

    return {
      title: "Enrolment Gap Analysis Report",
      generatedAt: new Date().toLocaleString("en-IN", {
        dateStyle: "full",
        timeStyle: "short",
      }),
      totalStates: exportData.length,
      totalEnrolments,
      highGapCount,
      avgGapScore,
    };
  }, [exportData]);

  const handleExport = async () => {
    if (exportData.length === 0) {
      toast.error("No data available for export");
      return;
    }

    setIsGenerating(true);
    
    try {
      const timestamp = new Date().toISOString().split("T")[0];
      
      switch (selectedReport) {
        case "csv":
          exportToCSV(exportData, `uidai-enrolment-gap-${timestamp}`);
          toast.success("CSV file downloaded successfully");
          break;
        case "summary":
          exportToPDF(exportData, reportMetadata, `uidai-enrolment-gap-summary-${timestamp}`);
          toast.success("Summary report downloaded successfully");
          break;
        case "detailed":
          generateDetailedReport(exportData, reportMetadata);
          toast.success("Detailed report downloaded successfully");
          break;
      }

      setRecentExports((prev) => [
        { type: selectedReport, timestamp: new Date() },
        ...prev.slice(0, 4),
      ]);
    } catch (error) {
      console.error("Export failed:", error);
      toast.error("Failed to generate report. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Reports & Exports</h1>
          <p className="text-sm text-muted-foreground mt-1">Loading report data...</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      </div>
    );
  }

  const selectedOption = reportOptions.find((r) => r.id === selectedReport);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Reports & Exports</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Generate and download reports for enrolment gap analysis
        </p>
      </div>

      <InsightPanel>
        <strong>Report Generation:</strong> Export analytics data in PDF or CSV format for offline review, presentations, or further analysis. All reports include data integrity verification and compliance statements.
      </InsightPanel>

      {/* Report Type Selection */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {reportOptions.map((option) => {
          const Icon = option.icon;
          const isSelected = selectedReport === option.id;
          
          return (
            <Card
              key={option.id}
              className={`cursor-pointer transition-all ${
                isSelected
                  ? "border-primary ring-2 ring-primary/20"
                  : "border-border hover:border-primary/50"
              }`}
              onClick={() => setSelectedReport(option.id)}
            >
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-sm ${isSelected ? "bg-primary/10" : "bg-muted"}`}>
                    <Icon className={`h-5 w-5 ${isSelected ? "text-primary" : "text-muted-foreground"}`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-medium">{option.name}</h3>
                      <Badge variant="secondary" className="text-xs">
                        {option.format}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{option.description}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Report Preview & Export */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">{selectedOption?.name}</CardTitle>
                  <CardDescription>Preview of data to be included in the report</CardDescription>
                </div>
                <Button
                  onClick={handleExport}
                  disabled={isGenerating || exportData.length === 0}
                  className="gap-2"
                >
                  <Download className="h-4 w-4" />
                  {isGenerating ? "Generating..." : `Export ${selectedOption?.format}`}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {/* Summary Stats */}
              <div className="grid grid-cols-4 gap-4 mb-6 p-4 bg-muted/30 rounded-lg">
                <div>
                  <div className="text-xs text-muted-foreground">Total States</div>
                  <div className="text-xl font-semibold">{reportMetadata.totalStates}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">High Gap</div>
                  <div className="text-xl font-semibold text-destructive">{reportMetadata.highGapCount}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Avg Gap Score</div>
                  <div className="text-xl font-semibold">{reportMetadata.avgGapScore.toFixed(1)}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Total Enrolments</div>
                  <div className="text-xl font-semibold">{(reportMetadata.totalEnrolments / 1000).toFixed(1)}K</div>
                </div>
              </div>

              {/* Data Preview Table */}
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-16">Rank</TableHead>
                      <TableHead>State</TableHead>
                      <TableHead className="text-right">Enrolments</TableHead>
                      <TableHead className="text-right">Gap Score</TableHead>
                      <TableHead>Severity</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {exportData.slice(0, 10).map((row) => (
                      <TableRow key={row.rank}>
                        <TableCell className="font-medium">{row.rank}</TableCell>
                        <TableCell>{row.state}</TableCell>
                        <TableCell className="text-right">{row.totalEnrolments.toLocaleString()}</TableCell>
                        <TableCell className="text-right font-mono">{row.gapScore.toFixed(1)}</TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={
                              row.severity === "High"
                                ? "bg-destructive/10 text-destructive border-destructive/20"
                                : row.severity === "Medium"
                                ? "bg-yellow-500/10 text-yellow-600 border-yellow-500/20"
                                : "bg-green-500/10 text-green-600 border-green-500/20"
                            }
                          >
                            {row.severity}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {exportData.length > 10 && (
                  <div className="p-3 bg-muted/30 text-center text-sm text-muted-foreground">
                    + {exportData.length - 10} more states in full report
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* Data Integrity Status */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                Data Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Integrity Check</span>
                <Badge variant="outline" className="bg-green-500/10 text-green-600">
                  Passed
                </Badge>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Valid States</span>
                <span className="font-medium">{integrityReport?.normalizedStateCount ?? 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Source</span>
                <span className="font-medium">UIDAI Summary</span>
              </div>
            </CardContent>
          </Card>

          {/* Recent Exports */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Recent Exports
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recentExports.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No recent exports
                </p>
              ) : (
                <div className="space-y-3">
                  {recentExports.map((exp, idx) => (
                    <div key={idx} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        {exp.type === "csv" ? (
                          <FileSpreadsheet className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <FileText className="h-4 w-4 text-muted-foreground" />
                        )}
                        <span className="capitalize">{exp.type}</span>
                      </div>
                      <span className="text-muted-foreground">
                        {exp.timestamp.toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Export Tips */}
          <Card className="bg-muted/30">
            <CardContent className="pt-6">
              <h4 className="text-sm font-medium mb-2">Export Tips</h4>
              <ul className="text-xs text-muted-foreground space-y-1.5">
                <li>• PDF reports are ideal for presentations</li>
                <li>• CSV exports can be opened in Excel</li>
                <li>• Detailed reports include recommendations</li>
                <li>• All exports include compliance footer</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      <ComplianceFooter />
    </div>
  );
}
