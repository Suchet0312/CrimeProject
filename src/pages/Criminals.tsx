
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Edit, Trash2, Eye } from "lucide-react";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const Criminals = () => {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [currentCriminal, setCurrentCriminal] = useState<any | null>(null);
  const [filterValue, setFilterValue] = useState("");

  // New criminal form state
  const [newCriminal, setNewCriminal] = useState({
    first_name: "",
    last_name: "",
    date_of_birth: "",
    gender: "",
    nationality: "",
    alias: "",
    height: "",
    weight: "",
    identifying_marks: ""
  });

  // Fetch criminals from Supabase
  const { data: criminals = [], isLoading, refetch } = useQuery({
    queryKey: ['criminals'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('criminals')
        .select('*')
        .order('created_at', { ascending: false });
      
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
      const { data, error } = await supabase
        .from('criminals')
        .insert([{
          first_name: newCriminal.first_name,
          last_name: newCriminal.last_name,
          date_of_birth: newCriminal.date_of_birth || null,
          gender: newCriminal.gender,
          nationality: newCriminal.nationality || null,
          alias: newCriminal.alias || null,
          height: newCriminal.height ? parseFloat(newCriminal.height) : null,
          weight: newCriminal.weight ? parseFloat(newCriminal.weight) : null,
          identifying_marks: newCriminal.identifying_marks || null,
        }])
        .select();

      if (error) throw error;
      
      setIsAddDialogOpen(false);
      setNewCriminal({
        first_name: "",
        last_name: "",
        date_of_birth: "",
        gender: "",
        nationality: "",
        alias: "",
        height: "",
        weight: "",
        identifying_marks: ""
      });
      
      refetch();
      toast.success("Criminal record added successfully");
    } catch (error) {
      console.error("Error adding criminal:", error);
      toast.error("Failed to add criminal");
    }
  };

  const handleUpdateCriminal = async () => {
    if (!currentCriminal) return;
    
    try {
      const { error } = await supabase
        .from('criminals')
        .update({
          first_name: currentCriminal.first_name,
          last_name: currentCriminal.last_name,
          date_of_birth: currentCriminal.date_of_birth,
          gender: currentCriminal.gender,
          nationality: currentCriminal.nationality,
          alias: currentCriminal.alias,
          height: currentCriminal.height ? parseFloat(currentCriminal.height) : null,
          weight: currentCriminal.weight ? parseFloat(currentCriminal.weight) : null,
          identifying_marks: currentCriminal.identifying_marks
        })
        .eq('criminal_id', currentCriminal.criminal_id);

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
        .eq('criminal_id', id);

      if (error) throw error;
      
      refetch();
      toast.success("Criminal record deleted successfully");
    } catch (error) {
      console.error("Error deleting criminal:", error);
      toast.error("Failed to delete criminal");
    }
  };

  const filteredCriminals = filterValue 
    ? criminals.filter((criminal: any) => 
        criminal.first_name?.toLowerCase().includes(filterValue.toLowerCase()) ||
        criminal.last_name?.toLowerCase().includes(filterValue.toLowerCase()) ||
        criminal.alias?.toLowerCase().includes(filterValue.toLowerCase()) ||
        criminal.nationality?.toLowerCase().includes(filterValue.toLowerCase())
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
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCriminals.length > 0 ? (
                  filteredCriminals.map((criminal: any) => (
                    <TableRow key={criminal.criminal_id} className="hover:bg-muted/50">
                      <TableCell className="font-medium text-crime-orange">{criminal.criminal_id}</TableCell>
                      <TableCell>{`${criminal.first_name} ${criminal.last_name}`}</TableCell>
                      <TableCell>{criminal.gender}</TableCell>
                      <TableCell>{criminal.date_of_birth}</TableCell>
                      <TableCell>{criminal.nationality || "-"}</TableCell>
                      <TableCell>{criminal.alias || "-"}</TableCell>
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
                            onClick={() => handleDeleteCriminal(criminal.criminal_id)}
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
            <div className="space-y-2">
              <Label htmlFor="first_name">First Name</Label>
              <Input 
                id="first_name" 
                value={newCriminal.first_name}
                onChange={(e) => setNewCriminal({...newCriminal, first_name: e.target.value})}
                className="bg-secondary border-muted"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="last_name">Last Name</Label>
              <Input 
                id="last_name" 
                value={newCriminal.last_name}
                onChange={(e) => setNewCriminal({...newCriminal, last_name: e.target.value})}
                className="bg-secondary border-muted"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="date_of_birth">Date of Birth</Label>
              <Input 
                id="date_of_birth" 
                type="date"
                value={newCriminal.date_of_birth}
                onChange={(e) => setNewCriminal({...newCriminal, date_of_birth: e.target.value})}
                className="bg-secondary border-muted"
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
              <Label htmlFor="nationality">Nationality</Label>
              <Input 
                id="nationality" 
                value={newCriminal.nationality}
                onChange={(e) => setNewCriminal({...newCriminal, nationality: e.target.value})}
                className="bg-secondary border-muted"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="alias">Alias</Label>
              <Input 
                id="alias" 
                value={newCriminal.alias}
                onChange={(e) => setNewCriminal({...newCriminal, alias: e.target.value})}
                className="bg-secondary border-muted"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="height">Height (in cm)</Label>
              <Input 
                id="height" 
                type="number"
                value={newCriminal.height}
                onChange={(e) => setNewCriminal({...newCriminal, height: e.target.value})}
                className="bg-secondary border-muted"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="weight">Weight (in kg)</Label>
              <Input 
                id="weight" 
                type="number"
                value={newCriminal.weight}
                onChange={(e) => setNewCriminal({...newCriminal, weight: e.target.value})}
                className="bg-secondary border-muted"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="identifying_marks">Identifying Marks</Label>
              <Textarea 
                id="identifying_marks" 
                value={newCriminal.identifying_marks}
                onChange={(e) => setNewCriminal({...newCriminal, identifying_marks: e.target.value})}
                className="h-20 bg-secondary border-muted"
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
              onClick={handleAddCriminal}
              className="bg-crime-orange hover:bg-crime-orange-dark text-white"
              disabled={!newCriminal.first_name || !newCriminal.last_name || !newCriminal.gender}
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
                  <div className="text-crime-light">{`${currentCriminal.first_name} ${currentCriminal.last_name}`}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Gender</div>
                  <div className="text-crime-light">{currentCriminal.gender}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Date of Birth</div>
                  <div className="text-crime-light">{currentCriminal.date_of_birth || "-"}</div>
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
                  <div className="text-sm text-muted-foreground">Physical Attributes</div>
                  <div className="text-crime-light">
                    {currentCriminal.height ? `Height: ${currentCriminal.height} cm` : ""}
                    {currentCriminal.height && currentCriminal.weight ? ", " : ""}
                    {currentCriminal.weight ? `Weight: ${currentCriminal.weight} kg` : ""}
                    {!currentCriminal.height && !currentCriminal.weight && "-"}
                  </div>
                </div>
                {currentCriminal.identifying_marks && (
                  <div className="md:col-span-2">
                    <div className="text-sm text-muted-foreground">Identifying Marks</div>
                    <div className="text-crime-light mt-1 p-3 bg-muted rounded-md">
                      {currentCriminal.identifying_marks}
                    </div>
                  </div>
                )}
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
              <div className="space-y-2">
                <Label htmlFor="edit-first_name">First Name</Label>
                <Input 
                  id="edit-first_name" 
                  value={currentCriminal.first_name}
                  onChange={(e) => setCurrentCriminal({...currentCriminal, first_name: e.target.value})}
                  className="bg-secondary border-muted"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-last_name">Last Name</Label>
                <Input 
                  id="edit-last_name" 
                  value={currentCriminal.last_name}
                  onChange={(e) => setCurrentCriminal({...currentCriminal, last_name: e.target.value})}
                  className="bg-secondary border-muted"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-date_of_birth">Date of Birth</Label>
                <Input 
                  id="edit-date_of_birth" 
                  type="date"
                  value={currentCriminal.date_of_birth}
                  onChange={(e) => setCurrentCriminal({...currentCriminal, date_of_birth: e.target.value})}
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
                <Label htmlFor="edit-nationality">Nationality</Label>
                <Input 
                  id="edit-nationality" 
                  value={currentCriminal.nationality}
                  onChange={(e) => setCurrentCriminal({...currentCriminal, nationality: e.target.value})}
                  className="bg-secondary border-muted"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-alias">Alias</Label>
                <Input 
                  id="edit-alias" 
                  value={currentCriminal.alias}
                  onChange={(e) => setCurrentCriminal({...currentCriminal, alias: e.target.value})}
                  className="bg-secondary border-muted"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-height">Height (in cm)</Label>
                <Input 
                  id="edit-height" 
                  type="number"
                  value={currentCriminal.height}
                  onChange={(e) => setCurrentCriminal({...currentCriminal, height: e.target.value})}
                  className="bg-secondary border-muted"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-weight">Weight (in kg)</Label>
                <Input 
                  id="edit-weight" 
                  type="number"
                  value={currentCriminal.weight}
                  onChange={(e) => setCurrentCriminal({...currentCriminal, weight: e.target.value})}
                  className="bg-secondary border-muted"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="edit-identifying_marks">Identifying Marks</Label>
                <Textarea 
                  id="edit-identifying_marks" 
                  value={currentCriminal.identifying_marks}
                  onChange={(e) => setCurrentCriminal({...currentCriminal, identifying_marks: e.target.value})}
                  className="h-20 bg-secondary border-muted"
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
              onClick={handleUpdateCriminal}
              className="bg-crime-orange hover:bg-crime-orange-dark text-white"
              disabled={!currentCriminal?.first_name || !currentCriminal?.last_name || !currentCriminal?.gender}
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
