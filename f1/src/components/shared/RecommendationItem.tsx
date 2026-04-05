import { Checkbox } from "@/components/ui/checkbox";

interface RecommendationItemProps {
  priority: number;
  action: string;
  category: string;
  time: string;
  done: boolean;
  onToggle: () => void;
}

const categoryColors: Record<string, string> = {
  Coding: "bg-primary/20 text-primary",
  Interview: "bg-success/20 text-success",
  Resume: "bg-warning/20 text-warning",
  Communication: "bg-destructive/20 text-destructive",
};

const RecommendationItem = ({ priority, action, category, time, done, onToggle }: RecommendationItemProps) => {
  return (
    <div className={`flex items-center gap-3 p-3 rounded-lg bg-card transition-opacity ${done ? "opacity-50" : ""}`}>
      <span className="flex-shrink-0 w-8 h-8 rounded flex items-center justify-center bg-muted text-muted-foreground font-mono text-sm font-bold">
        {priority}
      </span>
      <div className="flex-1 min-w-0">
        <p className={`text-sm text-foreground ${done ? "line-through" : ""}`}>{action}</p>
        <div className="flex items-center gap-2 mt-1">
          <span className={`text-xs px-2 py-0.5 rounded ${categoryColors[category] || "bg-muted text-muted-foreground"}`}>
            {category}
          </span>
          <span className="text-xs text-muted-foreground">{time}</span>
        </div>
      </div>
      <Checkbox checked={done} onCheckedChange={onToggle} />
    </div>
  );
};

export default RecommendationItem;
