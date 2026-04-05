import { Link, Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Brain, Target, TrendingUp } from "lucide-react";

const LandingPage = () => {
  // If already logged in, redirect to auth which will then bump to correct dashboard
  const token = localStorage.getItem('token');
  if (token) return <Navigate to="/auth" />;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center">
      {/* Hero */}
      <main className="flex-1 w-full max-w-6xl px-6 py-24 flex flex-col items-center justify-center text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 text-primary rounded-full mb-8">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <span className="text-sm font-medium">PlacePrep AI is Live</span>
        </div>
        
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
          Master Your Placement <br className="hidden md:block" />
          <span className="text-primary">Readiness</span>
        </h1>
        
        <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mb-12">
          Track placement readiness. Improve with AI insights. Overcome skill gaps before they block your career.
        </p>

        <div className="flex gap-4 items-center">
          <Link to="/auth">
            <Button size="lg" data-testid="landing-get-started" className="font-semibold px-8 h-12">
              Get Started
            </Button>
          </Link>
          <Link to="/auth">
            <Button size="lg" variant="outline" className="font-semibold px-8 h-12 border-primary/20 hover:bg-primary/5">
              Login
            </Button>
          </Link>
        </div>
      </main>

      {/* Features */}
      <section className="w-full bg-muted/30 border-t border-border py-24">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 bg-card rounded-2xl border border-border">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-4">
              <Brain size={24} />
            </div>
            <h3 className="text-xl font-semibold mb-2">AI Gap Analysis</h3>
            <p className="text-muted-foreground leading-relaxed">
              Our ML model detects hidden skill deficiencies and generates proactive action plans.
            </p>
          </div>
          <div className="p-6 bg-card rounded-2xl border border-border">
            <div className="w-12 h-12 rounded-xl bg-[hsl(160,84%,39%)]/10 flex items-center justify-center text-[hsl(160,84%,39%)] mb-4">
              <Target size={24} />
            </div>
            <h3 className="text-xl font-semibold mb-2">Targeted Coaching</h3>
            <p className="text-muted-foreground leading-relaxed">
              Move beyond generic advice with tailored fixes targeted explicitly at your missing capabilities.
            </p>
          </div>
          <div className="p-6 bg-card rounded-2xl border border-border">
            <div className="w-12 h-12 rounded-xl bg-[hsl(0,84%,60%)]/10 flex items-center justify-center text-[hsl(0,84%,60%)] mb-4">
              <TrendingUp size={24} />
            </div>
            <h3 className="text-xl font-semibold mb-2">Batch Reporting</h3>
            <p className="text-muted-foreground leading-relaxed">
              TPOs can analyze entire cohorts instantly, identifying high-risk segments to plan targeted workshops.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full py-8 text-center text-muted-foreground border-t border-border bg-background">
        <p>&copy; {new Date().getFullYear()} PlacePrep AI. Built for university placement excellence.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
