
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart, PieChart, Activity, Users, FileText, AlertTriangle, TrendingUp, Map } from "lucide-react";
import { BarChart as RechartBarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart as RechartPieChart, Pie, Cell, Legend } from "recharts";

// Demo data
const crimesByType = [
  { name: "Theft", value: 45 },
  { name: "Assault", value: 28 },
  { name: "Fraud", value: 35 },
  { name: "Vandalism", value: 22 },
  { name: "Drug Offenses", value: 18 },
];

const crimesByMonth = [
  { month: "Jan", count: 12 },
  { month: "Feb", count: 19 },
  { month: "Mar", count: 15 },
  { month: "Apr", count: 22 },
  { month: "May", count: 28 },
  { month: "Jun", count: 25 },
];

const COLORS = ["#F97316", "#FB923C", "#FD8A4B", "#F95738", "#E85D04"];

const statCards = [
  {
    title: "Total Cases",
    value: "2,845",
    change: "+12%",
    trend: "up",
    icon: <FileText className="h-5 w-5 text-crime-orange" />,
  },
  {
    title: "Active Investigations",
    value: "183",
    change: "+5%",
    trend: "up", 
    icon: <AlertTriangle className="h-5 w-5 text-crime-orange" />,
  },
  {
    title: "Registered Personnel",
    value: "124",
    change: "+3%",
    trend: "up",
    icon: <Users className="h-5 w-5 text-crime-orange" />,
  },
  {
    title: "Locations",
    value: "78",
    change: "+8%",
    trend: "up",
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
                  <div className="flex items-center mt-1">
                    {card.trend === "up" ? (
                      <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                    ) : (
                      <Activity className="h-4 w-4 text-red-500 mr-1" />
                    )}
                    <span className={card.trend === "up" ? "text-green-500 text-xs" : "text-red-500 text-xs"}>
                      {card.change} from last month
                    </span>
                  </div>
                </div>
                <div className="rounded-full p-3 bg-muted">{card.icon}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-crime-dark border-muted">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-crime-light">Crime Statistics</CardTitle>
                <CardDescription>Distribution of cases by crime type</CardDescription>
              </div>
              <PieChart className="h-5 w-5 text-crime-orange" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <RechartPieChart>
                  <Pie
                    data={crimesByType}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="value"
                    label={({name, percent}) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {crimesByType.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value) => [`${value} cases`, 'Count']}
                    contentStyle={{ backgroundColor: '#111', borderColor: '#333' }}
                  />
                  <Legend layout="horizontal" verticalAlign="bottom" align="center" />
                </RechartPieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-crime-dark border-muted">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-crime-light">Monthly Trends</CardTitle>
                <CardDescription>Number of reported cases per month</CardDescription>
              </div>
              <BarChart className="h-5 w-5 text-crime-orange" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <RechartBarChart data={crimesByMonth}>
                  <XAxis dataKey="month" stroke="#666" />
                  <YAxis stroke="#666" />
                  <Tooltip 
                    formatter={(value) => [`${value} cases`, 'Count']}
                    contentStyle={{ backgroundColor: '#111', borderColor: '#333' }}
                  />
                  <Bar dataKey="count" fill="#F97316" radius={[4, 4, 0, 0]} />
                </RechartBarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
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
                  <Activity className="h-4 w-4 text-crime-orange" />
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
