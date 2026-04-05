interface ScoreBadgeProps {
  score: number;
}

const ScoreBadge = ({ score }: ScoreBadgeProps) => {
  const config =
    score >= 75
      ? { label: "Ready", className: "bg-success/20 text-success" }
      : score >= 40
        ? { label: "Developing", className: "bg-warning/20 text-warning" }
        : { label: "At Risk", className: "bg-destructive/20 text-destructive" };

  return (
    <span className={`text-xs px-2 py-1 rounded font-medium ${config.className}`}>
      {config.label}
    </span>
  );
};

export default ScoreBadge;
