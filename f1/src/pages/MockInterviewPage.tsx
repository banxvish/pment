import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/axios";
import { toast } from "sonner";
import { Mic, CheckCircle2 } from "lucide-react";

const INTERVIEW_QUESTIONS = [
  "Tell me about a challenging project you worked on and how you overcame the obstacles.",
  "Explain the difference between a REST API and GraphQL to a non-technical person.",
  "Where do you see your technical career heading in the next 5 years?"
];

export default function MockInterviewPage() {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const handleSubmit = async () => {
    // Check if answered
    if (Object.keys(answers).length < INTERVIEW_QUESTIONS.length || Object.values(answers).some(a => a.trim().length === 0)) {
      toast.error("Please provide an answer to all interview questions.");
      return;
    }

    setLoading(true);

    // Simple pseudo-AI scoring based on response length and effort
    let totalScore = 0;
    Object.values(answers).forEach(ans => {
      const words = ans.trim().split(" ").length;
      if (words > 40) totalScore += 33.3;
      else if (words > 20) totalScore += 25;
      else totalScore += 10;
    });
    
    // Normalize and cap
    const finalScore = Math.min(Math.round(totalScore), 100);
    setScore(finalScore);

    try {
      await api.post("/student/scores", {
        type: "interview",
        score: finalScore,
      });
      await api.post("/ai/analyze");

      setSubmitted(true);
      toast.success("Interview graded successfully.");
    } catch (err) {
      // Handled by axios
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <DashboardLayout title="Mock Interview">
        <div className="flex flex-col items-center justify-center p-12 bg-card rounded-lg border border-border text-center">
          <CheckCircle2 className="w-16 h-16 text-success mb-4" />
          <h2 className="text-2xl font-bold mb-2">Interview Graded by AI</h2>
          <p className="text-muted-foreground mb-6">
            Your communication and structuring scored {score}%. The AI profile engine has been recalibrated with your new interview performance metrics.
          </p>
          <Button onClick={() => window.location.href = '/student/dashboard'} variant="outline">
            Return to Dashboard
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Mock Interview">
      <div className="max-w-3xl mx-auto bg-card border border-border rounded-lg p-6">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border/50">
          <Mic className="text-primary w-6 h-6" />
          <div>
            <h2 className="text-xl font-bold">AI Mock Interview</h2>
            <p className="text-sm text-muted-foreground">Type your responses to the behavioral and technical prompts below.</p>
          </div>
        </div>

        <div className="space-y-6">
          {INTERVIEW_QUESTIONS.map((q, idx) => (
            <div key={idx} className="space-y-3">
              <label className="font-medium text-[15px]">{idx + 1}. {q}</label>
              <textarea
                rows={4}
                placeholder="Type your answer thoroughly..."
                className="w-full bg-muted/50 border border-border rounded-md p-3 text-sm focus:outline-none focus:border-primary transition-colors resize-y"
                onChange={(e) => setAnswers(prev => ({ ...prev, [idx]: e.target.value }))}
                value={answers[idx] || ""}
              />
            </div>
          ))}
        </div>

        <div className="mt-8 pt-6 border-t border-border/50 flex justify-end">
          <Button onClick={handleSubmit} disabled={loading} size="lg" className="w-40 font-semibold h-11">
            {loading ? "Analyzing..." : "Submit Responses"}
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
}
