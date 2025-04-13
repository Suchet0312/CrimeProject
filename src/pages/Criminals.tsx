import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Plus, Edit, Trash2, Eye } from "lucide-react";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

// Type for criminal record
type Criminal = {
  id: number;
  name: string;
  gender: string;
  dob: string;
  nationality: string;
  alias: string;
  actions: string;
};

// New criminal form state type
type NewCriminalForm = {
  name: string;
  gender: string;
  dob: string;
  nationality: string;
  alias: string;
  actions: string;
};

const Criminals = () => {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [currentCriminal, setCurrentCriminal] = useState<Criminal | null>(null);
  const [filterValue, setFilterValue] = useState("");

  // New criminal form state
  const [newCriminal, setNewCriminal] = useState<NewCriminalForm>({
    name: "",
    gender: "",
    dob: "",
    nationality: "",
    alias: "",
    actions: ""
  });

  // Fetch criminals from Supabase
  const { data: criminals = [], isLoading, refetch } = useQuery({
    queryKey: ['criminals'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('criminals')
        .select('*')
        .order('id');
      
      if (error) {
        console.error("Error fetching criminals:", error);
        toast.error("Failed to load criminals");
        throw error;
      }
      
      return data || [];
    }
  });

  const handleAddCriminal = async () => {
    try {
      // Get the max ID to determine the next ID
      const { data: maxIdData, error: maxIdError } = await supabase
        .from('criminals')
        .select('id')
        .order('id', { ascending: false })
        .limit(1);
      
      if (maxIdError) {
        console.error("Error getting max ID:", maxIdError);
        throw maxIdError;
      }
      
      const nextId = maxIdData && maxIdData.length > 0 ? maxIdData[0].id + 1 : 1;
      
      console.log("Attempting to insert new criminal with ID:", nextId);
      console.log("Criminal data:", {
        id: nextId,
        name: newCriminal.name,
        gender: newCriminal.gender,
        dob: newCriminal.dob || null,
        nationality: newCriminal.nationality || null,
        alias: newCriminal.alias || null,
        actions: newCriminal.actions || null
      });
      
      const { data, error } = await supabase
        .from('criminals')
        .insert({
          id: nextId,
          name: newCriminal.name,
          gender: newCriminal.gender,
          dob: newCriminal.dob || null,
          nationality: newCriminal.nationality || null,
          alias: newCriminal.alias || null,
          actions: newCriminal.actions || null
        })
        .select();

      if (error) {
        console.error("Error inserting criminal:", error);
        throw error;
      }
      
      console.log("Criminal added successfully:", data);
      
      setIsAddDialogOpen(false);
      setNewCriminal({
        name: "",
        gender: "",
        dob: "",
        nationality: "",
        alias: "",
        actions: ""
      });
      
      refetch();
      toast.success("Criminal record added successfully");
    } catch (error) {
      console.error("Error adding criminal:", error);
      toast.error("Failed to add criminal: " + (error as any).message);
    }
  };

  const handleUpdateCriminal = async () => {
    if (!currentCriminal) return;
    
    try {
      const { error } = await supabase
        .from('criminals')
        .update({
          name: currentCriminal.name,
          gender: currentCriminal.gender,
          dob: currentCriminal.dob,
          nationality: currentCriminal.nationality,
          alias: currentCriminal.alias,
          actions: currentCriminal.actions
        })
        .eq('id', currentCriminal.id);

      if (error) throw error;
      
      setIsEditDialogOpen(false);
      refetch();
      toast.success("Criminal record updated successfully");
    } catch (error) {
      console.error("Error updating criminal:", error);
      toast.error("Failed to update criminal");
    }
  };

  const handleDeleteCriminal = async (id: number) => {
    try {
      const { error } = await supabase
        .from('criminals')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      refetch();
      toast.success("Criminal record deleted successfully");
    } catch (error) {
      console.error("Error deleting criminal:", error);
      toast.error("Failed to delete criminal");
    }
  };

  const filteredCriminals = filterValue 
    ? criminals.filter((criminal: Criminal) => 
        criminal.name?.toLowerCase().includes(filterValue.toLowerCase()) ||
        criminal.alias?.toLowerCase().includes(filterValue.toLowerCase()) ||
        criminal.nationality?.toLowerCase().includes(filterValue.toLowerCase()) ||
        criminal.gender?.toLowerCase().includes(filterValue.toLowerCase())
      )
    : criminals;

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
        <h1 className="text-3xl font-bold text-crime-light">Criminal Records</h1>
        <p className="text-muted-foreground">Manage and track criminal records in the database</p>
      </div>

      <Card className="bg-crime-dark border-muted">
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-crime-light">All Criminals</CardTitle>
              <CardDescription>Showing {filteredCriminals.length} criminal records</CardDescription>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
              <Input 
                placeholder="Filter criminals..." 
                value={filterValue}
                onChange={(e) => setFilterValue(e.target.value)}
                className="w-full sm:w-[250px] bg-secondary border-muted"
              />
              <Button 
                onClick={() => setIsAddDialogOpen(true)}
                className="bg-crime-orange hover:bg-crime-orange-dark text-white"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Criminal
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border border-muted overflow-hidden">
            <Table>
              <TableHeader className="bg-muted">
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Gender</TableHead>
                  <TableHead>DOB</TableHead>
                  <TableHead>Nationality</TableHead>
                  <TableHead>Alias</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCriminals.length > 0 ? (
                  filteredCriminals.map((criminal: Criminal) => (
                    <TableRow key={criminal.id} className="hover:bg-muted/50">
                      <TableCell className="font-medium text-crime-orange">{criminal.id}</TableCell>
                      <TableCell>{criminal.name}</TableCell>
                      <TableCell>{criminal.gender}</TableCell>
                      <TableCell>{criminal.dob}</TableCell>
                      <TableCell>{criminal.nationality || "-"}</TableCell>
                      <TableCell>{criminal.alias || "-"}</TableCell>
                      <TableCell>{criminal.actions || "-"}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => {
                              setCurrentCriminal(criminal);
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
                              setCurrentCriminal(criminal);
                              setIsEditDialogOpen(true);
                            }}
                            className="h-8 w-8 text-muted-foreground hover:text-crime-orange"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleDeleteCriminal(criminal.id)}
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
                    <TableCell colSpan={8} className="h-24 text-center">
                      No criminal records found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Add Criminal Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="bg-crime-dark border-muted text-crime-light sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-crime-orange" />
              Add New Criminal Record
            </DialogTitle>
            <DialogDescription>
              Enter the details for the new criminal record
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="name">Full Name</Label>
              <Input 
                id="name" 
                value={newCriminal.name}
                onChange={(e) => setNewCriminal({...newCriminal, name: e.target.value})}
                className="bg-secondary border-muted"
                placeholder="Enter full name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="gender">Gender</Label>
              <Select 
                value={newCriminal.gender}
                onValueChange={(value) => setNewCriminal({...newCriminal, gender: value})}
              >
                <SelectTrigger id="gender" className="bg-secondary border-muted">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="dob">Date of Birth</Label>
              <Input 
                id="dob" 
                type="date"
                value={newCriminal.dob}
                onChange={(e) => setNewCriminal({...newCriminal, dob: e.target.value})}
                className="bg-secondary border-muted"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nationality">Nationality</Label>
              <Input 
                id="nationality" 
                value={newCriminal.nationality}
                onChange={(e) => setNewCriminal({...newCriminal, nationality: e.target.value})}
                className="bg-secondary border-muted"
                placeholder="Enter nationality"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="alias">Alias</Label>
              <Input 
                id="alias" 
                value={newCriminal.alias}
                onChange={(e) => setNewCriminal({...newCriminal, alias: e.target.value})}
                className="bg-secondary border-muted"
                placeholder="Known alias (if any)"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="actions">Status/Actions</Label>
              <Select
                value={newCriminal.actions}
                onValueChange={(value) => setNewCriminal({...newCriminal, actions: value})}
              >
                <SelectTrigger id="actions" className="bg-secondary border-muted">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="In Custody">In Custody</SelectItem>
                  <SelectItem value="On Bail">On Bail</SelectItem>
                  <SelectItem value="Under Surveillance">Under Surveillance</SelectItem>
                  <SelectItem value="Released">Released</SelectItem>
                  <SelectItem value="Deported">Deported</SelectItem>
                  <SelectItem value="Deceased">Deceased</SelectItem>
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
              onClick={handleAddCriminal}
              className="bg-crime-orange hover:bg-crime-orange-dark text-white"
              disabled={!newCriminal.name || !newCriminal.gender}
            >
              Add Criminal
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Criminal Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="bg-crime-dark border-muted text-crime-light sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-crime-orange" />
              Criminal Details
            </DialogTitle>
            <DialogDescription>
              Viewing details for the selected criminal record
            </DialogDescription>
          </DialogHeader>
          {currentCriminal && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-muted-foreground">Full Name</div>
                  <div className="text-crime-light">{currentCriminal.name}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Gender</div>
                  <div className="text-crime-light">{currentCriminal.gender}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Date of Birth</div>
                  <div className="text-crime-light">{currentCriminal.dob || "-"}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Nationality</div>
                  <div className="text-crime-light">{currentCriminal.nationality || "-"}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Alias</div>
                  <div className="text-crime-light">{currentCriminal.alias || "-"}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Status/Actions</div>
                  <div className="text-crime-light">{currentCriminal.actions || "-"}</div>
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

      {/* Edit Criminal Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="bg-crime-dark border-muted text-crime-light sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5 text-crime-orange" />
              Edit Criminal Record
            </DialogTitle>
            <DialogDescription>
              Update the details for this criminal record
            </DialogDescription>
          </DialogHeader>
          {currentCriminal && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="edit-name">Full Name</Label>
                <Input 
                  id="edit-name" 
                  value={currentCriminal.name}
                  onChange={(e) => setCurrentCriminal({...currentCriminal, name: e.target.value})}
                  className="bg-secondary border-muted"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-gender">Gender</Label>
                <Select 
                  value={currentCriminal.gender}
                  onValueChange={(value) => setCurrentCriminal({...currentCriminal, gender: value})}
                >
                  <SelectTrigger id="edit-gender" className="bg-secondary border-muted">
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-dob">Date of Birth</Label>
                <Input 
                  id="edit-dob" 
                  type="date"
                  value={currentCriminal.dob || ''}
                  onChange={(e) => setCurrentCriminal({...currentCriminal, dob: e.target.value})}
                  className="bg-secondary border-muted"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-nationality">Nationality</Label>
                <Input 
                  id="edit-nationality" 
                  value={currentCriminal.nationality || ''}
                  onChange={(e) => setCurrentCriminal({...currentCriminal, nationality: e.target.value})}
                  className="bg-secondary border-muted"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-alias">Alias</Label>
                <Input 
                  id="edit-alias" 
                  value={currentCriminal.alias || ''}
                  onChange={(e) => setCurrentCriminal({...currentCriminal, alias: e.target.value})}
                  className="bg-secondary border-muted"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="edit-actions">Status/Actions</Label>
                <Select
                  value={currentCriminal.actions || ''}
                  onValueChange={(value) => setCurrentCriminal({...currentCriminal, actions: value})}
                >
                  <SelectTrigger id="edit-actions" className="bg-secondary border-muted">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="In Custody">In Custody</SelectItem>
                    <SelectItem value="On Bail">On Bail</SelectItem>
                    <SelectItem value="Under Surveillance">Under Surveillance</SelectItem>
                    <SelectItem value="Released">Released</SelectItem>
                    <SelectItem value="Deported">Deported</SelectItem>
                    <SelectItem value="Deceased">Deceased</SelectItem>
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
              onClick={handleUpdateCriminal}
              className="bg-crime-orange hover:bg-crime-orange-dark text-white"
              disabled={!currentCriminal?.name || !currentCriminal?.gender}
            >
              Update Criminal
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Criminals;
