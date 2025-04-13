
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Shield, AlertTriangle, Clock, FileText, Database, DatabaseZap } from "lucide-react";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

// Type definitions for logs and FIRs
type AuditLog = {
  id: number;
  table_name: string;
  operation: string;
  changed_at: string;
  changed_by: string | null;
  changed_data: any;
};

type FIR = {
  firnumber: number;
  location: string;
  crimetype: string;
  reportedby: string;
  reporteddate: string;
  status: string;
  actions: string;
};

type Investigation = {
  casenumber: number;
  title: string;
  startdate: string;
  status: string;
  priority: string;
  notes: string;
  actions: string;
};

const Triggers = () => {
  const [isAddFIRDialogOpen, setIsAddFIRDialogOpen] = useState(false);
  const [newFIR, setNewFIR] = useState<Partial<FIR>>({
    location: "",
    crimetype: "",
    reportedby: "",
    reporteddate: new Date().toISOString().split('T')[0],
    status: "Open"
  });

  // Fetch audit logs
  const { data: auditLogs = [], isLoading: isLoadingLogs, refetch: refetchLogs } = useQuery({
    queryKey: ['audit_logs'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('audit_log')
        .select('*')
        .order('id', { ascending: false })
        .limit(10);
      
      if (error) {
        console.error("Error fetching audit logs:", error);
        toast.error("Failed to load audit logs");
        throw error;
      }
      
      return data || [];
    }
  });

  // Fetch FIRs
  const { data: firs = [], isLoading: isLoadingFIRs, refetch: refetchFIRs } = useQuery({
    queryKey: ['firs'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('firs')
        .select('*')
        .order('firnumber', { ascending: false });
      
      if (error) {
        console.error("Error fetching FIRs:", error);
        toast.error("Failed to load FIRs");
        throw error;
      }
      
      return data || [];
    }
  });

  // Fetch investigations
  const { data: investigations = [], isLoading: isLoadingInvestigations, refetch: refetchInvestigations } = useQuery({
    queryKey: ['investigations'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('investigations')
        .select('*')
        .order('casenumber', { ascending: false });
      
      if (error) {
        console.error("Error fetching investigations:", error);
        toast.error("Failed to load investigations");
        throw error;
      }
      
      return data || [];
    }
  });

  // Trigger demonstration: Create a new FIR
  const handleAddFIR = async () => {
    try {
      // Get the next FIR number
      const { data: maxFirData, error: maxFirError } = await supabase
        .from('firs')
        .select('firnumber')
        .order('firnumber', { ascending: false })
        .limit(1);
      
      if (maxFirError) throw maxFirError;
      
      const nextFirNumber = maxFirData && maxFirData.length > 0 ? maxFirData[0].firnumber + 1 : 1001;

      // First, create an investigation for this FIR to demonstrate the trigger
      const { error: invError } = await supabase
        .from('investigations')
        .insert({
          casenumber: nextFirNumber,
          title: `Investigation for ${newFIR.crimetype} at ${newFIR.location}`,
          startdate: new Date().toISOString().split('T')[0],
          status: "Pending", // This will be updated by the trigger to "Under Investigation"
          priority: "Medium",
          notes: `Initial investigation for case reported by ${newFIR.reportedby}`
        });
      
      if (invError) throw invError;

      // Now create the FIR which will trigger the status update
      const { error: firError } = await supabase
        .from('firs')
        .insert({
          firnumber: nextFirNumber,
          location: newFIR.location,
          crimetype: newFIR.crimetype,
          reportedby: newFIR.reportedby,
          reporteddate: newFIR.reporteddate,
          status: newFIR.status,
          actions: "Investigation initiated"
        });
      
      if (firError) throw firError;
      
      setIsAddFIRDialogOpen(false);
      toast.success("FIR filed successfully and trigger executed");
      
      // Refetch data to show the trigger effect
      setTimeout(() => {
        refetchFIRs();
        refetchInvestigations();
        refetchLogs();
      }, 1000);
      
    } catch (error) {
      console.error("Error creating FIR:", error);
      toast.error("Failed to file FIR: " + (error as any).message);
    }
  };

  // SQL Trigger definitions from the project
  const triggerDefinitions = [
    {
      name: "FIR Status Trigger",
      description: "Automatically updates investigation status to 'Under Investigation' when a FIR is filed",
      code: `
CREATE OR REPLACE FUNCTION update_investigation_status()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if there's an associated investigation for this FIR
  UPDATE investigations
  SET status = 'Under Investigation'
  WHERE casenumber = NEW.firnumber;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER fir_status_trigger
AFTER INSERT ON firs
FOR EACH ROW
EXECUTE FUNCTION update_investigation_status();
      `,
      icon: <Shield className="h-5 w-5 text-crime-orange" />,
    },
    {
      name: "Crime Status Log Trigger",
      description: "Automatically logs changes to the crime status",
      code: `
CREATE OR REPLACE FUNCTION log_crime_status_change()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.status <> NEW.status THEN
    INSERT INTO crime_status_logs (crime_id, old_status, new_status, changed_at, changed_by)
    VALUES (NEW.caseid, OLD.status, NEW.status, NOW(), current_user);
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
      `,
      icon: <FileText className="h-5 w-5 text-crime-orange" />,
    },
    {
      name: "Timestamp Update Trigger",
      description: "Automatically updates the 'last_updated' timestamp on any table",
      code: `
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.last_updated = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
      `,
      icon: <Clock className="h-5 w-5 text-crime-orange" />,
    }
  ];

  const isLoading = isLoadingLogs || isLoadingFIRs || isLoadingInvestigations;

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-crime-orange border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-crime-light">Database Triggers</h1>
        <p className="text-muted-foreground">View and test database triggers in the application</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trigger Definitions */}
        <Card className="bg-crime-dark border-muted">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-crime-light">
              <DatabaseZap className="h-5 w-5 text-crime-orange" />
              SQL Triggers
            </CardTitle>
            <CardDescription>
              Database triggers that automate actions in the system
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              {triggerDefinitions.map((trigger, index) => (
                <AccordionItem key={index} value={`trigger-${index}`}>
                  <AccordionTrigger className="flex items-center gap-2 text-crime-light hover:text-crime-orange">
                    {trigger.icon}
                    <span>{trigger.name}</span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-3">
                      <p className="text-muted-foreground">{trigger.description}</p>
                      <div className="bg-black p-3 rounded-md overflow-x-auto">
                        <pre className="text-xs text-gray-400">
                          <code>{trigger.code}</code>
                        </pre>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>

        {/* Trigger Testing */}
        <Card className="bg-crime-dark border-muted">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-crime-light">
              <AlertTriangle className="h-5 w-5 text-crime-orange" />
              Test Triggers
            </CardTitle>
            <CardDescription>
              Demonstrate database triggers by performing actions
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-crime-light">FIR Status Trigger</h3>
              <p className="text-xs text-muted-foreground">
                Create a new FIR to trigger the automatic update of investigation status
              </p>
              <Button 
                onClick={() => setIsAddFIRDialogOpen(true)}
                className="w-full sm:w-auto bg-crime-orange hover:bg-crime-orange-dark text-white"
              >
                File New FIR
              </Button>
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-crime-light">Latest Audit Logs</h3>
              <div className="border border-muted rounded-md overflow-hidden">
                <Table>
                  <TableHeader className="bg-muted">
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Table</TableHead>
                      <TableHead>Operation</TableHead>
                      <TableHead>Timestamp</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {auditLogs.length > 0 ? (
                      auditLogs.map((log: AuditLog) => (
                        <TableRow key={log.id} className="hover:bg-muted/50">
                          <TableCell className="font-medium">{log.id}</TableCell>
                          <TableCell>{log.table_name}</TableCell>
                          <TableCell>{log.operation}</TableCell>
                          <TableCell>{new Date(log.changed_at).toLocaleString()}</TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={4} className="h-24 text-center">
                          No audit logs found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Display Investigation Results */}
      <Card className="bg-crime-dark border-muted">
        <CardHeader>
          <CardTitle className="text-crime-light flex items-center gap-2">
            <Database className="h-5 w-5 text-crime-orange" />
            Trigger Results
          </CardTitle>
          <CardDescription>
            View the effects of database triggers on related data
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-crime-light">Recent FIRs</h3>
              <div className="border border-muted rounded-md overflow-x-auto">
                <Table>
                  <TableHeader className="bg-muted">
                    <TableRow>
                      <TableHead>FIR #</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {firs.slice(0, 5).map((fir: FIR) => (
                      <TableRow key={fir.firnumber} className="hover:bg-muted/50">
                        <TableCell className="font-medium">{fir.firnumber}</TableCell>
                        <TableCell>{fir.crimetype}</TableCell>
                        <TableCell>{fir.status}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-crime-light">Linked Investigations</h3>
              <div className="border border-muted rounded-md overflow-x-auto">
                <Table>
                  <TableHeader className="bg-muted">
                    <TableRow>
                      <TableHead>Case #</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {investigations.slice(0, 5).map((investigation: Investigation) => (
                      <TableRow key={investigation.casenumber} className="hover:bg-muted/50">
                        <TableCell className="font-medium">{investigation.casenumber}</TableCell>
                        <TableCell>{investigation.title}</TableCell>
                        <TableCell className={investigation.status === "Under Investigation" ? "text-crime-orange font-medium" : ""}>
                          {investigation.status}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Add FIR Dialog */}
      <Dialog open={isAddFIRDialogOpen} onOpenChange={setIsAddFIRDialogOpen}>
        <DialogContent className="bg-crime-dark border-muted text-crime-light sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-crime-light">File New FIR</DialogTitle>
            <DialogDescription>
              Create a new FIR to demonstrate the investigation status trigger
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="crimetype">Crime Type</Label>
              <Input
                id="crimetype"
                value={newFIR.crimetype}
                onChange={(e) => setNewFIR({...newFIR, crimetype: e.target.value})}
                className="bg-secondary border-muted"
                placeholder="e.g. Theft, Assault, Fraud"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={newFIR.location}
                onChange={(e) => setNewFIR({...newFIR, location: e.target.value})}
                className="bg-secondary border-muted"
                placeholder="Crime location"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reportedby">Reported By</Label>
              <Input
                id="reportedby"
                value={newFIR.reportedby}
                onChange={(e) => setNewFIR({...newFIR, reportedby: e.target.value})}
                className="bg-secondary border-muted"
                placeholder="Name of reporter"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsAddFIRDialogOpen(false)}
              className="border-muted text-muted-foreground hover:text-white"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddFIR}
              className="bg-crime-orange hover:bg-crime-orange-dark text-white"
              disabled={!newFIR.crimetype || !newFIR.location || !newFIR.reportedby}
            >
              File FIR
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Triggers;
