import { Label } from "@/components/ui/label.tsx";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select.tsx";
import { useFilters } from "./filter-context.tsx";

export function GlobalFilters() {
  const { 
    state, 
    setState, 
    district, 
    setDistrict, 
    period, 
    setPeriod,
    timeGranularity,
    setTimeGranularity,
    geographyScope,
    setGeographyScope
  } = useFilters();

  return (
    <div className="space-y-4">
      <div className="flex items-end gap-6">
        <div className="space-y-2 min-w-48">
          <Label htmlFor="state" className="text-xs font-medium text-muted-foreground">
            State
          </Label>
          <Select value={state} onValueChange={setState}>
            <SelectTrigger id="state" className="rounded-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All States</SelectItem>
              <SelectItem value="maharashtra">Maharashtra</SelectItem>
              <SelectItem value="uttar-pradesh">Uttar Pradesh</SelectItem>
              <SelectItem value="bihar">Bihar</SelectItem>
              <SelectItem value="west-bengal">West Bengal</SelectItem>
              <SelectItem value="madhya-pradesh">Madhya Pradesh</SelectItem>
              <SelectItem value="tamil-nadu">Tamil Nadu</SelectItem>
              <SelectItem value="rajasthan">Rajasthan</SelectItem>
              <SelectItem value="karnataka">Karnataka</SelectItem>
              <SelectItem value="gujarat">Gujarat</SelectItem>
              <SelectItem value="andhra-pradesh">Andhra Pradesh</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2 min-w-48">
          <Label htmlFor="district" className="text-xs font-medium text-muted-foreground">
            District
          </Label>
          <Select value={district} onValueChange={setDistrict}>
            <SelectTrigger id="district" className="rounded-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Districts</SelectItem>
              <SelectItem value="mumbai">Mumbai</SelectItem>
              <SelectItem value="pune">Pune</SelectItem>
              <SelectItem value="nagpur">Nagpur</SelectItem>
              <SelectItem value="thane">Thane</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2 min-w-48">
          <Label htmlFor="period" className="text-xs font-medium text-muted-foreground">
            Time Period
          </Label>
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger id="period" className="rounded-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="last-7">Last 7 Days</SelectItem>
              <SelectItem value="last-30">Last 30 Days</SelectItem>
              <SelectItem value="last-90">Last 90 Days</SelectItem>
              <SelectItem value="last-180">Last 6 Months</SelectItem>
              <SelectItem value="last-365">Last Year</SelectItem>
              <SelectItem value="ytd">Year to Date</SelectItem>
              <SelectItem value="all">All Time</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="ml-auto text-xs text-muted-foreground">
          Last updated: {new Date().toLocaleString("en-IN", { 
            day: "2-digit", 
            month: "short", 
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
          })}
        </div>
      </div>

      <div className="flex items-end gap-6 pt-3 border-t border-border">
        <div className="space-y-2 min-w-48">
          <Label htmlFor="granularity" className="text-xs font-semibold text-foreground">
            Time Granularity
          </Label>
          <Select value={timeGranularity} onValueChange={(v) => setTimeGranularity(v as "daily" | "weekly" | "monthly")}>
            <SelectTrigger id="granularity" className="rounded-sm border-primary/30">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Daily</SelectItem>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2 min-w-48">
          <Label htmlFor="geography" className="text-xs font-semibold text-foreground">
            Geography Scope
          </Label>
          <Select value={geographyScope} onValueChange={(v) => setGeographyScope(v as "state" | "district")}>
            <SelectTrigger id="geography" className="rounded-sm border-primary/30">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="state">State-Level View</SelectItem>
              <SelectItem value="district">District-Level View</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex-1 text-xs text-muted-foreground">
          <div className="font-medium text-foreground mb-1">Analytics Mode</div>
          <div>
            Aggregation: {timeGranularity.charAt(0).toUpperCase() + timeGranularity.slice(1)} · 
            Resolution: {geographyScope === "state" ? "State" : "District"}
          </div>
        </div>
      </div>
    </div>
  );
}
