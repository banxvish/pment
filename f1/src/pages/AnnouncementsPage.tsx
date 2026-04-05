import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import AnnouncementCard from "@/components/shared/AnnouncementCard";
import { announcements } from "@/data/dummyData";

const filters = ["All", "Company Visits", "AI Alerts", "TPO Notices"];

const AnnouncementsPage = () => {
  const [activeFilter, setActiveFilter] = useState("All");

  const filtered = announcements.filter((a) => {
    if (activeFilter === "All") return true;
    if (activeFilter === "Company Visits") return a.type === "company";
    if (activeFilter === "AI Alerts") return a.type === "ai";
    return false;
  });

  return (
    <DashboardLayout title="Announcements">
      <div className="card-stagger" style={{ animationDelay: "0ms" }}>
        {/* Filter Tabs */}
        <div className="flex gap-1 mb-6 overflow-x-auto">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-4 py-2 text-sm rounded transition-colors whitespace-nowrap ${
                activeFilter === f
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {filtered.map((a, i) => (
            <div key={a.id} className="card-stagger" style={{ animationDelay: `${(i + 1) * 60}ms` }}>
              <AnnouncementCard type={a.type} title={a.title} body={a.body} timestamp={a.timestamp} />
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="text-center text-muted-foreground py-12 text-sm">No announcements in this category.</p>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AnnouncementsPage;
