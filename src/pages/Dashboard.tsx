
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, AlertTriangle, Users, Map } from "lucide-react";

// Simple stat cards data
const statCards = [
  {
    title: "Total Cases",
    value: "2,845",
    icon: <FileText className="h-5 w-5 text-crime-orange" />,
  },
  {
    title: "Active Investigations",
    value: "183",
    icon: <AlertTriangle className="h-5 w-5 text-crime-orange" />,
  },
  {
    title: "Registered Personnel",
    value: "124",
    icon: <Users className="h-5 w-5 text-crime-orange" />,
  },
  {
    title: "Locations",
    value: "78",
    icon: <Map className="h-5 w-5 text-crime-orange" />,
  },
];

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-crime-light">Dashboard</h1>
          <p className="text-muted-foreground">Welcome to the Crime Database Management System</p>
        </div>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full md:w-auto">
          <TabsList className="bg-muted">
            <TabsTrigger value="overview" className="data-[state=active]:bg-crime-orange data-[state=active]:text-white">
              Overview
            </TabsTrigger>
            <TabsTrigger value="analytics" className="data-[state=active]:bg-crime-orange data-[state=active]:text-white">
              Analytics
            </TabsTrigger>
            <TabsTrigger value="reports" className="data-[state=active]:bg-crime-orange data-[state=active]:text-white">
              Reports
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, index) => (
          <Card key={index} className="bg-crime-dark border-muted">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
                  <h3 className="text-2xl font-bold text-crime-light mt-1">{card.value}</h3>
                </div>
                <div className="rounded-full p-3 bg-muted">{card.icon}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-crime-dark border-muted">
        <CardHeader>
          <CardTitle className="text-crime-light">Recent Activities</CardTitle>
          <CardDescription>Latest updates from the database</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((_, i) => (
              <div key={i} className="flex items-start gap-4 pb-4 border-b border-muted last:border-0 last:pb-0">
                <div className="rounded-full p-2 bg-muted">
                  <FileText className="h-4 w-4 text-crime-orange" />
                </div>
                <div>
                  <p className="text-sm font-medium text-crime-light">
                    {["Case #4582 was updated", "New evidence added to Case #1290", "Officer Johnson assigned to Case #3856", "Location data updated for Case #2105", "New suspect added to Case #4398"][i]}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {["2 hours ago", "5 hours ago", "Yesterday at 15:30", "Yesterday at 12:15", "2 days ago"][i]}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
