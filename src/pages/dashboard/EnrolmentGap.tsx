import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.tsx";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table.tsx";
import { useFilters } from "../_components/filter-context.tsx";
import { calculateGapScore, classifyGapSeverity } from "@/lib/analytics.ts";
import { useMemo } from "react";
import { InsightPanel } from "@/components/ui/insight-panel.tsx";
import { ComplianceFooter } from "@/components/ui/compliance-footer.tsx";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Cell } from "recharts";

// Mock data structure representing enrollment data
interface EnrolmentRecord {
  state: string;
  district: string;
  population: number;
  enrolled: number;
  stateCode: string;
}

const mockEnrolmentData: EnrolmentRecord[] = [
  { state: "Bihar", district: "Katihar", population: 3071029, enrolled: 2150000, stateCode: "BR" },
  { state: "Bihar", district: "Sitamarhi", population: 3419622, enrolled: 2580000, stateCode: "BR" },
  { state: "Uttar Pradesh", district: "Balrampur", population: 2149066, enrolled: 1610000, stateCode: "UP" },
  { state: "Uttar Pradesh", district: "Shravasti", population: 1117361, enrolled: 850000, stateCode: "UP" },
  { state: "Madhya Pradesh", district: "Alirajpur", population: 728677, enrolled: 560000, stateCode: "MP" },
  { state: "Madhya Pradesh", district: "Barwani", population: 1385659, enrolled: 1120000, stateCode: "MP" },
  { state: "Rajasthan", district: "Jaisalmer", population: 669919, enrolled: 530000, stateCode: "RJ" },
  { state: "Rajasthan", district: "Barmer", population: 2603751, enrolled: 2180000, stateCode: "RJ" },
  { state: "Jharkhand", district: "Pakur", population: 900422, enrolled: 720000, stateCode: "JH" },
  { state: "Jharkhand", district: "Godda", population: 1313551, enrolled: 1100000, stateCode: "JH" },
  { state: "Chhattisgarh", district: "Bijapur", population: 255180, enrolled: 210000, stateCode: "CG" },
  { state: "Chhattisgarh", district: "Dantewada", population: 533638, enrolled: 460000, stateCode: "CG" },
  { state: "Assam", district: "Dhubri", population: 1948632, enrolled: 1620000, stateCode: "AS" },
  { state: "Assam", district: "Barpeta", population: 1693622, enrolled: 1480000, stateCode: "AS" },
  { state: "West Bengal", district: "Uttar Dinajpur", population: 3007134, enrolled: 2550000, stateCode: "WB" },
  { state: "West Bengal", district: "Malda", population: 3988845, enrolled: 3520000, stateCode: "WB" },
  { state: "Maharashtra", district: "Gadchiroli", population: 1072942, enrolled: 920000, stateCode: "MH" },
  { state: "Maharashtra", district: "Washim", population: 1197160, enrolled: 1050000, stateCode: "MH" },
  { state: "Karnataka", district: "Yadgir", population: 1172985, enrolled: 1050000, stateCode: "KA" },
  { state: "Karnataka", district: "Raichur", population: 1928812, enrolled: 1750000, stateCode: "KA" },
  { state: "Gujarat", district: "Dang", population: 228291, enrolled: 205000, stateCode: "GJ" },
  { state: "Gujarat", district: "Tapi", population: 807022, enrolled: 740000, stateCode: "GJ" },
  { state: "Andhra Pradesh", district: "Vizianagaram", population: 2344474, enrolled: 2100000, stateCode: "AP" },
  { state: "Andhra Pradesh", district: "Srikakulam", population: 2703114, enrolled: 2450000, stateCode: "AP" },
  { state: "Odisha", district: "Malkangiri", population: 613192, enrolled: 530000, stateCode: "OD" },
  { state: "Odisha", district: "Nabarangpur", population: 1220946, enrolled: 1080000, stateCode: "OD" },
  { state: "Telangana", district: "Mahabubabad", population: 774549, enrolled: 710000, stateCode: "TG" },
  { state: "Telangana", district: "Jayashankar", population: 294594, enrolled: 272000, stateCode: "TG" },
  { state: "Kerala", district: "Wayanad", population: 817420, enrolled: 780000, stateCode: "KL" },
  { state: "Kerala", district: "Idukki", population: 1108974, enrolled: 1070000, stateCode: "KL" },
  { state: "Tamil Nadu", district: "Ariyalur", population: 754894, enrolled: 730000, stateCode: "TN" },
  { state: "Tamil Nadu", district: "Perambalur", population: 565223, enrolled: 548000, stateCode: "TN" },
  { state: "Punjab", district: "Bathinda", population: 1388525, enrolled: 1310000, stateCode: "PB" },
  { state: "Punjab", district: "Mansa", population: 769751, enrolled: 728000, stateCode: "PB" },
  { state: "Haryana", district: "Mewat", population: 1089263, enrolled: 1020000, stateCode: "HR" },
  { state: "Haryana", district: "Palwal", population: 1042708, enrolled: 990000, stateCode: "HR" },
];

export default function EnrolmentGap() {
  const { state, geographyScope, period, timeGranularity } = useFilters();
  
  // Calculate national enrollment rate (benchmark for state-level)
  const nationalEnrolmentRate = useMemo(() => {
    const totalPop = mockEnrolmentData.reduce((sum, d) => sum + d.population, 0);
    const totalEnrolled = mockEnrolmentData.reduce((sum, d) => sum + d.enrolled, 0);
    return (totalEnrolled / totalPop) * 100;
  }, []);
  
  // Calculate state-level aggregates
  const stateAggregates = useMemo(() => {
    const aggregates = new Map<string, { population: number; enrolled: number; code: string }>();
    
    mockEnrolmentData.forEach(record => {
      const existing = aggregates.get(record.state) || { population: 0, enrolled: 0, code: record.stateCode };
      aggregates.set(record.state, {
        population: existing.population + record.population,
        enrolled: existing.enrolled + record.enrolled,
        code: record.stateCode
      });
    });
    
    return aggregates;
  }, []);
  
  // Filter and process data based on geography scope
  const processedData = useMemo(() => {
    let data = mockEnrolmentData;
    
    // Filter by selected state
    if (state !== "all") {
      const stateName = state.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
      data = data.filter(d => d.state.toLowerCase().replace(/\s+/g, "-") === state);
    }
    
    if (geographyScope === "state") {
      // Aggregate to state level
      const stateData = Array.from(stateAggregates.entries()).map(([stateName, aggregate]) => {
        // Calculate gap score comparing state to national average
        const gapScore = calculateGapScore(aggregate.enrolled, aggregate.population, nationalEnrolmentRate);
        
        return {
          name: stateName,
          code: aggregate.code,
          population: aggregate.population,
          enrolled: aggregate.enrolled,
          enrolmentRate: (aggregate.enrolled / aggregate.population) * 100,
          gapScore: Number(gapScore.toFixed(1)),
          severity: classifyGapSeverity(gapScore)
        };
      }).sort((a, b) => b.gapScore - a.gapScore);
      
      return { type: "state" as const, data: stateData };
    } else {
      // District-level view
      const districtData = data.map(record => {
        // Get state benchmark
        const stateAggregate = stateAggregates.get(record.state)!;
        const stateBenchmarkRate = (stateAggregate.enrolled / stateAggregate.population) * 100;
        
        // Calculate gap score comparing district to state average
        const gapScore = calculateGapScore(record.enrolled, record.population, stateBenchmarkRate);
        
        return {
          ...record,
          enrolmentRate: (record.enrolled / record.population) * 100,
          gapScore: Number(gapScore.toFixed(1)),
          severity: classifyGapSeverity(gapScore)
        };
      }).sort((a, b) => b.gapScore - a.gapScore);
      
      return { type: "district" as const, data: districtData };
    }
  }, [state, geographyScope, stateAggregates, nationalEnrolmentRate]);
  
  // Calculate summary metrics
  const summaryMetrics = useMemo(() => {
    const data = processedData.data;
    const flaggedCount = data.filter(d => d.gapScore >= 50).length;
    const avgGapScore = data.reduce((sum, d) => sum + d.gapScore, 0) / data.length;
    const totalPopulation = data.reduce((sum, d) => sum + d.population, 0);
    const totalEnrolled = data.reduce((sum, d) => sum + d.enrolled, 0);
    const gapPopulation = totalPopulation - totalEnrolled;
    
    return {
      flaggedCount,
      avgGapScore: avgGapScore.toFixed(1),
      gapPopulation: (gapPopulation / 10000000).toFixed(1), // Convert to Crores
      totalRegions: data.length
    };
  }, [processedData]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground tracking-tight">
          Enrolment Gap Analysis
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {geographyScope === "state" 
            ? "State-level gaps compared to national enrollment rate" 
            : "District-level gaps compared to state enrollment rate"} · 
          Granularity: {timeGranularity.charAt(0).toUpperCase() + timeGranularity.slice(1)}
        </p>
      </div>

      <InsightPanel>
        Regions with high gap scores indicate enrolment penetration significantly below state benchmarks and may require targeted outreach or infrastructure support.
      </InsightPanel>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Flagged {geographyScope === "state" ? "States" : "Districts"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-foreground">{summaryMetrics.flaggedCount}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Gap score ≥ 50 · {summaryMetrics.totalRegions} total
            </p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Average Gap Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-foreground">{summaryMetrics.avgGapScore}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {geographyScope === "state" ? "State average" : "District average"}
            </p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Estimated Gap Population
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-foreground">{summaryMetrics.gapPopulation} Cr</div>
            <p className="text-xs text-muted-foreground mt-1">Potential enrollments</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              {geographyScope === "state" ? "State-wise Enrolment Gap Comparison" : "Gap Score Distribution"}
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              {geographyScope === "state" 
                ? "Horizontal bar chart showing states with highest enrolment gaps for rapid prioritisation" 
                : "Bar chart showing district-level gaps"}
            </p>
          </CardHeader>
          <CardContent>
            {geographyScope === "state" && processedData.type === "state" ? (
              <>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart 
                    data={processedData.data.slice(0, 15)} 
                    layout="vertical"
                    margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                    <XAxis 
                      type="number" 
                      stroke="hsl(var(--muted-foreground))"
                      tick={{ fontSize: 11 }}
                      label={{ value: 'Gap Score (%)', position: 'insideBottom', offset: -5, style: { fontSize: 11 } }}
                    />
                    <YAxis 
                      type="category"
                      dataKey="name" 
                      stroke="hsl(var(--muted-foreground))"
                      tick={{ fontSize: 11 }}
                      width={100}
                    />
                    <Bar dataKey="gapScore" radius={[0, 2, 2, 0]}>
                      {processedData.data.slice(0, 15).map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={
                            entry.gapScore >= 70 ? "hsl(var(--destructive))" :
                            entry.gapScore >= 50 ? "hsl(var(--chart-5))" :
                            "hsl(var(--chart-2))"
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
                <div className="mt-4 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-sm" style={{ backgroundColor: "hsl(var(--chart-2))" }} />
                    <span className="text-muted-foreground">Low ({'<'}50)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-sm" style={{ backgroundColor: "hsl(var(--chart-5))" }} />
                    <span className="text-muted-foreground">Medium (50-70)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-sm" style={{ backgroundColor: "hsl(var(--destructive))" }} />
                    <span className="text-muted-foreground">High ({'>'}70)</span>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
                  This comparison highlights states with the highest enrolment gaps relative to benchmarks, enabling rapid prioritisation without reliance on geographic interpretation.
                </p>
              </>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {processedData.data.slice(0, 15).map((item) => {
                  const displayName = 'district' in item ? item.district : item.name;
                  const key = 'district' in item ? `${item.state}-${item.district}` : item.name;
                  return (
                    <div key={key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-foreground">
                          {displayName}
                        </span>
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-sm ${
                          item.gapScore > 70 ? "bg-destructive/10 text-destructive" :
                          item.gapScore > 50 ? "bg-chart-5/10 text-chart-5" :
                          "bg-chart-2/10 text-chart-2"
                        }`}>
                          {item.gapScore}
                        </span>
                      </div>
                      <div className="h-2 bg-muted rounded-sm overflow-hidden">
                        <div
                          className={`h-full ${
                            item.gapScore > 70 ? "bg-destructive" :
                            item.gapScore > 50 ? "bg-chart-5" :
                            "bg-chart-2"
                          }`}
                          style={{ width: `${item.gapScore}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Analytics Methodology</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 text-sm">
              <div className="p-3 bg-muted/50 rounded-sm">
                <div className="font-semibold text-foreground mb-2">Gap Score Formula</div>
                <code className="text-xs text-muted-foreground">
                  ((Benchmark Rate - Actual Rate) / Benchmark Rate) × 100
                </code>
              </div>
              
              <div className="space-y-2">
                <div className="font-semibold text-foreground">Current Mode:</div>
                <ul className="text-xs text-muted-foreground space-y-1 ml-4 list-disc">
                  <li>
                    <strong>Geography:</strong> {geographyScope === "state" ? "State-Level" : "District-Level"}
                  </li>
                  <li>
                    <strong>Benchmark:</strong> {geographyScope === "state" 
                      ? `National rate (${nationalEnrolmentRate.toFixed(1)}%)` 
                      : "State average rate"}
                  </li>
                  <li>
                    <strong>Granularity:</strong> {timeGranularity.charAt(0).toUpperCase() + timeGranularity.slice(1)}
                  </li>
                </ul>
              </div>
              
              <div className="space-y-2">
                <div className="font-semibold text-foreground">Classification:</div>
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-sm bg-destructive" />
                    <span>High: Score ≥ 70</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-sm bg-chart-5" />
                    <span>Medium: 50 ≤ Score {'<'} 70</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-sm bg-chart-2" />
                    <span>Low: Score {'<'} 50</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Priority Ranking - Top {geographyScope === "state" ? "States" : "Districts"}
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            {processedData.data.length} {geographyScope === "state" ? "states" : "districts"} analyzed · 
            Sorted by gap score (highest priority first)
          </p>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-xs">Rank</TableHead>
                <TableHead className="text-xs">{geographyScope === "state" ? "State" : "District"}</TableHead>
                <TableHead className="text-xs text-right">Population</TableHead>
                <TableHead className="text-xs text-right">Enrolled</TableHead>
                <TableHead className="text-xs text-right">Enrolment Rate</TableHead>
                <TableHead className="text-xs text-right">Gap Score</TableHead>
                <TableHead className="text-xs text-right">Severity</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {processedData.data.slice(0, 20).map((item, index) => {
                const displayName = 'district' in item ? item.district : item.name;
                const hasDistrict = 'district' in item;
                const key = hasDistrict ? `${item.state}-${item.district}` : item.name;
                return (
                  <TableRow key={key}>
                    <TableCell className="text-sm font-semibold text-foreground">#{index + 1}</TableCell>
                    <TableCell className="text-sm">
                      <div className="font-medium text-foreground">
                        {displayName}
                      </div>
                      {hasDistrict && (
                        <div className="text-xs text-muted-foreground">{item.state}</div>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-right text-muted-foreground">
                      {item.population.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-sm text-right text-muted-foreground">
                      {item.enrolled.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-sm text-right text-muted-foreground">
                      {item.enrolmentRate.toFixed(1)}%
                    </TableCell>
                    <TableCell className="text-sm text-right font-semibold">{item.gapScore}</TableCell>
                    <TableCell className="text-right">
                      <span className={`text-xs font-semibold px-2 py-1 rounded-sm ${
                        item.severity === "High" ? "bg-destructive/10 text-destructive" :
                        item.severity === "Medium" ? "bg-chart-5/10 text-chart-5" :
                        "bg-chart-2/10 text-chart-2"
                      }`}>
                        {item.severity}
                      </span>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <ComplianceFooter />
    </div>
  );
}
