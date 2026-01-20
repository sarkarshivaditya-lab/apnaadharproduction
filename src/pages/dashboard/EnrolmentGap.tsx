import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.tsx";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table.tsx";
import { useFilters } from "../_components/filter-context.tsx";

const allFlaggedRegions = [
  { state: "Bihar", district: "Katihar", population: 3071029, enrolled: 2150000, gapScore: 87.4, severity: "High" },
  { state: "Uttar Pradesh", district: "Balrampur", population: 2149066, enrolled: 1610000, gapScore: 82.1, severity: "High" },
  { state: "Madhya Pradesh", district: "Alirajpur", population: 728677, enrolled: 560000, gapScore: 79.8, severity: "High" },
  { state: "Rajasthan", district: "Jaisalmer", population: 669919, enrolled: 530000, gapScore: 76.3, severity: "Medium" },
  { state: "Jharkhand", district: "Pakur", population: 900422, enrolled: 720000, gapScore: 74.5, severity: "Medium" },
  { state: "Chhattisgarh", district: "Bijapur", population: 255180, enrolled: 210000, gapScore: 71.2, severity: "Medium" },
  { state: "Assam", district: "Dhubri", population: 1948632, enrolled: 1620000, gapScore: 69.8, severity: "Medium" },
  { state: "West Bengal", district: "Uttar Dinajpur", population: 3007134, enrolled: 2550000, gapScore: 67.4, severity: "Low" },
  { state: "Maharashtra", district: "Gadchiroli", population: 1072942, enrolled: 920000, gapScore: 58.2, severity: "Low" },
  { state: "Karnataka", district: "Yadgir", population: 1172985, enrolled: 1050000, gapScore: 55.8, severity: "Low" },
];

const allStateData = [
  { name: "Maharashtra", score: 42, code: "MH" },
  { name: "Uttar Pradesh", score: 78, code: "UP" },
  { name: "Bihar", score: 85, code: "BR" },
  { name: "West Bengal", score: 58, code: "WB" },
  { name: "Madhya Pradesh", score: 72, code: "MP" },
  { name: "Tamil Nadu", score: 38, code: "TN" },
  { name: "Rajasthan", score: 65, code: "RJ" },
  { name: "Karnataka", score: 45, code: "KA" },
  { name: "Gujarat", score: 41, code: "GJ" },
  { name: "Andhra Pradesh", score: 52, code: "AP" },
  { name: "Odisha", score: 62, code: "OD" },
  { name: "Telangana", score: 48, code: "TG" },
  { name: "Kerala", score: 35, code: "KL" },
  { name: "Jharkhand", score: 70, code: "JH" },
  { name: "Assam", score: 66, code: "AS" },
  { name: "Punjab", score: 44, code: "PB" },
  { name: "Chhattisgarh", score: 68, code: "CG" },
  { name: "Haryana", score: 46, code: "HR" },
];

export default function EnrolmentGap() {
  const { state, period } = useFilters();
  
  // Filter data based on selected state
  const flaggedRegions = state === "all" 
    ? allFlaggedRegions 
    : allFlaggedRegions.filter(r => r.state.toLowerCase().replace(/\s+/g, "-") === state);
    
  const stateData = state === "all" 
    ? allStateData 
    : allStateData.filter(s => s.name.toLowerCase().replace(/\s+/g, "-") === state);

  // Adjust metrics based on period
  const periodMultiplier = period === "last-7" ? 0.25 : 
                          period === "last-30" ? 1 :
                          period === "last-90" ? 2.8 :
                          period === "last-180" ? 5.2 : 8.5;

  const totalFlagged = Math.floor(247 * (state === "all" ? 1 : 0.15));
  const avgGapScore = state === "all" ? 73.2 : stateData[0]?.score || 73.2;
  const gapPopulation = (4.2 * periodMultiplier).toFixed(1);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground tracking-tight">
          Enrolment Gap Analysis
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Districts with unusually low Aadhaar enrolment rates
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Flagged Districts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-foreground">{totalFlagged}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {state === "all" ? "Across 18 states" : `In ${stateData[0]?.name || "selected state"}`}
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
            <div className="text-3xl font-semibold text-foreground">{avgGapScore.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {state === "all" ? "National average" : "State average"}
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
            <div className="text-3xl font-semibold text-foreground">{gapPopulation} Cr</div>
            <p className="text-xs text-muted-foreground mt-1">Potential enrollments</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-base font-semibold">India Map - Gap Score Heatmap</CardTitle>
            <p className="text-xs text-muted-foreground mt-1">State-wise enrollment gap visualization</p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-6 gap-2">
              {stateData.map((state) => (
                <div key={state.code} className="flex flex-col items-center">
                  <div
                    className="w-full aspect-square rounded-sm flex items-center justify-center text-xs font-semibold text-white transition-all hover:scale-110 cursor-pointer"
                    style={{
                      backgroundColor: state.score > 70 ? "hsl(var(--destructive))" :
                                      state.score > 50 ? "hsl(var(--chart-5))" :
                                      "hsl(var(--chart-2))"
                    }}
                    title={`${state.name}: ${state.score}`}
                  >
                    {state.code}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1 text-center">
                    {state.score}
                  </div>
                </div>
              ))}
            </div>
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
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-base font-semibold">State-Level Gap Scores</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {stateData.map((stateItem) => (
                <div key={stateItem.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-foreground">{stateItem.name}</span>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-sm ${
                      stateItem.score > 70 ? "bg-destructive/10 text-destructive" :
                      stateItem.score > 50 ? "bg-chart-5/10 text-chart-5" :
                      "bg-chart-2/10 text-chart-2"
                    }`}>
                      {stateItem.score}
                    </span>
                  </div>
                  <div className="h-2 bg-muted rounded-sm overflow-hidden">
                    <div
                      className={`h-full ${
                        stateItem.score > 70 ? "bg-destructive" :
                        stateItem.score > 50 ? "bg-chart-5" :
                        "bg-chart-2"
                      }`}
                      style={{ width: `${stateItem.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-base font-semibold">High Priority Districts</CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            {flaggedRegions.length} districts flagged in current filter selection
          </p>
        </CardHeader>
        <CardContent>
          {flaggedRegions.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">District</TableHead>
                  <TableHead className="text-xs text-right">Population</TableHead>
                  <TableHead className="text-xs text-right">Enrolled</TableHead>
                  <TableHead className="text-xs text-right">Gap Score</TableHead>
                  <TableHead className="text-xs text-right">Severity</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {flaggedRegions.map((region) => (
                  <TableRow key={`${region.state}-${region.district}`}>
                    <TableCell className="text-sm">
                      <div className="font-medium text-foreground">{region.district}</div>
                      <div className="text-xs text-muted-foreground">{region.state}</div>
                    </TableCell>
                    <TableCell className="text-sm text-right text-muted-foreground">
                      {region.population.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-sm text-right text-muted-foreground">
                      {region.enrolled.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-sm text-right font-semibold">{region.gapScore}</TableCell>
                    <TableCell className="text-right">
                      <span className={`text-xs font-semibold px-2 py-1 rounded-sm ${
                        region.severity === "High" ? "bg-destructive/10 text-destructive" :
                        region.severity === "Medium" ? "bg-chart-5/10 text-chart-5" :
                        "bg-chart-2/10 text-chart-2"
                      }`}>
                        {region.severity}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No districts flagged for selected filters
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
