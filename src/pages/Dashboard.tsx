
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, AlertTriangle, Users, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState({
    totalCases: '0',
    activeInvestigations: '0',
    registeredPersonnel: '0',
    pendingCases: '0'
  });
  const [recentActivities, setRecentActivities] = useState<{
    message: string;
    time: string;
    icon: React.ReactNode;
  }[]>([]);

  useEffect(() => {
    // Fetch stats from Supabase
    const fetchStats = async () => {
      try {
        // Get total cases
        const { count: crimesCount } = await supabase
          .from('crimes')
          .select('*', { count: 'exact', head: true });
          
        // Get active investigations - count only open or ongoing investigations
        const { count: activeInvestigationsCount } = await supabase
          .from('investigations')
          .select('*', { count: 'exact', head: true })
          .or('status.eq.open,status.eq.ongoing');
          
        // Get FIR count as registered personnel (as a placeholder)
        const { count: firCount } = await supabase
          .from('firs')
          .select('*', { count: 'exact', head: true });
          
        // Get pending cases - count FIRs with status Open or Under Investigation
        const { count: pendingCasesCount } = await supabase
          .from('firs')
          .select('*', { count: 'exact', head: true })
          .or('status.eq.Open,status.eq.Under Investigation');
          
        setStats({
          totalCases: crimesCount?.toString() || '0',
          activeInvestigations: activeInvestigationsCount?.toString() || '0',
          registeredPersonnel: firCount?.toString() || '0',
          pendingCases: pendingCasesCount?.toString() || '0'
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };

    // Fetch recent activities from audit_log
    const fetchRecentActivities = async () => {
      try {
        const { data, error } = await supabase
          .from('audit_log')
          .select('*')
          .order('changed_at', { ascending: false })
          .limit(5);
          
        if (error) throw error;
        
        if (data) {
          const activities = data.map(log => {
            let message = '';
            let icon = <FileText className="h-4 w-4 text-crime-orange" />;
            
            if (log.table_name === 'crimes') {
              message = `Case record was ${log.operation.toLowerCase()}`;
              icon = <FileText className="h-4 w-4 text-crime-orange" />;
            } else if (log.table_name === 'investigations') {
              message = `Investigation was ${log.operation.toLowerCase()}`;
              icon = <AlertTriangle className="h-4 w-4 text-crime-orange" />;
            } else if (log.table_name === 'criminals') {
              message = `Criminal record was ${log.operation.toLowerCase()}`;
              icon = <Users className="h-4 w-4 text-crime-orange" />;
            } else if (log.table_name === 'firs') {
              message = `FIR was ${log.operation.toLowerCase()}`;
              icon = <FileText className="h-4 w-4 text-crime-orange" />;
            } else {
              message = `${log.table_name} was ${log.operation.toLowerCase()}`;
            }
            
            // Format the time
            const date = new Date(log.changed_at);
            const now = new Date();
            const diffHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
            
            let formattedTime;
            if (diffHours < 1) {
              formattedTime = 'Just now';
            } else if (diffHours < 2) {
              formattedTime = '1 hour ago';
            } else if (diffHours < 24) {
              formattedTime = `${diffHours} hours ago`;
            } else if (diffHours < 48) {
              formattedTime = 'Yesterday';
            } else {
              formattedTime = date.toLocaleDateString();
            }
            
            return {
              message,
              time: formattedTime,
              icon
            };
          });
          
          setRecentActivities(activities);
        }
      } catch (error) {
        console.error('Error fetching recent activities:', error);
      }
    };

    fetchStats();
    fetchRecentActivities();

    // Set up subscription for real-time updates on crimes table
    const crimesSubscription = supabase
      .channel('public:crimes')
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public',
        table: 'crimes'
      }, () => fetchStats())
      .subscribe();

    // Set up subscription for real-time updates on investigations table
    const investigationsSubscription = supabase
      .channel('public:investigations')
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public',
        table: 'investigations'
      }, () => fetchStats())
      .subscribe();

    // Set up subscription for real-time updates on firs table
    const firsSubscription = supabase
      .channel('public:firs')
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public',
        table: 'firs'
      }, () => fetchStats())
      .subscribe();

    // Set up subscription for real-time updates on audit_log table
    const auditLogSubscription = supabase
      .channel('public:audit_log')
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public',
        table: 'audit_log'
      }, () => fetchRecentActivities())
      .subscribe();

    return () => {
      supabase.removeChannel(crimesSubscription);
      supabase.removeChannel(investigationsSubscription);
      supabase.removeChannel(firsSubscription);
      supabase.removeChannel(auditLogSubscription);
    };
  }, []);

  // Stat cards with real-time data
  const statCards = [
    {
      title: "Total Cases",
      value: stats.totalCases,
      icon: <FileText className="h-5 w-5 text-crime-orange" />,
    },
    {
      title: "Active Investigations",
      value: stats.activeInvestigations,
      icon: <AlertTriangle className="h-5 w-5 text-crime-orange" />,
    },
    {
      title: "Registered FIRs",
      value: stats.registeredPersonnel,
      icon: <Users className="h-5 w-5 text-crime-orange" />,
    },
    {
      title: "Pending Cases",
      value: stats.pendingCases,
      icon: <Clock className="h-5 w-5 text-crime-orange" />,
    },
  ];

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
            {recentActivities.length > 0 ? (
              recentActivities.map((activity, i) => (
                <div key={i} className="flex items-start gap-4 pb-4 border-b border-muted last:border-0 last:pb-0">
                  <div className="rounded-full p-2 bg-muted">
                    {activity.icon}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-crime-light">
                      {activity.message}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {activity.time}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-4 text-muted-foreground">
                No recent activities to display
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
