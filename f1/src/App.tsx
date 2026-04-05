import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import StudentDashboard from "./pages/StudentDashboard";
import TPODashboard from "./pages/TPODashboard";
import ProfilePage from "./pages/ProfilePage";
import AnnouncementsPage from "./pages/AnnouncementsPage";
import TestsPage from "./pages/TestsPage";
import MockInterviewPage from "./pages/MockInterviewPage";
import ResumePage from "./pages/ResumePage";
import SettingsPage from "./pages/SettingsPage";
import NotFound from "./pages/NotFound";
import { ProtectedRoute } from "./components/layout/ProtectedRoute";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage />} />

          {/* Student Protected Routes */}
          <Route path="/student/*" element={
            <ProtectedRoute allowedRole="student">
              <Routes>
                <Route path="dashboard" element={<StudentDashboard />} />
                <Route path="profile" element={<ProfilePage />} />
                <Route path="announcements" element={<AnnouncementsPage />} />
                <Route path="tests" element={<TestsPage />} />
                <Route path="mock-interview" element={<MockInterviewPage />} />
                <Route path="resume" element={<ResumePage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Routes>
            </ProtectedRoute>
          } />

          {/* TPO Protected Routes */}
          <Route path="/tpo/*" element={
            <ProtectedRoute allowedRole="tpo">
              <Routes>
                <Route path="dashboard" element={<TPODashboard />} />
              </Routes>
            </ProtectedRoute>
          } />

          {/* Fallback */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
