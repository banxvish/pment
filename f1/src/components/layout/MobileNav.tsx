import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, User, Megaphone, GraduationCap, Settings } from "lucide-react";

const tabs = [
  { url: "/student/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { url: "/student/profile", icon: User, label: "Profile" },
  { url: "/student/tests", icon: GraduationCap, label: "Tests" },
  { url: "/student/announcements", icon: Megaphone, label: "Announcements" },
  { url: "/student/settings", icon: Settings, label: "More" },
];

const MobileNav = () => {
  const location = useLocation();
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-card border-t border-border flex items-center justify-around h-14">
      {tabs.map((tab) => {
        const active = location.pathname === tab.url;
        return (
          <Link
            key={tab.url}
            to={tab.url}
            className={`flex flex-col items-center gap-0.5 py-1 px-2 text-xs ${
              active ? "text-primary" : "text-muted-foreground"
            }`}
          >
            <tab.icon className="w-5 h-5" />
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};

export default MobileNav;
