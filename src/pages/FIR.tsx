
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Edit, Trash2, Eye, FileText } from "lucide-react";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

// Type for FIR record
type FIR = {
  firnumber: number;
  reporteddate: string;
  crimetype: string;
  status: string;
  location: string;
  reportedby: string;
  actions: string;
};

// Type for new FIR form state
type NewFIRForm = {
  reporteddate: string;
  crimetype: string;
  status: string;
  location: string;
  reportedby: string;
  actions: string;
};

const FIR = () => {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [currentFIR, setCurrentFIR] = useState<FIR | null>(null);
  const [filterValue, setFilterValue] = useState("");

  // New FIR form state
  const [newFIR, setNewFIR] = useState<NewFIRForm>({
    reporteddate: new Date().toISOString().split('T')[0],
    crimetype: "",
    status: "Open",
    location: "",
    reportedby: "",
    actions: ""
  });

  // Fetch FIRs from Supabase
  const { data: firs = [], isLoading, refetch } = useQuery({
    queryKey: ['firs'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('firs')
        .select('*')
        .order('firnumber');
      
      if (error) {
        console.error("Error fetching FIRs:", error);
        toast.error("Failed to load FIR records");
        throw error;
      }
      
      return data || [];
    }
  });

  const handleAddFIR = async () => {
    try {
      console.log("Adding FIR with status:", newFIR.status);
      
      // Get the max FIR number to determine the next number
      const { data: maxFirData, error: maxFirError } = await supabase
        .from('firs')
        .select('firnumber')
        .order('firnumber', { ascending: false })
        .limit(1);
      
      if (maxFirError) throw maxFirError;
      
      const nextFirNumber = maxFirData && maxFirData.length > 0 ? maxFirData[0].firnumber + 1 : 1001;
      
      // Ensure status is one of the allowed values
      const allowedStatuses = ["Open", "Under Investigation", "Closed"];
      const status = allowedStatuses.includes(newFIR.status) ? newFIR.status : "Open";
      
      const { error } = await supabase
        .from('firs')
        .insert({
          firnumber: nextFirNumber,
          reporteddate: newFIR.reporteddate,
          crimetype: newFIR.crimetype,
          status: status,
          location: newFIR.location,
          reportedby: newFIR.reportedby,
          actions: newFIR.actions
        });

      if (error) {
        console.error("Error details:", error);
        throw error;
      }
      
      setIsAddDialogOpen(false);
      setNewFIR({
        reporteddate: new Date().toISOString().split('T')[0],
        crimetype: "",
        status: "Open",
        location: "",
        reportedby: "",
        actions: ""
      });
      
      refetch();
      toast.success("FIR registered successfully");
    } catch (error) {
      console.error("Error adding FIR:", error);
      toast.error("Failed to register FIR");
    }
  };

  const handleUpdateFIR = async () => {
    if (!currentFIR) return;
    
    try {
      const { error } = await supabase
        .from('firs')
        .update({
          reporteddate: currentFIR.reporteddate,
          crimetype: currentFIR.crimetype,
          status: currentFIR.status,
          location: currentFIR.location,
          reportedby: currentFIR.reportedby,
          actions: currentFIR.actions
        })
        .eq('firnumber', currentFIR.firnumber);

      if (error) throw error;
      
      setIsEditDialogOpen(false);
      refetch();
      toast.success("FIR updated successfully");
    } catch (error) {
      console.error("Error updating FIR:", error);
      toast.error("Failed to update FIR");
    }
  };

  const handleDeleteFIR = async (firnumber: number) => {
    try {
      const { error } = await supabase
        .from('firs')
        .delete()
        .eq('firnumber', firnumber);

      if (error) throw error;
      
      refetch();
      toast.success("FIR deleted successfully");
    } catch (error) {
      console.error("Error deleting FIR:", error);
      toast.error("Failed to delete FIR");
    }
  };

  const filteredFIRs = filterValue 
    ? firs.filter((fir: FIR) => 
        fir.crimetype?.toLowerCase().includes(filterValue.toLowerCase()) ||
        fir.reportedby?.toLowerCase().includes(filterValue.toLowerCase()) ||
        fir.status?.toLowerCase().includes(filterValue.toLowerCase()) ||
        fir.location?.toLowerCase().includes(filterValue.toLowerCase())
      )
    : firs;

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
        <h1 className="text-3xl font-bold text-crime-light">FIR Management</h1>
        <p className="text-muted-foreground">Register and track First Information Reports (FIRs)</p>
      </div>

      <Card className="bg-crime-dark border-muted">
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-crime-light">All FIRs</CardTitle>
              <CardDescription>Showing {filteredFIRs.length} FIR records</CardDescription>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
              <Input 
                placeholder="Filter FIRs..." 
                value={filterValue}
                onChange={(e) => setFilterValue(e.target.value)}
                className="w-full sm:w-[250px] bg-secondary border-muted"
              />
              <Button 
                onClick={() => setIsAddDialogOpen(true)}
                className="bg-crime-orange hover:bg-crime-orange-dark text-white"
              >
                <Plus className="mr-2 h-4 w-4" />
                Register FIR
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border border-muted overflow-hidden">
            <Table>
              <TableHeader className="bg-muted">
                <TableRow>
                  <TableHead>FIR #</TableHead>
                  <TableHead>Reported Date</TableHead>
                  <TableHead>Crime Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Reported By</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredFIRs.length > 0 ? (
                  filteredFIRs.map((fir: FIR) => (
                    <TableRow key={fir.firnumber} className="hover:bg-muted/50">
                      <TableCell className="font-medium text-crime-orange">FIR-{fir.firnumber}</TableCell>
                      <TableCell>{fir.reporteddate ? new Date(fir.reporteddate).toLocaleDateString() : "-"}</TableCell>
                      <TableCell>{fir.crimetype || "-"}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          fir.status === "Open" 
                            ? "bg-blue-500/20 text-blue-500" 
                            : fir.status === "Under Investigation"
                            ? "bg-yellow-500/20 text-yellow-500"
                            : fir.status === "Closed"
                            ? "bg-green-500/20 text-green-500"
                            : "bg-gray-500/20 text-gray-500"
                        }`}>
                          {fir.status}
                        </span>
                      </TableCell>
                      <TableCell>{fir.location || "-"}</TableCell>
                      <TableCell>{fir.reportedby || "-"}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => {
                              setCurrentFIR(fir);
                              setIsViewDialogOpen(true);
                            }}
                            className="h-8 w-8 text-muted-foreground hover:text-crime-orange"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => {
                              setCurrentFIR(fir);
                              setIsEditDialogOpen(true);
                            }}
                            className="h-8 w-8 text-muted-foreground hover:text-crime-orange"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleDeleteFIR(fir.firnumber)}
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">
                      No FIR records found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Register FIR Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="bg-crime-dark border-muted text-crime-light sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-crime-orange" />
              Register New FIR
            </DialogTitle>
            <DialogDescription>
              Enter the details for the new First Information Report
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="reporteddate">Reported Date</Label>
              <Input 
                id="reporteddate" 
                type="date"
                value={newFIR.reporteddate}
                onChange={(e) => setNewFIR({...newFIR, reporteddate: e.target.value})}
                className="bg-secondary border-muted"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="crimetype">Crime Type</Label>
              <Select 
                value={newFIR.crimetype}
                onValueChange={(value) => setNewFIR({...newFIR, crimetype: value})}
              >
                <SelectTrigger id="crimetype" className="bg-secondary border-muted">
                  <SelectValue placeholder="Select crime type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Robbery">Robbery</SelectItem>
                  <SelectItem value="Theft">Theft</SelectItem>
                  <SelectItem value="Assault">Assault</SelectItem>
                  <SelectItem value="Homicide">Homicide</SelectItem>
                  <SelectItem value="Burglary">Burglary</SelectItem>
                  <SelectItem value="Kidnapping">Kidnapping</SelectItem>
                  <SelectItem value="Fraud">Fraud</SelectItem>
                  <SelectItem value="Cyber Crime">Cyber Crime</SelectItem>
                  <SelectItem value="Domestic Violence">Domestic Violence</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input 
                id="location" 
                value={newFIR.location}
                onChange={(e) => setNewFIR({...newFIR, location: e.target.value})}
                className="bg-secondary border-muted"
                placeholder="Incident location"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select 
                defaultValue="Open"
                value={newFIR.status}
                onValueChange={(value) => setNewFIR({...newFIR, status: value})}
              >
                <SelectTrigger id="status" className="bg-secondary border-muted">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Open">Open</SelectItem>
                  <SelectItem value="Under Investigation">Under Investigation</SelectItem>
                  <SelectItem value="Closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reportedby">Reported By</Label>
              <Input 
                id="reportedby" 
                value={newFIR.reportedby}
                onChange={(e) => setNewFIR({...newFIR, reportedby: e.target.value})}
                className="bg-secondary border-muted"
                placeholder="Name of complainant"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="actions">Actions Taken</Label>
              <Input 
                id="actions" 
                value={newFIR.actions}
                onChange={(e) => setNewFIR({...newFIR, actions: e.target.value})}
                className="bg-secondary border-muted"
                placeholder="Initial actions taken"
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsAddDialogOpen(false)}
              className="border-muted text-muted-foreground hover:text-white"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleAddFIR}
              className="bg-crime-orange hover:bg-crime-orange-dark text-white"
              disabled={!newFIR.crimetype || !newFIR.location || !newFIR.reportedby}
            >
              Register FIR
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View FIR Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="bg-crime-dark border-muted text-crime-light sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-crime-orange" />
              FIR Details: FIR-{currentFIR?.firnumber}
            </DialogTitle>
            <DialogDescription>
              Viewing details for the selected FIR record
            </DialogDescription>
          </DialogHeader>
          {currentFIR && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-muted-foreground">FIR Number</div>
                  <div className="text-crime-light">FIR-{currentFIR.firnumber}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Reported Date</div>
                  <div className="text-crime-light">
                    {currentFIR.reporteddate ? new Date(currentFIR.reporteddate).toLocaleDateString() : "-"}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Crime Type</div>
                  <div className="text-crime-light">{currentFIR.crimetype || "-"}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Status</div>
                  <div>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      currentFIR.status === "Open" 
                        ? "bg-blue-500/20 text-blue-500" 
                        : currentFIR.status === "Under Investigation"
                        ? "bg-yellow-500/20 text-yellow-500"
                        : currentFIR.status === "Closed"
                        ? "bg-green-500/20 text-green-500"
                        : "bg-gray-500/20 text-gray-500"
                    }`}>
                      {currentFIR.status}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Location</div>
                  <div className="text-crime-light">{currentFIR.location || "-"}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Reported By</div>
                  <div className="text-crime-light">{currentFIR.reportedby || "-"}</div>
                </div>
                <div className="md:col-span-2">
                  <div className="text-sm text-muted-foreground">Actions Taken</div>
                  <div className="text-crime-light">{currentFIR.actions || "-"}</div>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button 
              onClick={() => setIsViewDialogOpen(false)}
              className="bg-crime-orange hover:bg-crime-orange-dark text-white"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit FIR Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="bg-crime-dark border-muted text-crime-light sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5 text-crime-orange" />
              Edit FIR: FIR-{currentFIR?.firnumber}
            </DialogTitle>
            <DialogDescription>
              Update the details for this FIR record
            </DialogDescription>
          </DialogHeader>
          {currentFIR && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-reporteddate">Reported Date</Label>
                <Input 
                  id="edit-reporteddate" 
                  type="date"
                  value={currentFIR.reporteddate ? currentFIR.reporteddate.split('T')[0] : ''}
                  onChange={(e) => setCurrentFIR({...currentFIR, reporteddate: e.target.value})}
                  className="bg-secondary border-muted"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-crimetype">Crime Type</Label>
                <Select 
                  value={currentFIR.crimetype}
                  onValueChange={(value) => setCurrentFIR({...currentFIR, crimetype: value})}
                >
                  <SelectTrigger id="edit-crimetype" className="bg-secondary border-muted">
                    <SelectValue placeholder="Select crime type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Robbery">Robbery</SelectItem>
                    <SelectItem value="Theft">Theft</SelectItem>
                    <SelectItem value="Assault">Assault</SelectItem>
                    <SelectItem value="Homicide">Homicide</SelectItem>
                    <SelectItem value="Burglary">Burglary</SelectItem>
                    <SelectItem value="Kidnapping">Kidnapping</SelectItem>
                    <SelectItem value="Fraud">Fraud</SelectItem>
                    <SelectItem value="Cyber Crime">Cyber Crime</SelectItem>
                    <SelectItem value="Domestic Violence">Domestic Violence</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-location">Location</Label>
                <Input 
                  id="edit-location" 
                  value={currentFIR.location || ''}
                  onChange={(e) => setCurrentFIR({...currentFIR, location: e.target.value})}
                  className="bg-secondary border-muted"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-status">Status</Label>
                <Select 
                  value={currentFIR.status}
                  onValueChange={(value) => setCurrentFIR({...currentFIR, status: value})}
                >
                  <SelectTrigger id="edit-status" className="bg-secondary border-muted">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Open">Open</SelectItem>
                    <SelectItem value="Under Investigation">Under Investigation</SelectItem>
                    <SelectItem value="Closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-reportedby">Reported By</Label>
                <Input 
                  id="edit-reportedby" 
                  value={currentFIR.reportedby || ''}
                  onChange={(e) => setCurrentFIR({...currentFIR, reportedby: e.target.value})}
                  className="bg-secondary border-muted"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-actions">Actions Taken</Label>
                <Input 
                  id="edit-actions" 
                  value={currentFIR.actions || ''}
                  onChange={(e) => setCurrentFIR({...currentFIR, actions: e.target.value})}
                  className="bg-secondary border-muted"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsEditDialogOpen(false)}
              className="border-muted text-muted-foreground hover:text-white"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleUpdateFIR}
              className="bg-crime-orange hover:bg-crime-orange-dark text-white"
              disabled={!currentFIR?.crimetype || !currentFIR?.location || !currentFIR?.reportedby}
            >
              Update FIR
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FIR;
