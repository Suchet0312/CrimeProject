
import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Shield, Database, FileText } from "lucide-react";
import { Link } from "react-router-dom";

const Index = () => {
  const { isAuthenticated } = useAuth();

  // If user is authenticated, redirect to dashboard
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-crime-black flex flex-col">
      {/* Hero Section */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-crime-dark rounded-lg p-8 shadow-lg max-w-3xl border border-muted">
          <Shield className="h-16 w-16 text-crime-orange mx-auto mb-6" />
          <h1 className="text-4xl font-bold mb-4 text-crime-light">Crime Database Management System</h1>
          <p className="text-xl text-muted-foreground mb-8">
            A comprehensive solution for law enforcement agencies to manage crime records,
            FIRs, and criminal databases efficiently.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/login">
              <Button size="lg" className="bg-crime-orange hover:bg-crime-orange-dark text-white">
                Login to System
              </Button>
            </Link>
            <Link to="/register">
              <Button size="lg" variant="outline" className="border-crime-orange text-crime-orange hover:bg-crime-orange/10">
                Register New Account
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="bg-crime-dark py-12 border-t border-muted">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-2xl font-semibold text-center mb-10 text-crime-light">Core Features</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-crime-black p-6 rounded-lg border border-muted">
              <Database className="h-10 w-10 text-crime-orange mb-4" />
              <h3 className="text-xl font-semibold mb-2 text-crime-light">Criminal Records</h3>
              <p className="text-muted-foreground">Comprehensive database of criminal profiles with complete history tracking.</p>
            </div>
            
            <div className="bg-crime-black p-6 rounded-lg border border-muted">
              <FileText className="h-10 w-10 text-crime-orange mb-4" />
              <h3 className="text-xl font-semibold mb-2 text-crime-light">FIR Management</h3>
              <p className="text-muted-foreground">Streamlined process for creating, tracking, and managing First Information Reports.</p>
            </div>
            
            <div className="bg-crime-black p-6 rounded-lg border border-muted">
              <Shield className="h-10 w-10 text-crime-orange mb-4" />
              <h3 className="text-xl font-semibold mb-2 text-crime-light">Investigation Tracking</h3>
              <p className="text-muted-foreground">Tools to monitor ongoing investigations, assign personnel, and document progress.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-crime-black py-6 border-t border-muted">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <p className="text-muted-foreground">© 2025 Crime Database Management System. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
