import { Link } from "wouter";
import { 
  useGetDashboardSummary, 
  useListRecentProperties,
  useListRecommendationCategories 
} from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building, List, PiggyBank, TrendingUp, ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { formatMoneyRupees } from "@/lib/utils";

export default function AdminDashboard() {
  const { data: summary, isLoading: isLoadingSummary } = useGetDashboardSummary();
  const { data: recentProperties, isLoading: isLoadingProperties } = useListRecentProperties({ limit: 8 });
  const { data: categories, isLoading: isLoadingCategories } = useListRecommendationCategories();

  const formatLakhs = (lakhs: number) => {
    if (lakhs >= 100) return `₹${(lakhs / 100).toFixed(2)} Cr`;
    return `₹${lakhs.toFixed(2)}L`;
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-serif mb-2">Dashboard</h1>
          <p className="text-muted-foreground">Overview of platform metrics and recent submissions.</p>
        </div>

        {isLoadingSummary ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array(4).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full" />
            ))}
          </div>
        ) : summary && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Properties</CardTitle>
                <Building className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{summary.totalProperties}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Recommendations</CardTitle>
                <List className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{summary.totalRecommendations}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Avg Budget</CardTitle>
                <PiggyBank className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatLakhs(summary.averageBudgetLakhs)}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Avg Value Uplift</CardTitle>
                <TrendingUp className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">+{summary.averageValueUpliftPercent.toFixed(1)}%</div>
              </CardContent>
            </Card>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-8">
          <Card>
            <CardHeader className="pb-4 border-b border-border/50">
              <CardTitle className="text-lg">Recent Properties</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 px-0">
              {isLoadingProperties ? (
                <div className="px-6 space-y-4">
                  {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
                </div>
              ) : recentProperties?.length ? (
                <div className="divide-y border-border/50">
                  {recentProperties.map(prop => (
                    <div key={prop.id} className="flex justify-between items-center px-6 py-3 hover:bg-muted/30 transition-colors">
                      <div>
                        <Link href={`/properties/${prop.id}`} className="font-medium hover:text-primary transition-colors">
                          {prop.locality}, {prop.city}
                        </Link>
                        <p className="text-xs text-muted-foreground">{prop.ownerName} • {prop.propertyType.replace('_', ' ')}</p>
                      </div>
                      <Badge variant={prop.status === 'new' ? 'default' : prop.status === 'completed' ? 'secondary' : 'outline'} className="capitalize">
                        {prop.status.replace('_', ' ')}
                      </Badge>
                    </div>
                  ))}
                  <div className="p-4 text-center">
                    <Link href="/admin/properties" className="text-sm text-primary font-medium flex items-center justify-center gap-1">
                      View all properties <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="p-6 text-center text-muted-foreground">No properties found.</div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4 border-b border-border/50">
              <CardTitle className="text-lg">Recommendation Categories</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 px-0">
              {isLoadingCategories ? (
                <div className="px-6 space-y-4">
                  {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
                </div>
              ) : categories?.length ? (
                <div className="divide-y border-border/50">
                  {categories.map(cat => (
                    <div key={cat.category} className="flex justify-between items-center px-6 py-3">
                      <div>
                        <p className="font-medium">{cat.category}</p>
                        <p className="text-xs text-muted-foreground">{cat.count} items</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground mb-0.5">Avg ROI</p>
                        <Badge className="bg-green-100 text-green-800 hover:bg-green-100 border-0">{cat.averageRoi.toFixed(0)}</Badge>
                      </div>
                    </div>
                  ))}
                  <div className="p-4 text-center">
                    <Link href="/admin/recommendations" className="text-sm text-primary font-medium flex items-center justify-center gap-1">
                      Manage recommendations <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="p-6 text-center text-muted-foreground">No categories found.</div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
