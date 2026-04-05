import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/axios";
import { toast } from "sonner";
import { FileText, CheckCircle2 } from "lucide-react";

export default function ResumePage() {
  const [resumeText, setResumeText] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const handleSubmit = async () => {
    if (resumeText.trim().length < 50) {
      toast.error("Resume text is too incredibly short to analyze.");
      return;
    }

    setLoading(true);

    // Simple keyword ATS Parser mimic
    const keywords = ["react", "node", "sql", "python", "javascript", "developed", "architected", "api", "database", "data", "machine learning"];
    const textLower = resumeText.toLowerCase();
    
    let hitCount = 0;
    keywords.forEach(kw => {
      if (textLower.includes(kw)) hitCount++;
    });

    // Score based on density of keywords and length
    let baseScore = Math.min((textLower.split(" ").length / 300) * 50, 50); // Up to 50 pts for good length
    let kwScore = Math.min((hitCount / 6) * 50, 50); // Up to 50 pts for keywords
    
    const finalScore = Math.round(baseScore + kwScore);
    setScore(finalScore);

    try {
      await api.post("/student/scores", {
        type: "resume",
        score: finalScore,
      });
      await api.post("/ai/analyze");

      setSubmitted(true);
      toast.success("Resume parsed and ATS score updated.");
    } catch (err) {
      // Handled by axios
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <DashboardLayout title="Resume ATS Analyzer">
        <div className="flex flex-col items-center justify-center p-12 bg-card rounded-lg border border-border text-center">
          <CheckCircle2 className="w-16 h-16 text-success mb-4" />
          <h2 className="text-2xl font-bold mb-2">Resume Parsed Successfully</h2>
          <p className="text-muted-foreground mb-6">
            Your ATS Match Score is {score}%. The PlacePrep AI pipeline has recalculated your readiness metrics successfully.
          </p>
          <Button onClick={() => window.location.href = '/student/dashboard'} variant="outline">
            Return to Dashboard
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Resume ATS Analyzer">
      <div className="max-w-3xl mx-auto bg-card border border-border rounded-lg p-6">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border/50">
          <FileText className="text-primary w-6 h-6" />
          <div>
            <h2 className="text-xl font-bold">Paste Resume Context</h2>
            <p className="text-sm text-muted-foreground">The AI ATS scanner will look for critical action verbs, length, and technical keywords.</p>
          </div>
        </div>

        <div className="space-y-4">
          <textarea
            rows={14}
            placeholder="Paste the pure text of your resume here..."
            className="w-full bg-muted/50 border border-border rounded-md p-4 text-sm focus:outline-none focus:border-primary transition-colors resize-y leading-relaxed"
            onChange={(e) => setResumeText(e.target.value)}
            value={resumeText}
          />
        </div>

        <div className="mt-8 pt-6 border-t border-border/50 flex justify-end">
          <Button onClick={handleSubmit} disabled={loading} size="lg" className="w-40 font-semibold h-11">
            {loading ? "Scanning..." : "Analyze ATS"}
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
}
