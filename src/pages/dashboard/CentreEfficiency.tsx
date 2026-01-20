import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.tsx";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, Legend, Cell } from "recharts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table.tsx";
import { InsightPanel } from "@/components/ui/insight-panel.tsx";
import { ComplianceFooter } from "@/components/ui/compliance-footer.tsx";

const centreData = [
  { name: "Centre A", workload: 145, capacity: 100, status: "Overloaded", performanceIndex: 72 },
  { name: "Centre B", workload: 132, capacity: 100, status: "Overloaded", performanceIndex: 68 },
  { name: "Centre C", workload: 95, capacity: 100, status: "Optimal", performanceIndex: 88 },
  { name: "Centre D", workload: 88, capacity: 100, status: "Optimal", performanceIndex: 91 },
  { name: "Centre E", workload: 42, capacity: 100, status: "Underutilized", performanceIndex: 54 },
  { name: "Centre F", workload: 118, capacity: 100, status: "Overloaded", performanceIndex: 75 },
  { name: "Centre G", workload: 92, capacity: 100, status: "Optimal", performanceIndex: 89 },
  { name: "Centre H", workload: 38, capacity: 100, status: "Underutilized", performanceIndex: 48 },
  { name: "Centre I", workload: 102, capacity: 100, status: "Optimal", performanceIndex: 86 },
  { name: "Centre J", workload: 155, capacity: 100, status: "Overloaded", performanceIndex: 65 },
];

const detailedCentres = [
  { 
    name: "Mumbai Central", 
    district: "Mumbai", 
    state: "Maharashtra", 
    workload: 155, 
    capacity: 100,
    utilization: "155%",
    performanceIndex: 65,
    status: "Overloaded",
    avgWaitTime: "4.2 hrs"
  },
  { 
    name: "Lucknow Main", 
    district: "Lucknow", 
    state: "Uttar Pradesh", 
    workload: 145, 
    capacity: 100,
    utilization: "145%",
    performanceIndex: 72,
    status: "Overloaded",
    avgWaitTime: "3.8 hrs"
  },
  { 
    name: "Bangalore North", 
    district: "Bangalore", 
    state: "Karnataka", 
    workload: 95, 
    capacity: 100,
    utilization: "95%",
    performanceIndex: 88,
    status: "Optimal",
    avgWaitTime: "45 mins"
  },
  { 
    name: "Chennai East", 
    district: "Chennai", 
    state: "Tamil Nadu", 
    workload: 92, 
    capacity: 100,
    utilization: "92%",
    performanceIndex: 89,
    status: "Optimal",
    avgWaitTime: "38 mins"
  },
  { 
    name: "Patna Rural", 
    district: "Patna", 
    state: "Bihar", 
    workload: 42, 
    capacity: 100,
    utilization: "42%",
    performanceIndex: 54,
    status: "Underutilized",
    avgWaitTime: "12 mins"
  },
];

const getStatusColor = (status: string) => {
  switch (status) {
    case "Overloaded":
      return "hsl(var(--destructive))";
    case "Optimal":
      return "hsl(var(--chart-2))";
    case "Underutilized":
      return "hsl(var(--chart-5))";
    default:
      return "hsl(var(--muted))";
  }
};

export default function CentreEfficiency() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground tracking-tight">
          Centre Efficiency Analysis
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Workload distribution and performance metrics across enrollment centres
        </p>
        <div className="mt-3 px-3 py-2 bg-muted/50 border border-border rounded-md">
          <p className="text-xs text-muted-foreground italic">
            <strong>Note:</strong> This module is model-ready and illustrative. The uploaded UIDAI dataset does not contain centre-level workload, capacity, or performance data.
          </p>
        </div>
      </div>

      <InsightPanel>
        Overloaded centres risk service delays, while underutilized centres indicate inefficient capacity allocation.
      </InsightPanel>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Centres
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-foreground">1,247</div>
            <p className="text-xs text-muted-foreground mt-1">Nationwide</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Overloaded Centres
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-destructive">342</div>
            <p className="text-xs text-muted-foreground mt-1">27.4% of total</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Optimal Centres
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-chart-2">628</div>
            <p className="text-xs text-muted-foreground mt-1">50.4% of total</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Underutilized Centres
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-chart-5">277</div>
            <p className="text-xs text-muted-foreground mt-1">22.2% of total</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border mb-6">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Workload Distribution</CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Percentage of capacity utilization per centre
          </p>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={centreData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="name" 
                stroke="hsl(var(--muted-foreground))"
                tick={{ fontSize: 12 }}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                tick={{ fontSize: 12 }}
                label={{ value: 'Workload %', angle: -90, position: 'insideLeft', style: { fontSize: 12 } }}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "0.25rem",
                }}
              />
              <Bar dataKey="workload" name="Utilization %">
                {centreData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getStatusColor(entry.status)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Centre Performance Details</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-xs">Centre Name</TableHead>
                <TableHead className="text-xs">Location</TableHead>
                <TableHead className="text-xs text-right">Utilization</TableHead>
                <TableHead className="text-xs text-right">Performance Index</TableHead>
                <TableHead className="text-xs text-right">Avg Wait Time</TableHead>
                <TableHead className="text-xs">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {detailedCentres.map((centre) => (
                <TableRow key={centre.name}>
                  <TableCell className="text-sm font-medium text-foreground">
                    {centre.name}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    <div>{centre.district}</div>
                    <div className="text-xs">{centre.state}</div>
                  </TableCell>
                  <TableCell className="text-sm text-right font-semibold">
                    {centre.utilization}
                  </TableCell>
                  <TableCell className="text-sm text-right">
                    <span className={`font-semibold ${
                      centre.performanceIndex >= 80 ? "text-chart-2" :
                      centre.performanceIndex >= 60 ? "text-chart-5" :
                      "text-destructive"
                    }`}>
                      {centre.performanceIndex}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm text-right text-muted-foreground">
                    {centre.avgWaitTime}
                  </TableCell>
                  <TableCell>
                    <span className={`text-xs font-semibold px-2 py-1 rounded-sm ${
                      centre.status === "Overloaded" ? "bg-destructive/10 text-destructive" :
                      centre.status === "Optimal" ? "bg-chart-2/10 text-chart-2" :
                      "bg-chart-5/10 text-chart-5"
                    }`}>
                      {centre.status}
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
