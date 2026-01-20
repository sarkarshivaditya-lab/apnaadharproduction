import { Shield } from "lucide-react";

export function ComplianceFooter() {
  return (
    <div className="mt-8 pt-6 border-t border-border">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Shield className="h-3.5 w-3.5" />
        <span>
          All analytics are performed on anonymised, aggregated data with no individual-level inference.
        </span>
      </div>
    </div>
  );
}
