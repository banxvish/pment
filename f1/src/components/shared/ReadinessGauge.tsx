import { useEffect, useState } from "react";

interface ReadinessGaugeProps {
  value: number;
  size?: number;
  label?: string;
}

const ReadinessGauge = ({ value, size = 140, label = "Placement Readiness" }: ReadinessGaugeProps) => {
  const [animatedOffset, setAnimatedOffset] = useState(283);
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const progress = (value / 100) * circumference;
  const offset = circumference - progress;

  const color = value < 40 ? "hsl(var(--destructive))" : value < 75 ? "hsl(var(--warning))" : "hsl(var(--success))";

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedOffset(offset), 100);
    return () => clearTimeout(timer);
  }, [offset]);

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={size} height={size} viewBox="0 0 100 100" className="transform -rotate-90">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={animatedOffset}
          style={{ transition: "stroke-dashoffset 1s ease-out" }}
        />
      </svg>
      <span
        className="absolute font-mono text-2xl font-bold"
        style={{ color, marginTop: size * 0.35 }}
      >
        {value}
      </span>
      <span className="text-[11px] uppercase tracking-widest text-muted-foreground">{label}</span>
    </div>
  );
};

export default ReadinessGauge;
