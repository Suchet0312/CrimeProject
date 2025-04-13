
import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const Index = () => {
  const { isAuthenticated } = useAuth();

  // If user is authenticated, redirect to dashboard
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-crime-black flex flex-col">
      {/* Header */}
      <header className="p-5 border-b border-muted">
        <h1 className="text-xl font-medium text-crime-light">Crime Database System</h1>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-crime-dark rounded-md border border-muted p-8 space-y-6">
          <div className="space-y-2 text-left">
            <h2 className="text-2xl font-medium text-crime-light">Law Enforcement Database</h2>
            <p className="text-muted-foreground text-sm">
              Secure access to criminal records, case management, and investigation tracking.
            </p>
          </div>
          
          <div className="space-y-3 pt-2">
            <Link to="/login">
              <Button className="w-full bg-crime-orange hover:bg-crime-orange-dark text-white">
                Login
              </Button>
            </Link>
            <Link to="/register">
              <Button variant="outline" className="w-full border-crime-orange text-crime-orange hover:bg-crime-orange/10">
                Register
              </Button>
            </Link>
            <div className="text-xs text-center mt-4 text-muted-foreground">
              <p>Features include Criminal Records, FIR Management, Investigations, and Database Triggers</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 border-t border-muted text-center">
        <p className="text-xs text-muted-foreground">© 2025 Crime Database Management System</p>
      </footer>
    </div>
  );
};

export default Index;
