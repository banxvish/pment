import DashboardLayout from "@/components/layout/DashboardLayout";
import { Hammer } from "lucide-react";
import { useLocation } from "react-router-dom";

const ComingSoonPage = () => {
  const location = useLocation();
  const pathParts = location.pathname.split("/");
  const currentPath = pathParts[pathParts.length - 1];
  const title = currentPath.split("-").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");

  return (
    <DashboardLayout title={title}>
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center px-4">
        <div className="bg-muted w-20 h-20 rounded-full flex items-center justify-center mb-6">
          <Hammer className="w-10 h-10 text-muted-foreground" />
        </div>
        <h2 className="text-2xl font-heading mb-2 text-foreground">Coming Soon</h2>
        <p className="text-muted-foreground max-w-md">
          This module is under development. We're working hard to bring you the best experience!
        </p>
      </div>
    </DashboardLayout>
  );
};

export default ComingSoonPage;
