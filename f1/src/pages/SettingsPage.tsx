import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/axios";
import { toast } from "sonner";
import { Settings, Save } from "lucide-react";

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({
    name: "",
    department: "",
    batch_year: "",
    backlogs: 0,
    attendance_percent: 100,
    projects_count: 0,
    certifications_count: 0
  });

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get("/student/profile");
        const p = res.data.profile;
        setProfile({
          name: p.name || "",
          department: p.department || "",
          batch_year: p.batch_year || "",
          backlogs: p.backlogs || 0,
          attendance_percent: p.attendance_percent || 100,
          projects_count: p.projects_count || 0,
          certifications_count: p.certifications_count || 0
        });
      } catch (err) {
        // Handled globally
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put("/student/profile", profile);
      // Recalculate AI analysis as profile affects ML logic
      await api.post("/ai/analyze");
      toast.success("Profile saved and AI cache manually invalidated.");
    } catch (err) {
      toast.error("Failed to update settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <DashboardLayout title="Settings"><p>Loading profile...</p></DashboardLayout>;

  return (
    <DashboardLayout title="Settings">
      <div className="max-w-3xl mx-auto bg-card border border-border rounded-lg p-6">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border/50">
          <Settings className="text-primary w-6 h-6" />
          <div>
            <h2 className="text-xl font-bold">Academic Profile & Settings</h2>
            <p className="text-sm text-muted-foreground">Adjusting these values directly impacts your AI-generated Gap report.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Name</label>
              <input type="text" className="w-full bg-muted/50 border border-border rounded-md p-2" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Department</label>
              <input type="text" className="w-full bg-muted/50 border border-border rounded-md p-2" value={profile.department} onChange={e => setProfile({...profile, department: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Batch Year</label>
              <input type="number" className="w-full bg-muted/50 border border-border rounded-md p-2" value={profile.batch_year} onChange={e => setProfile({...profile, batch_year: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Active Backlogs</label>
              <input type="number" className="w-full bg-muted/50 border border-border rounded-md p-2" value={profile.backlogs} onChange={e => setProfile({...profile, backlogs: Number(e.target.value)})} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Attendance %</label>
              <input type="number" step="0.1" className="w-full bg-muted/50 border border-border rounded-md p-2" value={profile.attendance_percent} onChange={e => setProfile({...profile, attendance_percent: Number(e.target.value)})} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Projects Built</label>
              <input type="number" className="w-full bg-muted/50 border border-border rounded-md p-2" value={profile.projects_count} onChange={e => setProfile({...profile, projects_count: Number(e.target.value)})} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Certifications</label>
              <input type="number" className="w-full bg-muted/50 border border-border rounded-md p-2" value={profile.certifications_count} onChange={e => setProfile({...profile, certifications_count: Number(e.target.value)})} />
            </div>
          </div>

          <div className="pt-6 border-t border-border/50 flex justify-end">
            <Button type="submit" disabled={saving} className="flex items-center gap-2">
              <Save className="w-4 h-4" />
              {saving ? "Saving..." : "Save Settings"}
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
