
import { useState, useEffect } from "react";
import { Outlet, Navigate } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { useAuth } from "@/contexts/AuthContext";
import { useIsMobile } from "@/hooks/use-mobile";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

export function MainLayout() {
  const { isAuthenticated, loading } = useAuth();
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);

  useEffect(() => {
    setSidebarOpen(!isMobile);
  }, [isMobile]);

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-crime-black">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-crime-orange border-t-transparent"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex h-screen bg-crime-black overflow-hidden">
      {/* Sidebar for larger screens */}
      {sidebarOpen && <Sidebar isMobile={isMobile} />}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="bg-crime-black border-b border-muted h-16 flex items-center px-4">
          {isMobile && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="mr-4 text-crime-orange hover:bg-muted hover:text-crime-orange-light"
            >
              <Menu className="h-5 w-5" />
            </Button>
          )}
          <h1 className="text-xl font-bold text-crime-orange">Crime Database Management System</h1>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto bg-crime-dark p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
