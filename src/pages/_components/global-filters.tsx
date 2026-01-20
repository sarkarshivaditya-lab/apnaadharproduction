import { Label } from "@/components/ui/label.tsx";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select.tsx";
import { useFilters } from "./filter-context.tsx";

export function GlobalFilters() {
  const { state, setState, district, setDistrict, period, setPeriod } = useFilters();

  return (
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
  );
}
