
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

const FIR = () => {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [currentFIR, setCurrentFIR] = useState<any | null>(null);
  const [filterValue, setFilterValue] = useState("");

  // New FIR form state
  const [newFIR, setNewFIR] = useState({
    case_title: "",
    description: "",
    reported_by: "",
    crime_type_id: "",
    location_id: "",
    status: "reported"
  });

  // Fetch FIRs from Supabase (using crime_incidents table)
  const { data: firs = [], isLoading, refetch } = useQuery({
    queryKey: ['firs'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('crime_incidents')
        .select(`
          incident_id,
          description,
          incident_date,
          reported_at,
          reported_by,
          status,
          crime_type_id,
          crime_types(crime_name),
          location_id,
          locations(address, city, state)
        `)
        .order('reported_at', { ascending: false });
      
      if (error) {
        console.error("Error fetching FIRs:", error);
        toast.error("Failed to load FIR records");
        throw error;
      }
      
      return data || [];
    }
  });

  // Fetch crime types for the dropdown
  const { data: crimeTypes = [] } = useQuery({
    queryKey: ['crimeTypes'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('crime_types')
        .select('crime_type_id, crime_name')
        .order('crime_name');
      
      if (error) {
        console.error("Error fetching crime types:", error);
        toast.error("Failed to load crime types");
        throw error;
      }
      
      return data || [];
    }
  });

  // Fetch locations for the dropdown
  const { data: locations = [] } = useQuery({
    queryKey: ['locations'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('locations')
        .select('location_id, address, city, state')
        .order('city');
      
      if (error) {
        console.error("Error fetching locations:", error);
        toast.error("Failed to load locations");
        throw error;
      }
      
      return data || [];
    }
  });

  const handleAddFIR = async () => {
    try {
      const { data, error } = await supabase
        .from('crime_incidents')
        .insert([{
          description: newFIR.description,
          incident_date: new Date().toISOString(),
          reported_by: newFIR.reported_by,
          status: newFIR.status,
          crime_type_id: parseInt(newFIR.crime_type_id),
          location_id: parseInt(newFIR.location_id),
          case_id: 1 // Assuming default case ID for now
        }])
        .select();

      if (error) throw error;
      
      setIsAddDialogOpen(false);
      setNewFIR({
        case_title: "",
        description: "",
        reported_by: "",
        crime_type_id: "",
        location_id: "",
        status: "reported"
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
        .from('crime_incidents')
        .update({
          description: currentFIR.description,
          reported_by: currentFIR.reported_by,
          status: currentFIR.status,
          crime_type_id: parseInt(currentFIR.crime_type_id),
          location_id: parseInt(currentFIR.location_id)
        })
        .eq('incident_id', currentFIR.incident_id);

      if (error) throw error;
      
      setIsEditDialogOpen(false);
      refetch();
      toast.success("FIR updated successfully");
    } catch (error) {
      console.error("Error updating FIR:", error);
      toast.error("Failed to update FIR");
    }
  };

  const handleDeleteFIR = async (id: number) => {
    try {
      const { error } = await supabase
        .from('crime_incidents')
        .delete()
        .eq('incident_id', id);

      if (error) throw error;
      
      refetch();
      toast.success("FIR deleted successfully");
    } catch (error) {
      console.error("Error deleting FIR:", error);
      toast.error("Failed to delete FIR");
    }
  };

  const filteredFIRs = filterValue 
    ? firs.filter((fir: any) => 
        fir.description?.toLowerCase().includes(filterValue.toLowerCase()) ||
        fir.reported_by?.toLowerCase().includes(filterValue.toLowerCase()) ||
        fir.status?.toLowerCase().includes(filterValue.toLowerCase()) ||
        fir.crime_types?.crime_name?.toLowerCase().includes(filterValue.toLowerCase()) ||
        fir.locations?.city?.toLowerCase().includes(filterValue.toLowerCase())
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
                  filteredFIRs.map((fir: any) => (
                    <TableRow key={fir.incident_id} className="hover:bg-muted/50">
                      <TableCell className="font-medium text-crime-orange">FIR-{fir.incident_id}</TableCell>
                      <TableCell>{new Date(fir.reported_at).toLocaleDateString()}</TableCell>
                      <TableCell>{fir.crime_types?.crime_name || "-"}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          fir.status === "reported" 
                            ? "bg-blue-500/20 text-blue-500" 
                            : fir.status === "investigating"
                            ? "bg-yellow-500/20 text-yellow-500"
                            : fir.status === "closed"
                            ? "bg-green-500/20 text-green-500"
                            : "bg-gray-500/20 text-gray-500"
                        }`}>
                          {fir.status.charAt(0).toUpperCase() + fir.status.slice(1)}
                        </span>
                      </TableCell>
                      <TableCell>{fir.locations ? `${fir.locations.city}, ${fir.locations.state}` : "-"}</TableCell>
                      <TableCell>{fir.reported_by || "-"}</TableCell>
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
                            onClick={() => handleDeleteFIR(fir.incident_id)}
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
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="description">Description of Incident</Label>
              <Textarea 
                id="description" 
                value={newFIR.description}
                onChange={(e) => setNewFIR({...newFIR, description: e.target.value})}
                className="h-20 bg-secondary border-muted"
                placeholder="Detailed description of the incident..."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reported_by">Reported By</Label>
              <Input 
                id="reported_by" 
                value={newFIR.reported_by}
                onChange={(e) => setNewFIR({...newFIR, reported_by: e.target.value})}
                className="bg-secondary border-muted"
                placeholder="Name of complainant"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="crime_type">Crime Type</Label>
              <Select 
                value={newFIR.crime_type_id}
                onValueChange={(value) => setNewFIR({...newFIR, crime_type_id: value})}
              >
                <SelectTrigger id="crime_type" className="bg-secondary border-muted">
                  <SelectValue placeholder="Select crime type" />
                </SelectTrigger>
                <SelectContent>
                  {crimeTypes.map((type: any) => (
                    <SelectItem key={type.crime_type_id} value={type.crime_type_id.toString()}>
                      {type.crime_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Select 
                value={newFIR.location_id}
                onValueChange={(value) => setNewFIR({...newFIR, location_id: value})}
              >
                <SelectTrigger id="location" className="bg-secondary border-muted">
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  {locations.map((location: any) => (
                    <SelectItem key={location.location_id} value={location.location_id.toString()}>
                      {`${location.address}, ${location.city}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select 
                value={newFIR.status}
                onValueChange={(value) => setNewFIR({...newFIR, status: value})}
              >
                <SelectTrigger id="status" className="bg-secondary border-muted">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="reported">Reported</SelectItem>
                  <SelectItem value="investigating">Investigating</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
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
              disabled={!newFIR.description || !newFIR.crime_type_id || !newFIR.location_id}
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
              FIR Details: FIR-{currentFIR?.incident_id}
            </DialogTitle>
            <DialogDescription>
              Viewing details for the selected FIR record
            </DialogDescription>
          </DialogHeader>
          {currentFIR && (
            <div className="space-y-4 py-4">
              <div>
                <div className="text-sm text-muted-foreground">Incident Description</div>
                <div className="text-crime-light mt-1 p-3 bg-muted rounded-md">
                  {currentFIR.description}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-muted-foreground">FIR Number</div>
                  <div className="text-crime-light">FIR-{currentFIR.incident_id}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Reported Date</div>
                  <div className="text-crime-light">{new Date(currentFIR.reported_at).toLocaleDateString()}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Crime Type</div>
                  <div className="text-crime-light">{currentFIR.crime_types?.crime_name || "-"}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Status</div>
                  <div>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      currentFIR.status === "reported" 
                        ? "bg-blue-500/20 text-blue-500" 
                        : currentFIR.status === "investigating"
                        ? "bg-yellow-500/20 text-yellow-500"
                        : currentFIR.status === "closed"
                        ? "bg-green-500/20 text-green-500"
                        : "bg-gray-500/20 text-gray-500"
                    }`}>
                      {currentFIR.status.charAt(0).toUpperCase() + currentFIR.status.slice(1)}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Location</div>
                  <div className="text-crime-light">
                    {currentFIR.locations ? 
                      `${currentFIR.locations.address}, ${currentFIR.locations.city}, ${currentFIR.locations.state}` 
                      : "-"}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Reported By</div>
                  <div className="text-crime-light">{currentFIR.reported_by || "-"}</div>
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
              Edit FIR: FIR-{currentFIR?.incident_id}
            </DialogTitle>
            <DialogDescription>
              Update the details for this FIR record
            </DialogDescription>
          </DialogHeader>
          {currentFIR && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="edit-description">Description of Incident</Label>
                <Textarea 
                  id="edit-description" 
                  value={currentFIR.description}
                  onChange={(e) => setCurrentFIR({...currentFIR, description: e.target.value})}
                  className="h-20 bg-secondary border-muted"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-reported_by">Reported By</Label>
                <Input 
                  id="edit-reported_by" 
                  value={currentFIR.reported_by}
                  onChange={(e) => setCurrentFIR({...currentFIR, reported_by: e.target.value})}
                  className="bg-secondary border-muted"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-crime_type">Crime Type</Label>
                <Select 
                  value={currentFIR.crime_type_id.toString()}
                  onValueChange={(value) => setCurrentFIR({...currentFIR, crime_type_id: value})}
                >
                  <SelectTrigger id="edit-crime_type" className="bg-secondary border-muted">
                    <SelectValue placeholder="Select crime type" />
                  </SelectTrigger>
                  <SelectContent>
                    {crimeTypes.map((type: any) => (
                      <SelectItem key={type.crime_type_id} value={type.crime_type_id.toString()}>
                        {type.crime_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-location">Location</Label>
                <Select 
                  value={currentFIR.location_id.toString()}
                  onValueChange={(value) => setCurrentFIR({...currentFIR, location_id: value})}
                >
                  <SelectTrigger id="edit-location" className="bg-secondary border-muted">
                    <SelectValue placeholder="Select location" />
                  </SelectTrigger>
                  <SelectContent>
                    {locations.map((location: any) => (
                      <SelectItem key={location.location_id} value={location.location_id.toString()}>
                        {`${location.address}, ${location.city}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                    <SelectItem value="reported">Reported</SelectItem>
                    <SelectItem value="investigating">Investigating</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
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
