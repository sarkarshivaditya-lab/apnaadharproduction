import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.tsx";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table.tsx";

const flaggedRegions = [
  { state: "Bihar", district: "Katihar", population: 3071029, enrolled: 2150000, gapScore: 87.4, severity: "High" },
  { state: "Uttar Pradesh", district: "Balrampur", population: 2149066, enrolled: 1610000, gapScore: 82.1, severity: "High" },
  { state: "Madhya Pradesh", district: "Alirajpur", population: 728677, enrolled: 560000, gapScore: 79.8, severity: "High" },
  { state: "Rajasthan", district: "Jaisalmer", population: 669919, enrolled: 530000, gapScore: 76.3, severity: "Medium" },
  { state: "Jharkhand", district: "Pakur", population: 900422, enrolled: 720000, gapScore: 74.5, severity: "Medium" },
  { state: "Chhattisgarh", district: "Bijapur", population: 255180, enrolled: 210000, gapScore: 71.2, severity: "Medium" },
  { state: "Assam", district: "Dhubri", population: 1948632, enrolled: 1620000, gapScore: 69.8, severity: "Medium" },
  { state: "West Bengal", district: "Uttar Dinajpur", population: 3007134, enrolled: 2550000, gapScore: 67.4, severity: "Low" },
];

const stateData = [
  { name: "Maharashtra", score: 42 },
  { name: "Uttar Pradesh", score: 78 },
  { name: "Bihar", score: 85 },
  { name: "West Bengal", score: 58 },
  { name: "Madhya Pradesh", score: 72 },
  { name: "Tamil Nadu", score: 38 },
  { name: "Rajasthan", score: 65 },
  { name: "Karnataka", score: 45 },
  { name: "Gujarat", score: 41 },
  { name: "Andhra Pradesh", score: 52 },
];

export default function EnrolmentGap() {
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
            <div className="text-3xl font-semibold text-foreground">247</div>
            <p className="text-xs text-muted-foreground mt-1">Across 18 states</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Average Gap Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-foreground">73.2</div>
            <p className="text-xs text-muted-foreground mt-1">National average</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Estimated Gap Population
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-foreground">4.2 Cr</div>
            <p className="text-xs text-muted-foreground mt-1">Potential enrollments</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-base font-semibold">State-Level Gap Scores</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stateData.map((state) => (
                <div key={state.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-foreground">{state.name}</span>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-sm ${
                      state.score > 70 ? "bg-destructive/10 text-destructive" :
                      state.score > 50 ? "bg-chart-5/10 text-chart-5" :
                      "bg-chart-2/10 text-chart-2"
                    }`}>
                      {state.score}
                    </span>
                  </div>
                  <div className="h-2 bg-muted rounded-sm overflow-hidden">
                    <div
                      className={`h-full ${
                        state.score > 70 ? "bg-destructive" :
                        state.score > 50 ? "bg-chart-5" :
                        "bg-chart-2"
                      }`}
                      style={{ width: `${state.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-base font-semibold">High Priority Districts</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">District</TableHead>
                  <TableHead className="text-xs text-right">Gap Score</TableHead>
                  <TableHead className="text-xs text-right">Severity</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {flaggedRegions.slice(0, 8).map((region) => (
                  <TableRow key={`${region.state}-${region.district}`}>
                    <TableCell className="text-sm">
                      <div className="font-medium text-foreground">{region.district}</div>
                      <div className="text-xs text-muted-foreground">{region.state}</div>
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
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
