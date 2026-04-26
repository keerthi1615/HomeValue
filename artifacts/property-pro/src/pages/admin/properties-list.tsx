import { Link } from "wouter";
import { 
  useListProperties,
  useUpdateProperty,
  getListPropertiesQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ExternalLink } from "lucide-react";
import { formatMoneyRupees } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export default function AdminPropertiesList() {
  const { data: properties, isLoading } = useListProperties();
  const updateProperty = useUpdateProperty();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleStatusChange = (id: number, newStatus: "new" | "in_review" | "completed") => {
    updateProperty.mutate({ id, data: { status: newStatus } }, {
      onSuccess: () => {
        toast({ title: "Status updated" });
        queryClient.setQueryData(getListPropertiesQueryKey(), (old: any) => {
          if (!old) return old;
          return old.map((p: any) => p.id === id ? { ...p, status: newStatus } : p);
        });
      },
      onError: (err) => {
        toast({ variant: "destructive", title: "Error", description: err.message });
      }
    });
  };

  const formatLakhs = (lakhs: number) => {
    if (lakhs >= 100) return `₹${(lakhs / 100).toFixed(2)} Cr`;
    return `₹${lakhs.toFixed(2)}L`;
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-serif mb-2">Properties</h1>
          <p className="text-muted-foreground">View and manage user property submissions.</p>
        </div>

        <div className="bg-card border border-border rounded-lg overflow-hidden shadow-sm">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead>Owner</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Details</TableHead>
                <TableHead>Budget</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Report</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array(5).fill(0).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-10 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : properties && properties.length > 0 ? (
                properties.map((prop) => (
                  <TableRow key={prop.id}>
                    <TableCell>
                      <p className="font-medium">{prop.ownerName}</p>
                      <p className="text-xs text-muted-foreground">{prop.contactEmail}</p>
                    </TableCell>
                    <TableCell>
                      <p className="font-medium">{prop.locality}</p>
                      <p className="text-xs text-muted-foreground">{prop.city}</p>
                    </TableCell>
                    <TableCell className="text-sm">
                      <p>{prop.propertyType.replace('_', ' ')} • {prop.bhkConfig}</p>
                      <p className="text-xs text-muted-foreground">{prop.carpetAreaSqft} sqft • {formatLakhs(prop.currentValueLakhs)}</p>
                    </TableCell>
                    <TableCell className="font-medium text-primary">
                      {formatLakhs(prop.renovationBudgetLakhs)}
                    </TableCell>
                    <TableCell>
                      <Select 
                        value={prop.status} 
                        onValueChange={(val: any) => handleStatusChange(prop.id, val)}
                        disabled={updateProperty.isPending}
                      >
                        <SelectTrigger className="w-[130px] h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="new"><Badge variant="default" className="w-full justify-center">New</Badge></SelectItem>
                          <SelectItem value="in_review"><Badge variant="outline" className="w-full justify-center">In Review</Badge></SelectItem>
                          <SelectItem value="completed"><Badge variant="secondary" className="w-full justify-center">Completed</Badge></SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={`/properties/${prop.id}`} className="inline-flex items-center justify-center w-8 h-8 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-primary" title="View Report">
                        <ExternalLink className="w-4 h-4" />
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                    No properties found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </AdminLayout>
  );
}
