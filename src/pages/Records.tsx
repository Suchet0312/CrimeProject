
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FileText, Plus, Edit, Trash2, Eye } from "lucide-react";
import { toast } from "sonner";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

// Define the record type based on database structure
type CrimeRecord = {
  caseid: number;
  type: string;
  date: string;
  location: string;
  status: string;
  assignedto: string;
  actions: string;
  description?: string; // Optional field for UI purposes
};

// Type for new record form state
type NewRecordForm = Omit<CrimeRecord, 'caseid'>;

const Records = () => {
  const queryClient = useQueryClient();
  
  // State management
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [currentRecord, setCurrentRecord] = useState<CrimeRecord | null>(null);
  const [filterValue, setFilterValue] = useState("");

  // New record form state
  const [newRecord, setNewRecord] = useState<NewRecordForm>({
    type: "",
    date: "",
    location: "",
    status: "Open",
    assignedto: "",
    actions: "",
    description: ""
  });

  // Fetch records from Supabase
  const { data: records = [], isLoading, error } = useQuery({
    queryKey: ['crimeRecords'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('crimes')
        .select('*')
        .order('caseid', { ascending: false });
      
      if (error) throw error;
      return data as CrimeRecord[];
    }
  });

  // Set up realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel('crime-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'crimes'
        },
        (payload) => {
          // Refresh the data when changes occur
          queryClient.invalidateQueries({ queryKey: ['crimeRecords'] });
          
          // Show appropriate toast notification based on the event
          if (payload.eventType === 'INSERT') {
            toast.success('New crime record added');
          } else if (payload.eventType === 'UPDATE') {
            toast.success('Crime record updated');
          } else if (payload.eventType === 'DELETE') {
            toast.success('Crime record deleted');
          }
        }
      )
      .subscribe();

    // Cleanup subscription
    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  // Add record mutation
  const addRecordMutation = useMutation({
    mutationFn: async (record: NewRecordForm) => {
      // Get the next ID for the new record (normally this would be handled by auto-increment,
      // but we're working with the current table structure)
      const { data: maxIdResult } = await supabase
        .from('crimes')
        .select('caseid')
        .order('caseid', { ascending: false })
        .limit(1);
      
      const nextId = maxIdResult && maxIdResult.length > 0 ? maxIdResult[0].caseid + 1 : 1;
      
      const { data, error } = await supabase
        .from('crimes')
        .insert([{ 
          caseid: nextId,
          ...record 
        }]);
        
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      // Reset form and close dialog
      setNewRecord({
        type: "",
        date: "",
        location: "",
        status: "Open",
        assignedto: "",
        actions: "",
        description: ""
      });
      setIsAddDialogOpen(false);
      toast.success("Crime record added successfully");
    },
    onError: (error) => {
      toast.error(`Error adding record: ${error.message}`);
    }
  });

  // Update record mutation
  const updateRecordMutation = useMutation({
    mutationFn: async (record: CrimeRecord) => {
      const { data, error } = await supabase
        .from('crimes')
        .update({
          type: record.type,
          date: record.date,
          location: record.location,
          status: record.status,
          assignedto: record.assignedto,
          actions: record.actions
        })
        .eq('caseid', record.caseid);
        
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      setIsEditDialogOpen(false);
      toast.success("Crime record updated successfully");
    },
    onError: (error) => {
      toast.error(`Error updating record: ${error.message}`);
    }
  });

  // Delete record mutation
  const deleteRecordMutation = useMutation({
    mutationFn: async (id: number) => {
      const { error } = await supabase
        .from('crimes')
        .delete()
        .eq('caseid', id);
        
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Crime record deleted successfully");
    },
    onError: (error) => {
      toast.error(`Error deleting record: ${error.message}`);
    }
  });

  // Handle form submissions
  const handleAddRecord = () => {
    addRecordMutation.mutate(newRecord);
  };

  const handleUpdateRecord = () => {
    if (!currentRecord) return;
    updateRecordMutation.mutate(currentRecord);
  };

  const handleDeleteRecord = (id: number) => {
    if (window.confirm("Are you sure you want to delete this record?")) {
      deleteRecordMutation.mutate(id);
    }
  };

  // Filter records based on search term
  const filteredRecords = filterValue 
    ? records.filter(record => 
        String(record.caseid).includes(filterValue) ||
        record.type.toLowerCase().includes(filterValue.toLowerCase()) ||
        record.location.toLowerCase().includes(filterValue.toLowerCase()) ||
        record.status.toLowerCase().includes(filterValue.toLowerCase()) ||
        record.assignedto.toLowerCase().includes(filterValue.toLowerCase())
      )
    : records;

  // Show loading or error state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-crime-orange border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-3 text-crime-light">Loading crime records...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center text-destructive">
          <p>Error loading crime records: {(error as Error).message}</p>
          <Button 
            onClick={() => queryClient.invalidateQueries({ queryKey: ['crimeRecords'] })}
            className="mt-3"
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-crime-light">Crime Records</h1>
        <p className="text-muted-foreground">Manage and view all crime records in the database</p>
      </div>

      <Card className="bg-crime-dark border-muted">
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-crime-light">All Records</CardTitle>
              <CardDescription>Showing {filteredRecords.length} crime records</CardDescription>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
              <Input 
                placeholder="Filter records..." 
                value={filterValue}
                onChange={(e) => setFilterValue(e.target.value)}
                className="w-full sm:w-[250px] bg-secondary border-muted"
              />
              <Button 
                onClick={() => setIsAddDialogOpen(true)}
                className="bg-crime-orange hover:bg-crime-orange-dark text-white"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Record
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border border-muted overflow-hidden">
            <Table>
              <TableHeader className="bg-muted">
                <TableRow>
                  <TableHead>Case ID</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Assigned To</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecords.length > 0 ? (
                  filteredRecords.map((record) => (
                    <TableRow key={record.caseid} className="hover:bg-muted/50">
                      <TableCell className="font-medium text-crime-orange">CR-{record.caseid}</TableCell>
                      <TableCell>{record.type}</TableCell>
                      <TableCell>{new Date(record.date).toLocaleDateString()}</TableCell>
                      <TableCell>{record.location}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          record.status === "Open" 
                            ? "bg-green-500/20 text-green-500" 
                            : record.status === "Under Investigation"
                            ? "bg-blue-500/20 text-blue-500"
                            : "bg-gray-500/20 text-gray-500"
                        }`}>
                          {record.status}
                        </span>
                      </TableCell>
                      <TableCell>{record.assignedto}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => {
                              setCurrentRecord(record);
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
                              setCurrentRecord(record);
                              setIsEditDialogOpen(true);
                            }}
                            className="h-8 w-8 text-muted-foreground hover:text-crime-orange"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleDeleteRecord(record.caseid)}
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
                      No records found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Add Record Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="bg-crime-dark border-muted text-crime-light sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-crime-orange" />
              Add New Crime Record
            </DialogTitle>
            <DialogDescription>
              Enter the details for the new crime record
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="type">Crime Type</Label>
              <Input 
                id="type" 
                value={newRecord.type}
                onChange={(e) => setNewRecord({...newRecord, type: e.target.value})}
                className="bg-secondary border-muted"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <Input 
                id="date" 
                type="date"
                value={newRecord.date}
                onChange={(e) => setNewRecord({...newRecord, date: e.target.value})}
                className="bg-secondary border-muted"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input 
                id="location" 
                value={newRecord.location}
                onChange={(e) => setNewRecord({...newRecord, location: e.target.value})}
                className="bg-secondary border-muted"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select 
                value={newRecord.status}
                onValueChange={(value) => setNewRecord({...newRecord, status: value})}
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
              <Label htmlFor="assignedTo">Assigned To</Label>
              <Input 
                id="assignedTo" 
                value={newRecord.assignedto}
                onChange={(e) => setNewRecord({...newRecord, assignedto: e.target.value})}
                className="bg-secondary border-muted"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="actions">Actions</Label>
              <Input 
                id="actions" 
                value={newRecord.actions}
                onChange={(e) => setNewRecord({...newRecord, actions: e.target.value})}
                className="bg-secondary border-muted"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="description">Description</Label>
              <Textarea 
                id="description" 
                value={newRecord.description || ''}
                onChange={(e) => setNewRecord({...newRecord, description: e.target.value})}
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
              onClick={handleAddRecord}
              className="bg-crime-orange hover:bg-crime-orange-dark text-white"
              disabled={!newRecord.type || !newRecord.date || !newRecord.location || !newRecord.assignedto}
            >
              Add Record
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Record Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="bg-crime-dark border-muted text-crime-light sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-crime-orange" />
              Record Details: CR-{currentRecord?.caseid}
            </DialogTitle>
            <DialogDescription>
              Viewing details for the selected crime record
            </DialogDescription>
          </DialogHeader>
          {currentRecord && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-muted-foreground">Crime Type</div>
                  <div className="text-crime-light">{currentRecord.type}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Date</div>
                  <div className="text-crime-light">{new Date(currentRecord.date).toLocaleDateString()}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Location</div>
                  <div className="text-crime-light">{currentRecord.location}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Status</div>
                  <div>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      currentRecord.status === "Open" 
                        ? "bg-green-500/20 text-green-500" 
                        : currentRecord.status === "Under Investigation"
                        ? "bg-blue-500/20 text-blue-500"
                        : "bg-gray-500/20 text-gray-500"
                    }`}>
                      {currentRecord.status}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Assigned To</div>
                  <div className="text-crime-light">{currentRecord.assignedto}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Actions</div>
                  <div className="text-crime-light">{currentRecord.actions}</div>
                </div>
              </div>
              {currentRecord.description && (
                <div>
                  <div className="text-sm text-muted-foreground">Description</div>
                  <div className="text-crime-light mt-1 p-3 bg-muted rounded-md">
                    {currentRecord.description}
                  </div>
                </div>
              )}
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

      {/* Edit Record Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="bg-crime-dark border-muted text-crime-light sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5 text-crime-orange" />
              Edit Record: CR-{currentRecord?.caseid}
            </DialogTitle>
            <DialogDescription>
              Update the details for this crime record
            </DialogDescription>
          </DialogHeader>
          {currentRecord && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-type">Crime Type</Label>
                <Input 
                  id="edit-type" 
                  value={currentRecord.type}
                  onChange={(e) => setCurrentRecord({...currentRecord, type: e.target.value})}
                  className="bg-secondary border-muted"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-date">Date</Label>
                <Input 
                  id="edit-date" 
                  type="date"
                  value={currentRecord.date}
                  onChange={(e) => setCurrentRecord({...currentRecord, date: e.target.value})}
                  className="bg-secondary border-muted"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-location">Location</Label>
                <Input 
                  id="edit-location" 
                  value={currentRecord.location}
                  onChange={(e) => setCurrentRecord({...currentRecord, location: e.target.value})}
                  className="bg-secondary border-muted"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-status">Status</Label>
                <Select 
                  value={currentRecord.status}
                  onValueChange={(value) => setCurrentRecord({...currentRecord, status: value})}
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
                <Label htmlFor="edit-assignedTo">Assigned To</Label>
                <Input 
                  id="edit-assignedTo" 
                  value={currentRecord.assignedto}
                  onChange={(e) => setCurrentRecord({...currentRecord, assignedto: e.target.value})}
                  className="bg-secondary border-muted"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-actions">Actions</Label>
                <Input 
                  id="edit-actions" 
                  value={currentRecord.actions}
                  onChange={(e) => setCurrentRecord({...currentRecord, actions: e.target.value})}
                  className="bg-secondary border-muted"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="edit-description">Description</Label>
                <Textarea 
                  id="edit-description" 
                  value={currentRecord.description || ''}
                  onChange={(e) => setCurrentRecord({...currentRecord, description: e.target.value})}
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
              onClick={handleUpdateRecord}
              className="bg-crime-orange hover:bg-crime-orange-dark text-white"
            >
              Update Record
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Records;
