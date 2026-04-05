import { useState, useEffect } from "react";
import { Brain, Code2, Mic } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import DashboardLayout from "@/components/layout/DashboardLayout";
import ReadinessGauge from "@/components/shared/ReadinessGauge";
import SkillRadar from "@/components/shared/SkillRadar";
import GapCard from "@/components/shared/GapCard";
import RecommendationItem from "@/components/shared/RecommendationItem";
import TrendChart from "@/components/shared/TrendChart";
import { api, autoLoginStudent } from "@/lib/api";

const StaggerCard = ({ children, index }: { children: React.ReactNode; index: number }) => (
  <div className="card-stagger" style={{ animationDelay: `${index * 60}ms` }}>
    {children}
  </div>
);

const KPICard = ({
  icon: Icon,
  label,
  value,
  delta,
  deltaPositive,
  accentColor,
  children,
}: {
  icon?: any;
  label: string;
  value?: string;
  delta?: string;
  deltaPositive?: boolean;
  accentColor: string;
  children?: React.ReactNode;
}) => (
  <div className="bg-card rounded-lg p-5 border border-border relative overflow-hidden">
    <div className={`absolute bottom-0 left-0 right-0 h-0.5`} style={{ backgroundColor: accentColor, boxShadow: `0 0 8px ${accentColor}` }} />
    {children ? (
      children
    ) : (
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-widest text-muted-foreground mb-2">{label}</p>
          <p className="font-mono text-3xl font-bold text-foreground">{value}</p>
          {delta && (
            <p className={`text-xs mt-1 ${deltaPositive ? "text-success" : "text-destructive"}`}>{delta}</p>
          )}
        </div>
        {Icon && (
          <div className="p-2 rounded bg-muted">
            <Icon className="w-5 h-5 text-muted-foreground" />
          </div>
        )}
      </div>
    )}
  </div>
);

// Fallback skeleton structure
const DefaultData = {
  scores: { aptitude: 0, dsa: 0, communication: 0, interview: 0, resume: 0, domain: 0 },
  gaps: [],
  recommendations: [],
  weeklyTrend: [0, 0, 0, 0],
  readinessScore: 0,
};

const StudentDashboard = () => {
  const [doneItems, setDoneItems] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(DefaultData);

  useEffect(() => {
    async function fetchData() {
      try {
        // 1. Fetch Profile (Scores & Trend)
        const profileRes = await api.get("/student/profile");
        const profile = profileRes.data.profile;

        // 2. Fetch AI Analysis (Gaps & Recommendations)
        const analyzeRes = await api.post("/ai/analyze");
        const aiData = analyzeRes.data.data;

        setData({
          readinessScore: aiData.prediction.readiness_score || 0,
          scores: {
            aptitude: profile.aptitude_score,
            dsa: profile.dsa_score,
            communication: profile.communication_score,
            interview: profile.interview_score,
            resume: profile.resume_score,
            domain: profile.domain_score,
          },
          gaps: aiData.gaps,
          recommendations: aiData.recommendations.map((r: any, idx: number) => ({
            priority: idx + 1,
            action: r.action,
            category: r.affected_area,
            time: r.estimated_time || "1 hr",
          })),
          weeklyTrend: profile.weekly_trend && profile.weekly_trend.length > 0 ? profile.weekly_trend : [0,0,0,0],
        });
      } catch (error) {
        console.error("Dashboard fetch error:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const toggleItem = (priority: number) => {
    setDoneItems((prev) => {
      const next = new Set(prev);
      if (next.has(priority)) next.delete(priority);
      else { next.add(priority); toast.success("Task marked as done!"); }
      return next;
    });
  };

  const currentDate = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  return (
    <DashboardLayout title="Student Dashboard">
      {/* ROW 1 — KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StaggerCard index={0}>
          <KPICard label="Placement Readiness" value={loading ? "..." : `${data.readinessScore}%`} accentColor="hsl(217, 91%, 53%)">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-widest text-muted-foreground mb-2">Placement Readiness</p>
                <p className="font-mono text-3xl font-bold text-foreground">{loading ? "..." : `${data.readinessScore}%`}</p>
              </div>
              <div className="flex items-center justify-center relative translate-y-[-10px]">
                <ReadinessGauge value={data.readinessScore} size={80} label="" />
              </div>
            </div>
          </KPICard>
        </StaggerCard>
        <StaggerCard index={1}>
          <KPICard icon={Brain} label="Aptitude Score" value={loading ? "..." : `${data.scores.aptitude}%`} delta="↑ +5% this week" deltaPositive accentColor="hsl(217, 91%, 53%)" />
        </StaggerCard>
        <StaggerCard index={2}>
          <KPICard icon={Code2} label="DSA / Coding Score" value={loading ? "..." : `${data.scores.dsa}%`} delta="↓ -3% this week" deltaPositive={false} accentColor="hsl(0, 84%, 60%)" />
        </StaggerCard>
        <StaggerCard index={3}>
          <KPICard icon={Mic} label="Mock Interview Score" value={loading ? "..." : `${data.scores.interview}%`} delta="↑ +8% this week" deltaPositive accentColor="hsl(160, 84%, 39%)" />
        </StaggerCard>
      </div>

      {/* ROW 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-6">
        <div className="lg:col-span-3 card-stagger" style={{ animationDelay: `${4 * 60}ms` }}>
          <div className="bg-card rounded-lg border border-border p-5 h-full">
            <h2 className="font-heading text-lg text-foreground mb-4">Skill Coverage Map</h2>
            {!loading && <SkillRadar studentData={data.scores} />}
          </div>
        </div>
        <div className="lg:col-span-2 card-stagger min-w-[320px]" style={{ animationDelay: `${5 * 60}ms` }}>
          <div className="bg-card rounded-lg border border-border p-5 pr-4 h-full overflow-y-auto max-h-[400px]">
            <div className="flex items-center gap-2 mb-4">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <h2 className="font-heading text-lg text-foreground">Live AI Gap Report</h2>
            </div>
            <div className="space-y-3">
              {loading ? (
                <>
                  <div className="h-20 rounded shimmer bg-muted" />
                  <div className="h-20 rounded shimmer bg-muted" />
                  <div className="h-20 rounded shimmer bg-muted" />
                </>
              ) : (
                data.gaps.map((gap: any, idx: number) => (
                  <GapCard key={idx} title={gap.title} severity={gap.severity} explanation={gap.explanation} />
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ROW 3 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <StaggerCard index={6}>
          <div className="bg-card rounded-lg border border-border p-5">
            <h2 className="font-heading text-lg text-foreground mb-1">Your Action Plan</h2>
            <p className="text-xs text-muted-foreground mb-4">Week of {currentDate}</p>
            <div className="space-y-2">
              {loading ? <p className="text-muted-foreground text-sm">Loading recommendations...</p> : data.recommendations.map((rec: any, idx: number) => (
                <RecommendationItem
                  key={idx}
                  priority={rec.priority}
                  action={rec.action}
                  category={rec.category}
                  time={rec.time}
                  done={doneItems.has(rec.priority)}
                  onToggle={() => toggleItem(rec.priority)}
                />
              ))}
            </div>
            <Button
              variant="outline"
              className="mt-4 border-primary text-primary hover:bg-primary/10"
              onClick={async () => {
                toast.loading("Fetching fresh AI insights...");
                await api.post('/ai/regenerate');
                window.location.reload();
              }}
            >
              Regenerate Plan
            </Button>
          </div>
        </StaggerCard>
        <StaggerCard index={7}>
          <div className="bg-card rounded-lg border border-border p-5">
            <h2 className="font-heading text-lg text-foreground mb-4">Readiness Trend</h2>
            {!loading && <TrendChart data={data.weeklyTrend} />}
          </div>
        </StaggerCard>
      </div>
    </DashboardLayout>
  );
};

export default StudentDashboard;
