import { Info } from "lucide-react";
import { cn } from "@/lib/utils.ts";

interface InsightPanelProps {
  children: React.ReactNode;
  className?: string;
}

export function InsightPanel({ children, className }: InsightPanelProps) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 p-4 mb-6 rounded-sm bg-primary/5 border border-primary/20",
        className
      )}
    >
      <div className="mt-0.5">
        <Info className="h-5 w-5 text-primary" />
      </div>
      <div className="flex-1">
        <p className="text-sm leading-relaxed text-foreground">{children}</p>
      </div>
    </div>
  );
}
