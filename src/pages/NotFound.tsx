
import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Home } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-crime-black p-4">
      <div className="text-center max-w-lg">
        <div className="flex justify-center mb-6">
          <div className="w-24 h-24 rounded-full flex items-center justify-center bg-crime-dark">
            <AlertTriangle className="h-12 w-12 text-crime-orange" />
          </div>
        </div>
        <h1 className="text-6xl font-bold mb-4 text-crime-orange">404</h1>
        <p className="text-xl text-crime-light mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Button asChild className="bg-crime-orange hover:bg-crime-orange-dark text-white">
          <Link to="/">
            <Home className="mr-2 h-4 w-4" />
            Return to Dashboard
          </Link>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
