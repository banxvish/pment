import { useLocation, Link } from "react-router-dom";
import {
  LayoutDashboard, User, FileText, Mic, FileCheck, Megaphone, Settings, LogOut, GraduationCap, ChevronLeft
} from "lucide-react";
import { useState } from "react";

const navItems = [
  { title: "Dashboard", url: "/student/dashboard", icon: LayoutDashboard },
  { title: "My Profile", url: "/student/profile", icon: User },
  { title: "Tests", url: "/student/tests", icon: FileText },
  { title: "Mock Interview", url: "/student/mock-interview", icon: Mic },
  { title: "Resume", url: "/student/resume", icon: FileCheck },
  { title: "Announcements", url: "/student/announcements", icon: Megaphone },
  { title: "TPO Dashboard", url: "/tpo/dashboard", icon: GraduationCap },
  { title: "Settings", url: "/student/settings", icon: Settings },
];

interface AppSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const AppSidebar = ({ collapsed, onToggle }: AppSidebarProps) => {
  const location = useLocation();

  return (
    <aside
      className={`hidden md:flex flex-col fixed top-0 left-0 h-screen z-30 border-r border-border bg-card transition-all duration-300 ${
        collapsed ? "w-16" : "w-60"
      }`}
    >
      {/* Logo */}
      <div className="flex items-center gap-2 h-[60px] px-4 border-b border-border">
        <GraduationCap className="w-7 h-7 text-primary flex-shrink-0" />
        {!collapsed && <span className="font-heading text-lg text-foreground truncate">PlacePrep AI</span>}
        <button onClick={onToggle} className="ml-auto text-muted-foreground hover:text-foreground">
          <ChevronLeft className={`w-4 h-4 transition-transform ${collapsed ? "rotate-180" : ""}`} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 space-y-1 px-2 overflow-y-auto">
        {navItems.map((item) => {
          const active = location.pathname === item.url;
          return (
            <Link
              key={item.url}
              to={item.url}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors relative ${
                active
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {active && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r bg-primary shadow-[0_0_8px_hsl(217,91%,53%)]" />
              )}
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span>{item.title}</span>}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="border-t border-border p-3 flex items-center gap-2">
        <div className="w-8 h-8 rounded bg-primary/20 flex items-center justify-center text-primary text-xs font-bold flex-shrink-0">
          RK
        </div>
        {!collapsed && (
          <div className="flex-1 min-w-0">
            <p className="text-sm text-foreground truncate">Ravi Kumar</p>
            <p className="text-xs text-muted-foreground">CSE • 2025</p>
          </div>
        )}
        {!collapsed && (
          <button className="text-muted-foreground hover:text-destructive">
            <LogOut className="w-4 h-4" />
          </button>
        )}
      </div>
    </aside>
  );
};

export default AppSidebar;
