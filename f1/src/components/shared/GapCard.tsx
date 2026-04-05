interface GapCardProps {
  title: string;
  severity: "Critical" | "Moderate" | "Minor";
  explanation: string;
}

const severityConfig = {
  Critical: { border: "border-l-destructive", badge: "bg-destructive/20 text-destructive" },
  Moderate: { border: "border-l-warning", badge: "bg-warning/20 text-warning" },
  Minor: { border: "border-l-primary", badge: "bg-primary/20 text-primary" },
};

const GapCard = ({ title, severity, explanation }: GapCardProps) => {
  const config = severityConfig[severity];
  return (
    <div className={`rounded-lg border-l-4 ${config.border} bg-card p-3`}>
      <div className="flex items-center justify-between mb-1">
        <span className="font-body font-semibold text-foreground text-sm">{title}</span>
        <span className={`text-xs px-2 py-0.5 rounded ${config.badge} font-medium`}>{severity}</span>
      </div>
      <p className="text-xs text-muted-foreground">{explanation}</p>
    </div>
  );
};

export default GapCard;
