import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/axios";
import { toast } from "sonner";
import { Brain, CheckCircle2 } from "lucide-react";

const QUIZ_QUESTIONS = [
  { q: "What is the time complexity of binary search?", options: ["O(1)", "O(n)", "O(log n)", "O(n^2)"], ans: 2 },
  { q: "Which data structure uses LIFO?", options: ["Queue", "Stack", "Tree", "Array"], ans: 1 },
  { q: "A train travels 60km in 1.5 hours. What is its speed?", options: ["40 km/h", "30 km/h", "50 km/h", "45 km/h"], ans: 0 },
  { q: "Which algorithm finds the shortest path in a weighted graph?", options: ["DFS", "BFS", "Dijkstra", "Kruskal"], ans: 2 },
  { q: "What is 15% of 200?", options: ["20", "25", "30", "35"], ans: 2 },
];

export default function TestsPage() {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const handleSubmit = async () => {
    if (Object.keys(answers).length < QUIZ_QUESTIONS.length) {
      toast.error("Please answer all questions before submitting.");
      return;
    }

    setLoading(true);
    let correct = 0;
    QUIZ_QUESTIONS.forEach((q, i) => {
      if (answers[i] === q.ans) correct++;
    });

    const finalScore = (correct / QUIZ_QUESTIONS.length) * 100;
    setScore(finalScore);

    try {
      // 1. Submit score to backend
      await api.post("/student/scores", {
        type: "dsa",  // using "dsa" for this demo
        score: finalScore,
        details: { totalQuestions: QUIZ_QUESTIONS.length, correctAnswers: correct }
      });

      // 2. Trigger fresh AI Analysis
      await api.post("/ai/analyze");

      setSubmitted(true);
      toast.success(`Test completed! Your readiness score and AI insights have been updated.`);
    } catch (err) {
      // error toast handled by axios
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <DashboardLayout title="Skill Assessments">
        <div className="flex flex-col items-center justify-center p-12 bg-card rounded-lg border border-border text-center">
          <CheckCircle2 className="w-16 h-16 text-success mb-4" />
          <h2 className="text-2xl font-bold mb-2">Test Completed Successfully!</h2>
          <p className="text-muted-foreground mb-6">You scored {score}% ({score / 20}/{QUIZ_QUESTIONS.length}). Your placement readiness profile has been updated by the AI engine.</p>
          <Button onClick={() => window.location.href = '/student/dashboard'} variant="outline">
            Return to Dashboard
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Skill Assessments">
      <div className="max-w-3xl mx-auto bg-card border border-border rounded-lg p-6">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border/50">
          <Brain className="text-primary w-6 h-6" />
          <div>
            <h2 className="text-xl font-bold">General Tech & Aptitude Quiz</h2>
            <p className="text-sm text-muted-foreground">Answer 5 questions. Scoring will automatically recalibrate your AI Readiness Profile.</p>
          </div>
        </div>

        <div className="space-y-8">
          {QUIZ_QUESTIONS.map((q, idx) => (
            <div key={idx} className="space-y-3">
              <p className="font-medium text-[15px]">{idx + 1}. {q.q}</p>
              <div className="flex flex-col gap-2">
                {q.options.map((opt, oIdx) => (
                  <label key={oIdx} className="flex items-center gap-3 p-3 rounded border border-border/50 hover:bg-muted/30 cursor-pointer transition-colors">
                    <input 
                      type="radio" 
                      name={`q-${idx}`} 
                      className="text-primary focus:ring-primary h-4 w-4"
                      onChange={() => setAnswers(prev => ({ ...prev, [idx]: oIdx }))}
                      checked={answers[idx] === oIdx}
                    />
                    <span className="text-sm">{opt}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 pt-6 border-t border-border/50 flex justify-end">
          <Button onClick={handleSubmit} disabled={loading} size="lg" className="w-40 font-semibold h-11">
            {loading ? "Processing..." : "Submit Test"}
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
}
