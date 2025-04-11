
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SearchIcon, Database, FileSearch, FilterX, Code } from "lucide-react";

// Mock data for demonstration
const mockResults = [
  { id: "CR-4582", type: "Theft", date: "2025-03-15", location: "Downtown", status: "Open" },
  { id: "CR-3856", type: "Assault", date: "2025-03-10", location: "Northside", status: "Under Investigation" },
  { id: "CR-2105", type: "Fraud", date: "2025-02-28", location: "Westend", status: "Closed" },
  { id: "CR-1290", type: "Vandalism", date: "2025-02-15", location: "South District", status: "Open" },
  { id: "CR-4398", type: "Drug Offense", date: "2025-01-30", location: "East Quarter", status: "Under Investigation" },
];

const Search = () => {
  const [searchType, setSearchType] = useState("basic");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchCategory, setSearchCategory] = useState("all");
  const [complexQuery, setComplexQuery] = useState("");
  const [results, setResults] = useState<typeof mockResults | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const handleBasicSearch = () => {
    setIsSearching(true);
    // Simulate API call
    setTimeout(() => {
      setResults(mockResults.filter(record => 
        record.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.location.toLowerCase().includes(searchTerm.toLowerCase())
      ));
      setIsSearching(false);
    }, 1000);
  };

  const handleComplexSearch = () => {
    setIsSearching(true);
    // Simulate API call for complex query
    setTimeout(() => {
      // For demo purposes, just return the mock results
      setResults(mockResults);
      setIsSearching(false);
    }, 1500);
  };

  const clearSearch = () => {
    setSearchTerm("");
    setComplexQuery("");
    setResults(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-crime-light">Search & Query</h1>
        <p className="text-muted-foreground">Search crime records with basic or complex queries</p>
      </div>

      <Card className="bg-crime-dark border-muted">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-crime-light">Search Database</CardTitle>
              <CardDescription>Find records using different search methods</CardDescription>
            </div>
            <Database className="h-5 w-5 text-crime-orange" />
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={searchType} onValueChange={setSearchType} className="w-full">
            <TabsList className="mb-6 bg-muted">
              <TabsTrigger value="basic" className="data-[state=active]:bg-crime-orange data-[state=active]:text-white">
                Basic Query
              </TabsTrigger>
              <TabsTrigger value="complex" className="data-[state=active]:bg-crime-orange data-[state=active]:text-white">
                Complex Query
              </TabsTrigger>
            </TabsList>

            <TabsContent value="basic">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <Input
                    placeholder="Search for case ID, crime type, location..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-secondary border-muted"
                  />
                </div>
                <Select value={searchCategory} onValueChange={setSearchCategory}>
                  <SelectTrigger className="w-full md:w-[180px] bg-secondary border-muted">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="case_id">Case ID</SelectItem>
                    <SelectItem value="crime_type">Crime Type</SelectItem>
                    <SelectItem value="location">Location</SelectItem>
                    <SelectItem value="status">Status</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex gap-2">
                  <Button 
                    onClick={handleBasicSearch} 
                    disabled={isSearching || !searchTerm}
                    className="bg-crime-orange hover:bg-crime-orange-dark text-white"
                  >
                    {isSearching ? (
                      <span className="flex items-center">
                        <span className="h-4 w-4 mr-2 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
                        Searching...
                      </span>
                    ) : (
                      <>
                        <SearchIcon className="mr-2 h-4 w-4" />
                        Search
                      </>
                    )}
                  </Button>
                  {results && (
                    <Button 
                      variant="outline" 
                      onClick={clearSearch}
                      className="border-muted text-muted-foreground hover:text-white"
                    >
                      <FilterX className="mr-2 h-4 w-4" />
                      Clear
                    </Button>
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="complex">
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">
                    Enter SQL-like query or use advanced search parameters
                  </label>
                  <Textarea 
                    placeholder="Example: SELECT * FROM cases WHERE crime_type = 'Theft' AND date > '2025-01-01' ORDER BY date DESC"
                    value={complexQuery}
                    onChange={(e) => setComplexQuery(e.target.value)}
                    className="h-[100px] bg-secondary border-muted font-mono text-sm"
                  />
                </div>
                <div className="flex gap-2">
                  <Button 
                    onClick={handleComplexSearch} 
                    disabled={isSearching || !complexQuery}
                    className="bg-crime-orange hover:bg-crime-orange-dark text-white"
                  >
                    {isSearching ? (
                      <span className="flex items-center">
                        <span className="h-4 w-4 mr-2 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
                        Executing...
                      </span>
                    ) : (
                      <>
                        <Code className="mr-2 h-4 w-4" />
                        Execute Query
                      </>
                    )}
                  </Button>
                  {results && (
                    <Button 
                      variant="outline" 
                      onClick={clearSearch}
                      className="border-muted text-muted-foreground hover:text-white"
                    >
                      <FilterX className="mr-2 h-4 w-4" />
                      Clear
                    </Button>
                  )}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {results && (
        <Card className="bg-crime-dark border-muted">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-crime-light">Search Results</CardTitle>
                <CardDescription>Found {results.length} matching records</CardDescription>
              </div>
              <FileSearch className="h-5 w-5 text-crime-orange" />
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
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {results.map((record) => (
                    <TableRow key={record.id} className="hover:bg-muted/50 cursor-pointer">
                      <TableCell className="font-medium text-crime-orange">{record.id}</TableCell>
                      <TableCell>{record.type}</TableCell>
                      <TableCell>{record.date}</TableCell>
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
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Search;
