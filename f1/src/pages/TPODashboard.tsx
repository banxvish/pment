import { Users, UserCheck, AlertTriangle, TrendingUp } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import DashboardLayout from "@/components/layout/DashboardLayout";
import StudentTable from "@/components/shared/StudentTable";
import AIInsightPanel from "@/components/shared/AIInsightPanel";
import ScoreBadge from "@/components/shared/ScoreBadge";
import { batchData, batchStudents, recentActivities } from "@/data/dummyData";
import { FileText, Mic, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const StaggerCard = ({ children, index }: { children: React.ReactNode; index: number }) => (
  <div className="card-stagger" style={{ animationDelay: `${index * 60}ms` }}>
    {children}
  </div>
);

const TPODashboard = () => {
  const kpis = [
    { label: "Total Students", value: batchData.total, icon: Users, color: "hsl(217, 91%, 53%)" },
    { label: "Placement Ready", value: batchData.ready, icon: UserCheck, color: "hsl(160, 84%, 39%)" },
    { label: "In Progress", value: batchData.developing, icon: TrendingUp, color: "hsl(38, 92%, 50%)" },
    { label: "At Risk", value: batchData.atRisk, icon: AlertTriangle, color: "hsl(0, 84%, 60%)" },
    { label: "Avg Batch Score", value: batchData.avgScore, icon: TrendingUp, color: "hsl(217, 91%, 53%)" },
  ];

  const barColors = ["hsl(0, 84%, 60%)", "hsl(0, 84%, 60%)", "hsl(38, 92%, 50%)", "hsl(38, 92%, 50%)", "hsl(160, 84%, 39%)"];
  const barData = batchData.weakAreas.map((w) => ({ name: w.skill, gap: w.percentage }));

  const activityIcons: Record<string, any> = { test: FileText, interview: Mic, resume: Upload };

  const topStudents = [...batchStudents].sort((a, b) => b.aiScore - a.aiScore).slice(0, 10);

  return (
    <DashboardLayout title="TPO Dashboard">
      {/* KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
        {kpis.map((kpi, i) => (
          <StaggerCard key={kpi.label} index={i}>
            <div className="bg-card rounded-lg border border-border p-4 relative overflow-hidden">
              <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ backgroundColor: kpi.color, boxShadow: `0 0 8px ${kpi.color}` }} />
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-widest text-muted-foreground mb-1">{kpi.label}</p>
                  <p className="font-mono text-2xl font-bold text-foreground">{kpi.value}</p>
                </div>
                <kpi.icon className="w-5 h-5 text-muted-foreground" />
              </div>
            </div>
          </StaggerCard>
        ))}
      </div>

      {/* ROW 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-11 gap-4 mb-6">
        <div className="lg:col-span-6 card-stagger" style={{ animationDelay: `${5 * 60}ms` }}>
          <div className="bg-card rounded-lg border border-border p-5 h-full">
            <h2 className="font-heading text-lg text-foreground mb-4">Student Readiness</h2>
            <StudentTable data={batchStudents} />
          </div>
        </div>
        <div className="lg:col-span-5 card-stagger" style={{ animationDelay: `${6 * 60}ms` }}>
          <div className="bg-card rounded-lg border border-border p-5 h-full">
            <h2 className="font-heading text-lg text-foreground mb-4">Common Skill Gaps — Batch Wide</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData} layout="vertical" margin={{ left: 10 }}>
                <XAxis type="number" tick={{ fill: "hsl(220, 9%, 46%)", fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                <YAxis type="category" dataKey="name" tick={{ fill: "hsl(220, 9%, 46%)", fontSize: 11 }} axisLine={false} tickLine={false} width={120} />
                <Tooltip
                  contentStyle={{ backgroundColor: "hsl(220, 33%, 11%)", border: "1px solid hsl(217, 19%, 17%)", borderRadius: 4, color: "hsl(210, 20%, 98%)", fontSize: 12 }}
                  formatter={(value: number) => [`${value}%`, "Gap"]}
                />
                <Bar dataKey="gap" radius={[0, 4, 4, 0]}>
                  {barData.map((_, i) => (
                    <Cell key={i} fill={barColors[i]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-4">
              <AIInsightPanel
                content="71% of your batch is weak in Dynamic Programming. Consider scheduling a focused workshop this month."
                title="Claude's Analysis"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ROW 3 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <StaggerCard index={7}>
          <div className="bg-card rounded-lg border border-border p-5">
            <h2 className="font-heading text-lg text-foreground mb-4">Top 10 Placement-Ready Students</h2>
            <div className="space-y-2">
              {topStudents.map((s, i) => (
                <div key={s.id} className="flex items-center gap-3 p-2 rounded hover:bg-muted/30">
                  <span className="font-mono text-sm text-muted-foreground w-6">#{i + 1}</span>
                  <div className="w-7 h-7 rounded bg-primary/20 flex items-center justify-center text-primary text-xs font-bold flex-shrink-0">
                    {s.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground truncate">{s.name}</p>
                    <p className="text-xs text-muted-foreground">{s.dept}</p>
                  </div>
                  <span className="font-mono text-sm font-bold text-foreground">{s.aiScore}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs"
                    onClick={() => toast.success(`${s.name} recommended`)}
                  >
                    Recommend
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </StaggerCard>
        <StaggerCard index={8}>
          <div className="bg-card rounded-lg border border-border p-5">
            <h2 className="font-heading text-lg text-foreground mb-4">Recent Activity Feed</h2>
            <div className="space-y-3">
              {recentActivities.map((act) => {
                const Icon = activityIcons[act.type] || FileText;
                return (
                  <div key={act.id} className="flex items-start gap-3">
                    <div className="p-1.5 rounded bg-muted mt-0.5">
                      <Icon className="w-3.5 h-3.5 text-muted-foreground" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-foreground">
                        <span className="font-medium">{act.student}</span> {act.action.toLowerCase()}
                      </p>
                      <p className="text-xs text-muted-foreground">{act.time}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </StaggerCard>
      </div>
    </DashboardLayout>
  );
};

export default TPODashboard;
