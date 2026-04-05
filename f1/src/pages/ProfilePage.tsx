import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import ReadinessGauge from "@/components/shared/ReadinessGauge";
import AIInsightPanel from "@/components/shared/AIInsightPanel";
import TrendChart from "@/components/shared/TrendChart";
import { studentData } from "@/data/dummyData";
import { useEffect } from "react";

const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [fillWidth, setFillWidth] = useState(0);
  const s = {
    ...studentData,
    name: "Ravi Kumar",
    rollNo: "21CS045",
    dept: "CSE",
    batch: "2025",
    placementProbability: 78
  };

  useEffect(() => {
    setTimeout(() => setFillWidth(s.placementProbability), 200);
  }, []);

  const tabs = ["Overview", "Aptitude", "DSA", "Interview", "Resume"];
  const scoreCards = [
    { label: "Aptitude", value: s.scores.aptitude },
    { label: "DSA", value: s.scores.dsa },
    { label: "Interview", value: s.scores.interview },
    { label: "Resume ATS", value: s.scores.resume },
    { label: "Communication", value: s.scores.communication },
    { label: "Domain", value: s.scores.domain },
  ];

  return (
    <DashboardLayout title="My Profile">
      <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
        {/* Left Panel */}
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-card rounded-lg border border-border p-6 card-stagger" style={{ animationDelay: "0ms" }}>
            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 rounded bg-primary/20 flex items-center justify-center text-primary text-2xl font-bold mb-3">
                RK
              </div>
              <h2 className="font-heading text-xl text-foreground">{s.name}</h2>
              <p className="text-sm text-muted-foreground mt-1">{s.rollNo} • {s.dept} • Batch {s.batch}</p>
            </div>
            <div className="mt-6 flex justify-center relative">
              <ReadinessGauge value={s.readinessScore} size={140} />
            </div>
            <div className="mt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] uppercase tracking-widest text-muted-foreground">Placement Probability</span>
                <span className="font-mono text-sm font-bold text-foreground">{s.placementProbability}%</span>
              </div>
              <div className="h-2 rounded bg-muted overflow-hidden">
                <div
                  className="h-full bg-primary rounded transition-all duration-1000 ease-out"
                  style={{ width: `${fillWidth}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="lg:col-span-7 card-stagger" style={{ animationDelay: "120ms" }}>
          <div className="bg-card rounded-lg border border-border p-5">
            {/* Tabs */}
            <div className="flex gap-1 mb-6 overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab.toLowerCase())}
                  className={`px-4 py-2 text-sm rounded transition-colors whitespace-nowrap ${
                    activeTab === tab.toLowerCase()
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {activeTab === "overview" ? (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {scoreCards.map((sc) => (
                    <div key={sc.label} className="bg-muted/50 rounded-lg p-4 text-center">
                      <p className="text-[11px] uppercase tracking-widest text-muted-foreground mb-1">{sc.label}</p>
                      <p className="font-mono text-2xl font-bold text-foreground">{sc.value}%</p>
                    </div>
                  ))}
                </div>
                <TrendChart data={s.weeklyTrend} />
                <AIInsightPanel
                  content="Your communication improved 12% over last 3 interviews. Technical depth in system design remains your biggest gap. Focus there this week."
                />
              </div>
            ) : (
              <div className="flex items-center justify-center h-48 text-muted-foreground text-sm">
                Data loads here from {activeTab} API
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ProfilePage;
