
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SearchIcon, Database, FileSearch, FilterX, Code, Calendar } from "lucide-react";
import { format, parse, isValid } from "date-fns";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";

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
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [dateFilterType, setDateFilterType] = useState<"exact" | "month">("exact");
  const [dateSearchValue, setDateSearchValue] = useState("");

  const handleBasicSearch = () => {
    setIsSearching(true);
    // Simulate API call with date filtering
    setTimeout(() => {
      let filteredResults = [...mockResults];
      
      // Apply text search if term exists
      if (searchTerm) {
        filteredResults = filteredResults.filter(record => 
          record.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
          record.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
          record.location.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }
      
      // Apply date filtering if a date is selected
      if (date) {
        if (dateFilterType === "exact") {
          // Filter by exact date
          const formattedSearchDate = format(date, "yyyy-MM-dd");
          filteredResults = filteredResults.filter(record => record.date === formattedSearchDate);
        } else if (dateFilterType === "month") {
          // Filter by month
          const searchMonth = date.getMonth();
          const searchYear = date.getFullYear();
          filteredResults = filteredResults.filter(record => {
            const recordDate = new Date(record.date);
            return recordDate.getMonth() === searchMonth && recordDate.getFullYear() === searchYear;
          });
        }
      }
      
      // Apply manual date search if date search value exists
      if (!date && dateSearchValue) {
        // Try to match various date formats/descriptions
        if (dateSearchValue.toLowerCase().includes("march")) {
          filteredResults = filteredResults.filter(record => {
            const recordDate = new Date(record.date);
            return recordDate.getMonth() === 2; // March is month 2 (0-indexed)
          });
        } else if (dateSearchValue.toLowerCase().includes("april")) {
          filteredResults = filteredResults.filter(record => {
            const recordDate = new Date(record.date);
            return recordDate.getMonth() === 3; // April is month 3 (0-indexed)
          });
        } else if (dateSearchValue.toLowerCase().includes("may")) {
          filteredResults = filteredResults.filter(record => {
            const recordDate = new Date(record.date);
            return recordDate.getMonth() === 4; // May is month 4 (0-indexed)
          });
        } else if (dateSearchValue.toLowerCase().includes("january")) {
          filteredResults = filteredResults.filter(record => {
            const recordDate = new Date(record.date);
            return recordDate.getMonth() === 0; // January is month 0 (0-indexed)
          });
        } else if (dateSearchValue.toLowerCase().includes("february")) {
          filteredResults = filteredResults.filter(record => {
            const recordDate = new Date(record.date);
            return recordDate.getMonth() === 1; // February is month 1 (0-indexed)
          });
        } else {
          // Try to parse the date string in various formats
          const possibleFormats = ["yyyy-MM-dd", "MM/dd/yyyy", "dd/MM/yyyy", "MMMM yyyy", "MMMM"];
          
          let matchedDate: Date | null = null;
          for (const dateFormat of possibleFormats) {
            const parsedDate = parse(dateSearchValue, dateFormat, new Date());
            if (isValid(parsedDate)) {
              matchedDate = parsedDate;
              break;
            }
          }
          
          if (matchedDate) {
            // If it looks like just a month was entered
            if (dateSearchValue.length <= 5) {
              const searchMonth = matchedDate.getMonth();
              filteredResults = filteredResults.filter(record => {
                const recordDate = new Date(record.date);
                return recordDate.getMonth() === searchMonth;
              });
            } else {
              // Full date match
              const formattedSearchDate = format(matchedDate, "yyyy-MM-dd");
              filteredResults = filteredResults.filter(record => record.date === formattedSearchDate);
            }
          }
        }
      }
      
      setResults(filteredResults);
      setIsSearching(false);
    }, 1000);
  };

  const handleComplexSearch = () => {
    setIsSearching(true);
    // Simulate API call for complex query with date handling
    setTimeout(() => {
      // For demo purposes, check if the complex query contains date-related terms
      let filteredResults = [...mockResults];
      
      if (complexQuery.toLowerCase().includes("march")) {
        filteredResults = filteredResults.filter(record => {
          const recordDate = new Date(record.date);
          return recordDate.getMonth() === 2; // March is month 2 (0-indexed)
        });
      } else if (complexQuery.toLowerCase().includes("february")) {
        filteredResults = filteredResults.filter(record => {
          const recordDate = new Date(record.date);
          return recordDate.getMonth() === 1; // February is month 1 (0-indexed)
        });
      } else if (complexQuery.toLowerCase().includes("january")) {
        filteredResults = filteredResults.filter(record => {
          const recordDate = new Date(record.date);
          return recordDate.getMonth() === 0; // January is month 0 (0-indexed)
        });
      } else if (complexQuery.toLowerCase().includes("2025-03")) {
        // Match records from March 2025
        filteredResults = filteredResults.filter(record => record.date.startsWith("2025-03"));
      } else if (complexQuery.toLowerCase().includes("where date")) {
        // Basic SQL-like date filtering
        const datePattern = /date\s*[=><]\s*['"]([^'"]+)['"]/i;
        const match = complexQuery.match(datePattern);
        
        if (match && match[1]) {
          const dateValue = match[1];
          
          if (dateValue.includes("2025-03")) {
            filteredResults = filteredResults.filter(record => record.date.startsWith("2025-03"));
          } else {
            filteredResults = filteredResults.filter(record => record.date === dateValue);
          }
        }
      }
      
      setResults(filteredResults);
      setIsSearching(false);
    }, 1500);
  };

  const clearSearch = () => {
    setSearchTerm("");
    setComplexQuery("");
    setResults(null);
    setDate(undefined);
    setDateSearchValue("");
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
              <div className="flex flex-col gap-4">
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
                </div>
                
                {/* Date search section */}
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1 flex flex-col sm:flex-row gap-2 items-center">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-2 text-crime-orange" />
                      <span className="text-sm text-muted-foreground">Date Filter:</span>
                    </div>
                    
                    <div className="flex gap-2 items-center w-full">
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button 
                            variant="outline" 
                            className="w-full md:w-[200px] justify-start text-left font-normal bg-secondary border-muted"
                          >
                            {date ? (
                              dateFilterType === "exact" 
                                ? format(date, "yyyy-MM-dd")
                                : format(date, "MMMM yyyy")
                            ) : (
                              <span className="text-muted-foreground">Pick a date</span>
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <div className="p-2 flex gap-2">
                            <Button 
                              variant={dateFilterType === "exact" ? "default" : "outline"}
                              size="sm"
                              onClick={() => setDateFilterType("exact")}
                              className={dateFilterType === "exact" ? "bg-crime-orange hover:bg-crime-orange-dark" : ""}
                            >
                              Exact Date
                            </Button>
                            <Button 
                              variant={dateFilterType === "month" ? "default" : "outline"}
                              size="sm"
                              onClick={() => setDateFilterType("month")}
                              className={dateFilterType === "month" ? "bg-crime-orange hover:bg-crime-orange-dark" : ""}
                            >
                              Month Only
                            </Button>
                          </div>
                          <CalendarComponent
                            mode="single"
                            selected={date}
                            onSelect={setDate}
                            initialFocus
                            className="p-3 pointer-events-auto"
                          />
                        </PopoverContent>
                      </Popover>
                      
                      <span className="text-muted-foreground">or</span>
                      
                      <Input
                        placeholder="Enter month (e.g., 'March' or '2025-03')"
                        value={dateSearchValue}
                        onChange={(e) => {
                          setDateSearchValue(e.target.value);
                          // Clear the date picker if manual input is used
                          if (e.target.value) setDate(undefined);
                        }}
                        className="bg-secondary border-muted flex-1"
                      />
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    onClick={handleBasicSearch} 
                    disabled={isSearching || (!searchTerm && !date && !dateSearchValue)}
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
                    placeholder="Example: SELECT * FROM cases WHERE date = '2025-03-15' OR (date >= '2025-03-01' AND date <= '2025-03-31')"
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
                  {results.length > 0 ? (
                    results.map((record) => (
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
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="h-24 text-center">
                        No results found. Try adjusting your search criteria.
                      </TableCell>
                    </TableRow>
                  )}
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
