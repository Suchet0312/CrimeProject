
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Database, ShieldAlert, Settings } from "lucide-react";

const Admin = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-crime-light">Database Administration</h1>
        <p className="text-muted-foreground">Manage database settings and configurations</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card className="bg-crime-dark border-muted">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-crime-light">
              <Database className="h-5 w-5 text-crime-orange" />
              Database Management
            </CardTitle>
            <CardDescription>Manage database structure and performance</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Configure database connections, optimize queries, and manage table structures.
            </p>
          </CardContent>
        </Card>

        <Card className="bg-crime-dark border-muted">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-crime-light">
              <ShieldAlert className="h-5 w-5 text-crime-orange" />
              Security Settings
            </CardTitle>
            <CardDescription>Manage access control and permissions</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Configure user roles, access permissions, and security policies.
            </p>
          </CardContent>
        </Card>

        <Card className="bg-crime-dark border-muted">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-crime-light">
              <Settings className="h-5 w-5 text-crime-orange" />
              System Configuration
            </CardTitle>
            <CardDescription>Manage system-wide settings</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Configure application behaviors, notification settings, and global parameters.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Admin;
