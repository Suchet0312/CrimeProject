
import { useState } from "react";
import { NavLink } from "react-router-dom";
import { 
  ChevronLeft, 
  Database, 
  FileText, 
  Home, 
  Search, 
  Settings, 
  Shield, 
  Users,
  Menu,
  LogOut,
  User,
  FileSearch,
  BarChart
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

interface SidebarProps {
  isMobile: boolean;
}

export function Sidebar({ isMobile }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(isMobile);
  const { signOut } = useAuth();

  const toggleSidebar = () => {
    setCollapsed(!collapsed);
  };

  const navItems = [
    { name: "Dashboard", path: "/dashboard", icon: <Home className="h-5 w-5" /> },
    { name: "Crime Records", path: "/records", icon: <FileText className="h-5 w-5" /> },
    { name: "Criminals", path: "/criminals", icon: <User className="h-5 w-5" /> },
    { name: "FIR Management", path: "/fir", icon: <FileSearch className="h-5 w-5" /> },
    { name: "Investigations", path: "/investigations", icon: <BarChart className="h-5 w-5" /> },
    { name: "Personnel", path: "/personnel", icon: <Users className="h-5 w-5" /> },
    { name: "Evidence", path: "/evidence", icon: <Shield className="h-5 w-5" /> },
    { name: "Search & Query", path: "/search", icon: <Search className="h-5 w-5" /> },
    { name: "Database Admin", path: "/admin", icon: <Database className="h-5 w-5" /> },
    { name: "Settings", path: "/settings", icon: <Settings className="h-5 w-5" /> },
  ];

  return (
    <aside 
      className={cn(
        "h-screen bg-crime-black border-r border-muted flex flex-col transition-all duration-300 ease-in-out fixed lg:relative z-30",
        collapsed ? "w-16" : "w-64"
      )}
    >
      <div className="flex items-center justify-between p-4 border-b border-muted">
        {!collapsed && (
          <h1 className="text-xl font-bold text-crime-orange truncate">CrimeDB</h1>
        )}
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={toggleSidebar}
          className="text-crime-orange hover:bg-muted hover:text-crime-orange-light ml-auto"
        >
          {collapsed ? <Menu className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
        </Button>
      </div>

      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-1 px-2">
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) => cn(
                  "flex items-center px-3 py-2 rounded-md transition-colors",
                  "hover:bg-muted group",
                  isActive ? "bg-muted text-crime-orange" : "text-foreground",
                )}
              >
                <span className="text-crime-orange group-hover:text-crime-orange-light">{item.icon}</span>
                {!collapsed && <span className="ml-3">{item.name}</span>}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-muted">
        <Button 
          variant="ghost" 
          onClick={() => signOut()}
          className={cn(
            "flex items-center w-full rounded-md hover:bg-muted text-foreground",
            "hover:text-crime-orange"
          )}
        >
          <LogOut className="h-5 w-5 text-crime-orange" />
          {!collapsed && <span className="ml-3">Logout</span>}
        </Button>
      </div>
    </aside>
  );
}
