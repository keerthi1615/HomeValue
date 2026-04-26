import { Link } from "wouter";
import { 
  useListRecommendations,
  useDeleteRecommendation,
  getListRecommendationsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PlusCircle, Edit, Trash2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoneyRupees } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export default function AdminRecommendationsList() {
  const { data: recommendations, isLoading } = useListRecommendations();
  const deleteRecommendation = useDeleteRecommendation();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this recommendation?")) {
      deleteRecommendation.mutate({ id }, {
        onSuccess: () => {
          toast({ title: "Deleted successfully" });
          queryClient.invalidateQueries({ queryKey: getListRecommendationsQueryKey() });
        },
        onError: (err) => {
          toast({ variant: "destructive", title: "Error deleting", description: err.message });
        }
      });
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight font-serif mb-2">Recommendations</h1>
            <p className="text-muted-foreground">Manage the pool of improvement ideas.</p>
          </div>
          <Button asChild>
            <Link href="/admin/recommendations/new">
              <PlusCircle className="w-4 h-4 mr-2" /> Add New
            </Link>
          </Button>
        </div>

        <div className="bg-card border border-border rounded-lg overflow-hidden shadow-sm">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Cost Range</TableHead>
                <TableHead>Uplift</TableHead>
                <TableHead>Difficulty</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array(5).fill(0).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-20 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : recommendations && recommendations.length > 0 ? (
                recommendations.map((rec) => (
                  <TableRow key={rec.id}>
                    <TableCell className="font-medium">{rec.title}</TableCell>
                    <TableCell><Badge variant="outline">{rec.category}</Badge></TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {formatMoneyRupees(rec.costMin)} - {formatMoneyRupees(rec.costMax)}
                    </TableCell>
                    <TableCell className="text-green-600 font-medium">+{rec.valueUpliftPercent}%</TableCell>
                    <TableCell>
                      <Badge variant={rec.difficulty === 'easy' ? 'secondary' : rec.difficulty === 'moderate' ? 'default' : 'destructive'} className="capitalize">
                        {rec.difficulty}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button asChild variant="ghost" size="icon" className="h-8 w-8">
                        <Link href={`/admin/recommendations/${rec.id}/edit`}>
                          <Edit className="w-4 h-4" />
                        </Link>
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleDelete(rec.id)} disabled={deleteRecommendation.isPending}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                    No recommendations found.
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
