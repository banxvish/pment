import { useEffect, useState } from "react";

interface AIInsightPanelProps {
  content: string;
  isLoading?: boolean;
  title?: string;
}

const AIInsightPanel = ({ content, isLoading = false, title = "AI Insight" }: AIInsightPanelProps) => {
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      const t = setTimeout(() => setShowContent(true), 300);
      return () => clearTimeout(t);
    }
    setShowContent(false);
  }, [isLoading]);

  return (
    <div className="rounded-lg bg-primary/5 border border-primary/20 p-4">
      <div className="flex items-center gap-2 mb-2">
        <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
        <span className="text-xs uppercase tracking-widest text-muted-foreground font-medium">{title}</span>
      </div>
      {isLoading || !showContent ? (
        <div className="space-y-2">
          <div className="h-3 rounded shimmer w-full" />
          <div className="h-3 rounded shimmer w-4/5" />
          <div className="h-3 rounded shimmer w-3/5" />
        </div>
      ) : (
        <p className="text-sm text-foreground/80 italic leading-relaxed">{content}</p>
      )}
    </div>
  );
};

export default AIInsightPanel;
