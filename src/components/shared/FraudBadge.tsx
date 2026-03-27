import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface FraudBadgeProps {
  score: number;
  className?: string;
}

export const FraudBadge: React.FC<FraudBadgeProps> = ({ score, className }) => {
  const level = score <= 30 ? "low" : score <= 65 ? "medium" : "high";
  const config = {
    low: { label: "Low Risk", classes: "bg-success/15 text-success border-success/30" },
    medium: { label: "Medium Risk", classes: "bg-warning/15 text-warning border-warning/30" },
    high: { label: "High Risk", classes: "bg-danger/15 text-danger border-danger/30" },
  };

  return (
    <Badge variant="outline" className={cn(config[level].classes, "font-medium", className)}>
      {config[level].label} ({score})
    </Badge>
  );
};
