import { useState } from "react";
import AppSidebar from "./AppSidebar";
import Header from "./Header";
import MobileNav from "./MobileNav";

interface DashboardLayoutProps {
  title: string;
  children: React.ReactNode;
}

const DashboardLayout = ({ title, children }: DashboardLayoutProps) => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen flex">
      <AppSidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      <div className={`flex-1 flex flex-col transition-all duration-300 ${collapsed ? "md:ml-16" : "md:ml-60"}`}>
        <Header title={title} />
        <main className="flex-1 p-4 md:p-6 max-w-[1400px] w-full mx-auto pb-20 md:pb-6">
          {children}
        </main>
      </div>
      <MobileNav />
    </div>
  );
};

export default DashboardLayout;
