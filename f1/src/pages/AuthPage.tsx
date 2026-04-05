import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/axios";
import { toast } from "sonner";
import { Brain } from "lucide-react";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    const userStr = localStorage.getItem("user");
    const token = localStorage.getItem("token");
    if (userStr && token) {
      try {
        const parsed = JSON.parse(userStr);
        if (parsed?.role) {
          navigate(`/${parsed.role}/dashboard`);
          return;
        }
      } catch (e) {}
    }
    // Automatically cleanse corrupted state upon landing here
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }, [navigate]);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-[400px]">
        {/* Brand */}
        <div className="flex flex-col items-center justify-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-4 border border-primary/20">
            <Brain size={24} />
          </div>
          <h2 className="text-2xl font-bold tracking-tight">PlacePrep AI</h2>
          <p className="text-muted-foreground text-sm mt-1">
            {isLogin ? "Welcome back." : "Create your account."}
          </p>
        </div>

        {/* Card */}
        <div className="bg-card border border-border rounded-xl p-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-blue-500" />
          
          <form 
            onSubmit={async (e) => {
              e.preventDefault();
              setLoading(true);
              const data = new FormData(e.currentTarget);
              const payload = Object.fromEntries(data.entries());

              try {
                if (isLogin) {
                  const res = await api.post("/auth/login", payload);
                  localStorage.setItem("token", res.data.token);
                  localStorage.setItem("user", JSON.stringify(res.data.user));
                  toast.success("Login successful");
                  navigate(`/${res.data.user.role}/dashboard`);
                } else {
                  const res = await api.post("/auth/register", payload);
                  localStorage.setItem("token", res.data.token);
                  localStorage.setItem("user", JSON.stringify(res.data.user));
                  toast.success("Account created successfully");
                  navigate(`/${res.data.user.role}/dashboard`);
                }
              } catch (err: any) {
                // error handled in axios interceptor globally (via toast)
                console.error("Auth flow error", err);
              } finally {
                setLoading(false);
              }
            }}
            className="flex flex-col gap-4"
          >
            {!isLogin && (
              <>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium">Name</label>
                  <input required name="name" type="text" data-testid="name-input" className="h-10 bg-muted/50 border border-border rounded-md px-3 text-sm focus:outline-none focus:border-primary transition-colors" placeholder="John Doe" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium">Role</label>
                  <select required name="role" data-testid="role-select" className="h-10 bg-muted/50 border border-border rounded-md px-3 text-sm focus:outline-none focus:border-primary transition-colors text-foreground">
                    <option value="student">Student</option>
                    <option value="tpo">TPO</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                   <label className="text-sm font-medium">Department</label>
                   <input name="department" type="text" className="h-10 bg-muted/50 border border-border rounded-md px-3 text-sm focus:outline-none focus:border-primary transition-colors" placeholder="CSE" />
                </div>
                <div className="flex flex-col gap-1.5">
                   <label className="text-sm font-medium">Roll No</label>
                   <input name="rollNo" type="text" className="h-10 bg-muted/50 border border-border rounded-md px-3 text-sm focus:outline-none focus:border-primary transition-colors" placeholder="2025CS10" />
                </div>
                <div className="flex flex-col gap-1.5">
                   <label className="text-sm font-medium">Batch Year</label>
                   <input name="batch_year" type="number" className="h-10 bg-muted/50 border border-border rounded-md px-3 text-sm focus:outline-none focus:border-primary transition-colors" placeholder="2025" />
                </div>
              </>
            )}

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium">Email address</label>
              <input required name="email" type="email" data-testid="email-input" className="h-10 bg-muted/50 border border-border rounded-md px-3 text-sm focus:outline-none focus:border-primary transition-colors" placeholder="name@example.com" />
            </div>

            <div className="flex flex-col gap-1.5 mb-2">
              <label className="text-sm font-medium">Password</label>
              <input required name="password" type="password" data-testid="password-input" className="h-10 bg-muted/50 border border-border rounded-md px-3 text-sm focus:outline-none focus:border-primary transition-colors" placeholder="••••••••" />
            </div>

            <Button type="submit" disabled={loading} data-testid={isLogin ? "login-button" : "signup-button"} className="w-full h-11 font-semibold">
              {loading ? "Processing..." : (isLogin ? "Sign In" : "Sign Up")}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm border-t border-border/50 pt-6">
            <span className="text-muted-foreground mr-1">
              {isLogin ? "Don't have an account?" : "Already have an account?"}
            </span>
            <button
              type="button"
              data-testid="auth-toggle"
              onClick={() => setIsLogin(!isLogin)}
              className="text-primary hover:underline font-medium focus:outline-none"
            >
              {isLogin ? "Sign up" : "Sign in"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
