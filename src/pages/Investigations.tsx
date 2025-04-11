
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Edit, Trash2, Eye, BarChart, Calendar, Clock } from "lucide-react";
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
    case_id: "",
    note_text: "",
    is_confidential: false
  });

  // Fetch cases with their notes from Supabase
  const { data: cases = [], isLoading, refetch } = useQuery({
    queryKey: ['cases'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('cases')
        .select(`
          *,
          case_notes(*)
        `)
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error("Error fetching cases:", error);
        toast.error("Failed to load investigation cases");
        throw error;
      }
      
      return data || [];
    }
  });

  // Fetch users for the dropdown
  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('users')
        .select('user_id, full_name')
        .order('full_name');
      
      if (error) {
        console.error("Error fetching users:", error);
        toast.error("Failed to load users");
        throw error;
      }
      
      return data || [];
    }
  });

  const handleAddNote = async () => {
    try {
      const { data, error } = await supabase
        .from('case_notes')
        .insert([{
          case_id: parseInt(newNote.case_id),
          user_id: 1, // Using a default user ID for now
          note_text: newNote.note_text,
          is_confidential: newNote.is_confidential
        }]);

      if (error) throw error;
      
      setIsAddNoteDialogOpen(false);
      setNewNote({
        case_id: "",
        note_text: "",
        is_confidential: false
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
        .from('cases')
        .update({
          status: currentCase.status,
          priority: currentCase.priority,
          lead_investigator_id: currentCase.lead_investigator_id ? parseInt(currentCase.lead_investigator_id) : null
        })
        .eq('case_id', currentCase.case_id);

      if (error) throw error;
      
      setIsEditCaseDialogOpen(false);
      refetch();
      toast.success("Investigation case updated successfully");
    } catch (error) {
      console.error("Error updating case:", error);
      toast.error("Failed to update investigation case");
    }
  };

  const filteredCases = filterValue 
    ? cases.filter((case_item: any) => 
        case_item.case_title?.toLowerCase().includes(filterValue.toLowerCase()) ||
        case_item.case_number?.toLowerCase().includes(filterValue.toLowerCase()) ||
        case_item.status?.toLowerCase().includes(filterValue.toLowerCase()) ||
        case_item.priority?.toLowerCase().includes(filterValue.toLowerCase())
      )
    : cases;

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
              <CardDescription>Showing {filteredCases.length} investigation cases</CardDescription>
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
                  <TableHead>Notes</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCases.length > 0 ? (
                  filteredCases.map((case_item: any) => (
                    <TableRow key={case_item.case_id} className="hover:bg-muted/50">
                      <TableCell className="font-medium text-crime-orange">{case_item.case_number}</TableCell>
                      <TableCell>{case_item.case_title}</TableCell>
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
                          {case_item.status.charAt(0).toUpperCase() + case_item.status.slice(1)}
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
                          {case_item.priority.charAt(0).toUpperCase() + case_item.priority.slice(1)}
                        </span>
                      </TableCell>
                      <TableCell>{new Date(case_item.start_date).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <span className="bg-muted px-2 py-1 rounded-md text-xs">
                          {case_item.case_notes?.length || 0} notes
                        </span>
                      </TableCell>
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
                    <TableCell colSpan={7} className="h-24 text-center">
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
              <Label htmlFor="case_id">Select Case</Label>
              <Select 
                value={newNote.case_id}
                onValueChange={(value) => setNewNote({...newNote, case_id: value})}
              >
                <SelectTrigger id="case_id" className="bg-secondary border-muted">
                  <SelectValue placeholder="Select case" />
                </SelectTrigger>
                <SelectContent>
                  {cases.map((case_item: any) => (
                    <SelectItem key={case_item.case_id} value={case_item.case_id.toString()}>
                      {case_item.case_number} - {case_item.case_title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="note_text">Note Text</Label>
              <Textarea 
                id="note_text" 
                value={newNote.note_text}
                onChange={(e) => setNewNote({...newNote, note_text: e.target.value})}
                className="h-32 bg-secondary border-muted"
                placeholder="Enter investigation update or note..."
              />
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="is_confidential"
                checked={newNote.is_confidential}
                onChange={(e) => setNewNote({...newNote, is_confidential: e.target.checked})}
                className="rounded border-muted h-4 w-4"
              />
              <Label htmlFor="is_confidential">Mark as confidential</Label>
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
              disabled={!newNote.case_id || !newNote.note_text}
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
              Investigation Details: {currentCase?.case_number}
            </DialogTitle>
            <DialogDescription>
              Viewing details and notes for the selected investigation
            </DialogDescription>
          </DialogHeader>
          {currentCase && (
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <div className="text-sm text-muted-foreground">Case Title</div>
                  <div className="text-crime-light font-medium">{currentCase.case_title}</div>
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
                      {currentCase.status.charAt(0).toUpperCase() + currentCase.status.slice(1)}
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
                      {currentCase.priority.charAt(0).toUpperCase() + currentCase.priority.slice(1)}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Start Date</div>
                  <div className="flex items-center gap-1 text-crime-light">
                    <Calendar className="h-3 w-3" />
                    {new Date(currentCase.start_date).toLocaleDateString()}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">End Date</div>
                  <div className="text-crime-light">
                    {currentCase.end_date ? (
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(currentCase.end_date).toLocaleDateString()}
                      </div>
                    ) : (
                      "Ongoing"
                    )}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Created At</div>
                  <div className="flex items-center gap-1 text-crime-light">
                    <Clock className="h-3 w-3" />
                    {new Date(currentCase.created_at).toLocaleDateString()}
                  </div>
                </div>
              </div>

              {currentCase.description && (
                <div>
                  <div className="text-sm text-muted-foreground">Description</div>
                  <div className="text-crime-light mt-1 p-3 bg-muted rounded-md">
                    {currentCase.description}
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium">Investigation Notes</h3>
                  <span className="text-xs text-muted-foreground">
                    {currentCase.case_notes?.length || 0} notes
                  </span>
                </div>
                
                {currentCase.case_notes && currentCase.case_notes.length > 0 ? (
                  <div className="space-y-3">
                    {currentCase.case_notes.sort((a: any, b: any) => 
                      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
                    ).map((note: any) => (
                      <div key={note.note_id} className="p-3 rounded-md border border-muted">
                        <div className="flex justify-between items-start mb-2">
                          <div className="text-xs text-muted-foreground">
                            {note.is_confidential && (
                              <span className="bg-red-500/20 text-red-500 px-2 py-0.5 rounded-full mr-2">
                                Confidential
                              </span>
                            )}
                            <span>
                              {new Date(note.created_at).toLocaleString()}
                            </span>
                          </div>
                        </div>
                        <p className="text-sm text-crime-light">{note.note_text}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4 text-sm text-muted-foreground">
                    No notes added to this case yet.
                  </div>
                )}
              </div>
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
              Update Investigation: {currentCase?.case_number}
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
                  value={currentCase.status}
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
                  value={currentCase.priority}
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
              <div className="space-y-2">
                <Label htmlFor="edit-lead_investigator">Lead Investigator</Label>
                <Select 
                  value={currentCase.lead_investigator_id?.toString() || ""}
                  onValueChange={(value) => setCurrentCase({...currentCase, lead_investigator_id: value})}
                >
                  <SelectTrigger id="edit-lead_investigator" className="bg-secondary border-muted">
                    <SelectValue placeholder="Select lead investigator" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map((user: any) => (
                      <SelectItem key={user.user_id} value={user.user_id.toString()}>
                        {user.full_name}
                      </SelectItem>
                    ))}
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
