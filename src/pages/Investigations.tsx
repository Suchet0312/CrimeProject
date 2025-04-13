
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Edit, Eye, BarChart, Calendar, Clock } from "lucide-react";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const Investigations = () => {
  const [isAddNoteDialogOpen, setIsAddNoteDialogOpen] = useState(false);
  const [isViewCaseDialogOpen, setIsViewCaseDialogOpen] = useState(false);
  const [isEditCaseDialogOpen, setIsEditCaseDialogOpen] = useState(false);
  const [currentCase, setCurrentCase] = useState<any | null>(null);
  const [filterValue, setFilterValue] = useState("");

  // New note form state
  const [newNote, setNewNote] = useState({
    casenumber: "",
    notes: ""
  });

  // Fetch investigations from Supabase
  const { data: investigations = [], isLoading, refetch } = useQuery({
    queryKey: ['investigations'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('investigations')
        .select('*')
        .order('startdate', { ascending: false });
      
      if (error) {
        console.error("Error fetching investigations:", error);
        toast.error("Failed to load investigation cases");
        throw error;
      }
      
      return data || [];
    }
  });

  const handleAddNote = async () => {
    try {
      const { data, error } = await supabase
        .from('investigations')
        .update({ 
          notes: newNote.notes 
        })
        .eq('casenumber', parseInt(newNote.casenumber))
        .select();

      if (error) throw error;
      
      setIsAddNoteDialogOpen(false);
      setNewNote({
        casenumber: "",
        notes: ""
      });
      
      refetch();
      toast.success("Investigation note added successfully");
    } catch (error) {
      console.error("Error adding note:", error);
      toast.error("Failed to add investigation note");
    }
  };

  const handleUpdateCase = async () => {
    if (!currentCase) return;
    
    try {
      const { error } = await supabase
        .from('investigations')
        .update({
          status: currentCase.status,
          priority: currentCase.priority
        })
        .eq('casenumber', currentCase.casenumber);

      if (error) throw error;
      
      setIsEditCaseDialogOpen(false);
      refetch();
      toast.success("Investigation case updated successfully");
    } catch (error) {
      console.error("Error updating case:", error);
      toast.error("Failed to update investigation case");
    }
  };

  const filteredInvestigations = filterValue 
    ? investigations.filter((case_item: any) => 
        case_item.title?.toLowerCase().includes(filterValue.toLowerCase()) ||
        case_item.casenumber?.toString().includes(filterValue.toLowerCase()) ||
        case_item.status?.toLowerCase().includes(filterValue.toLowerCase()) ||
        case_item.priority?.toLowerCase().includes(filterValue.toLowerCase())
      )
    : investigations;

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
        <h1 className="text-3xl font-bold text-crime-light">Investigation Tracking</h1>
        <p className="text-muted-foreground">Manage ongoing investigations and track case progress</p>
      </div>

      <Card className="bg-crime-dark border-muted">
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-crime-light">Active Investigations</CardTitle>
              <CardDescription>Showing {filteredInvestigations.length} investigation cases</CardDescription>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
              <Input 
                placeholder="Filter cases..." 
                value={filterValue}
                onChange={(e) => setFilterValue(e.target.value)}
                className="w-full sm:w-[250px] bg-secondary border-muted"
              />
              <Button 
                onClick={() => setIsAddNoteDialogOpen(true)}
                className="bg-crime-orange hover:bg-crime-orange-dark text-white"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Case Note
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border border-muted overflow-hidden">
            <Table>
              <TableHeader className="bg-muted">
                <TableRow>
                  <TableHead>Case Number</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Start Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInvestigations.length > 0 ? (
                  filteredInvestigations.map((case_item: any) => (
                    <TableRow key={case_item.casenumber} className="hover:bg-muted/50">
                      <TableCell className="font-medium text-crime-orange">{case_item.casenumber}</TableCell>
                      <TableCell>{case_item.title}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          case_item.status === "open" 
                            ? "bg-green-500/20 text-green-500" 
                            : case_item.status === "ongoing"
                            ? "bg-blue-500/20 text-blue-500"
                            : case_item.status === "closed"
                            ? "bg-gray-500/20 text-gray-500"
                            : "bg-yellow-500/20 text-yellow-500"
                        }`}>
                          {case_item.status?.charAt(0).toUpperCase() + case_item.status?.slice(1) || "Unknown"}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          case_item.priority === "high" 
                            ? "bg-red-500/20 text-red-500" 
                            : case_item.priority === "medium"
                            ? "bg-yellow-500/20 text-yellow-500"
                            : "bg-blue-500/20 text-blue-500"
                        }`}>
                          {case_item.priority?.charAt(0).toUpperCase() + case_item.priority?.slice(1) || "Low"}
                        </span>
                      </TableCell>
                      <TableCell>{case_item.startdate ? new Date(case_item.startdate).toLocaleDateString() : "N/A"}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => {
                              setCurrentCase(case_item);
                              setIsViewCaseDialogOpen(true);
                            }}
                            className="h-8 w-8 text-muted-foreground hover:text-crime-orange"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => {
                              setCurrentCase(case_item);
                              setIsEditCaseDialogOpen(true);
                            }}
                            className="h-8 w-8 text-muted-foreground hover:text-crime-orange"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                      No investigation cases found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Add Note Dialog */}
      <Dialog open={isAddNoteDialogOpen} onOpenChange={setIsAddNoteDialogOpen}>
        <DialogContent className="bg-crime-dark border-muted text-crime-light sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-crime-orange" />
              Add Investigation Note
            </DialogTitle>
            <DialogDescription>
              Add a new note to an investigation case
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="casenumber">Select Case</Label>
              <Select 
                value={newNote.casenumber}
                onValueChange={(value) => setNewNote({...newNote, casenumber: value})}
              >
                <SelectTrigger id="casenumber" className="bg-secondary border-muted">
                  <SelectValue placeholder="Select case" />
                </SelectTrigger>
                <SelectContent>
                  {investigations.map((case_item: any) => (
                    <SelectItem key={case_item.casenumber} value={case_item.casenumber.toString()}>
                      {case_item.casenumber} - {case_item.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Note Text</Label>
              <Textarea 
                id="notes" 
                value={newNote.notes}
                onChange={(e) => setNewNote({...newNote, notes: e.target.value})}
                className="h-32 bg-secondary border-muted"
                placeholder="Enter investigation update or note..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsAddNoteDialogOpen(false)}
              className="border-muted text-muted-foreground hover:text-white"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleAddNote}
              className="bg-crime-orange hover:bg-crime-orange-dark text-white"
              disabled={!newNote.casenumber || !newNote.notes}
            >
              Add Note
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Case Dialog */}
      <Dialog open={isViewCaseDialogOpen} onOpenChange={setIsViewCaseDialogOpen}>
        <DialogContent className="bg-crime-dark border-muted text-crime-light sm:max-w-[700px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BarChart className="h-5 w-5 text-crime-orange" />
              Investigation Details: {currentCase?.casenumber}
            </DialogTitle>
            <DialogDescription>
              Viewing details for the selected investigation
            </DialogDescription>
          </DialogHeader>
          {currentCase && (
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <div className="text-sm text-muted-foreground">Case Title</div>
                  <div className="text-crime-light font-medium">{currentCase.title}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Status</div>
                  <div>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      currentCase.status === "open" 
                        ? "bg-green-500/20 text-green-500" 
                        : currentCase.status === "ongoing"
                        ? "bg-blue-500/20 text-blue-500"
                        : currentCase.status === "closed"
                        ? "bg-gray-500/20 text-gray-500"
                        : "bg-yellow-500/20 text-yellow-500"
                    }`}>
                      {currentCase.status?.charAt(0).toUpperCase() + currentCase.status?.slice(1) || "Unknown"}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Priority</div>
                  <div>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      currentCase.priority === "high" 
                        ? "bg-red-500/20 text-red-500" 
                        : currentCase.priority === "medium"
                        ? "bg-yellow-500/20 text-yellow-500"
                        : "bg-blue-500/20 text-blue-500"
                    }`}>
                      {currentCase.priority?.charAt(0).toUpperCase() + currentCase.priority?.slice(1) || "Low"}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Start Date</div>
                  <div className="flex items-center gap-1 text-crime-light">
                    <Calendar className="h-3 w-3" />
                    {currentCase.startdate ? new Date(currentCase.startdate).toLocaleDateString() : "N/A"}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Actions</div>
                  <div className="text-crime-light">
                    {currentCase.actions || "No actions recorded"}
                  </div>
                </div>
              </div>

              {currentCase.notes && (
                <div>
                  <div className="text-sm text-muted-foreground">Notes</div>
                  <div className="text-crime-light mt-1 p-3 bg-muted rounded-md">
                    {currentCase.notes}
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button 
              onClick={() => setIsViewCaseDialogOpen(false)}
              className="bg-crime-orange hover:bg-crime-orange-dark text-white"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Case Dialog */}
      <Dialog open={isEditCaseDialogOpen} onOpenChange={setIsEditCaseDialogOpen}>
        <DialogContent className="bg-crime-dark border-muted text-crime-light sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5 text-crime-orange" />
              Update Investigation: {currentCase?.casenumber}
            </DialogTitle>
            <DialogDescription>
              Update the status and details of this investigation
            </DialogDescription>
          </DialogHeader>
          {currentCase && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-status">Status</Label>
                <Select 
                  value={currentCase.status || ""}
                  onValueChange={(value) => setCurrentCase({...currentCase, status: value})}
                >
                  <SelectTrigger id="edit-status" className="bg-secondary border-muted">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="ongoing">Ongoing</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-priority">Priority</Label>
                <Select 
                  value={currentCase.priority || ""}
                  onValueChange={(value) => setCurrentCase({...currentCase, priority: value})}
                >
                  <SelectTrigger id="edit-priority" className="bg-secondary border-muted">
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsEditCaseDialogOpen(false)}
              className="border-muted text-muted-foreground hover:text-white"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleUpdateCase}
              className="bg-crime-orange hover:bg-crime-orange-dark text-white"
            >
              Update Case
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Investigations;
