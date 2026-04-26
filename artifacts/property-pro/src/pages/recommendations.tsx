import { useState } from "react";
import { Link } from "wouter";
import { 
  useListRecommendations, 
  useListRecommendationCategories 
} from "@workspace/api-client-react";
import { formatMoneyRupees } from "@/lib/utils";
import { Navbar } from "@/components/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Skeleton } from "@/components/ui/skeleton";
import { Paintbrush, FilterX } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Recommendations() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [maxBudget, setMaxBudget] = useState<number[]>([1000000]); // Default 10L

  const { data: categories, isLoading: categoriesLoading } = useListRecommendationCategories();
  
  const { data: recommendations, isLoading } = useListRecommendations({
    category: selectedCategory !== "all" ? selectedCategory : undefined,
    maxBudget: maxBudget[0]
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 bg-muted/20">
        <div className="container max-w-6xl mx-auto px-4 py-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <h1 className="text-3xl font-serif font-bold text-foreground mb-2">Browse Ideas</h1>
              <p className="text-muted-foreground">Discover high-ROI ways to improve your property's value.</p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 items-end bg-card p-4 rounded-xl shadow-sm border border-border">
              <div className="w-full sm:w-48">
                <p className="text-xs font-medium text-muted-foreground mb-2">Category</p>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {!categoriesLoading && categories?.map(c => (
                      <SelectItem key={c.category} value={c.category}>{c.category}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="w-full sm:w-64 pt-2">
                <div className="flex justify-between items-center mb-3">
                  <p className="text-xs font-medium text-muted-foreground">Max Budget</p>
                  <p className="text-xs font-bold text-primary">{formatMoneyRupees(maxBudget[0])}</p>
                </div>
                <Slider
                  defaultValue={[1000000]}
                  max={5000000}
                  step={50000}
                  value={maxBudget}
                  onValueChange={setMaxBudget}
                  className="mb-1"
                />
              </div>

              {(selectedCategory !== "all" || maxBudget[0] !== 1000000) && (
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => { setSelectedCategory("all"); setMaxBudget([1000000]); }}
                  title="Clear filters"
                >
                  <FilterX className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>

          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array(6).fill(0).map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <Skeleton className="h-48 w-full" />
                  <CardHeader>
                    <Skeleton className="h-6 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-full" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-10 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : recommendations && recommendations.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendations.map((rec) => (
                <Link key={rec.id} href={`/recommendations/${rec.id}`}>
                  <Card className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer h-full flex flex-col group border-border/60 bg-card">
                    <div className="aspect-video relative bg-muted overflow-hidden">
                      {rec.imageUrl ? (
                        <img src={rec.imageUrl} alt={rec.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-secondary/10">
                          <Paintbrush className="w-12 h-12 text-secondary/40" />
                        </div>
                      )}
                      <div className="absolute top-3 left-3 flex gap-2">
                        <Badge className="bg-background/90 text-foreground backdrop-blur-sm border-0">{rec.category}</Badge>
                      </div>
                    </div>
                    <CardHeader className="pb-3 flex-1">
                      <CardTitle className="text-xl group-hover:text-primary transition-colors">{rec.title}</CardTitle>
                      <CardDescription className="line-clamp-2 mt-2">{rec.shortDescription}</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex justify-between items-center text-sm border-t border-border/50 pt-4 mt-2">
                        <div>
                          <p className="text-muted-foreground text-xs">Est. Cost</p>
                          <p className="font-medium text-foreground">{formatMoneyRupees(rec.costMin)} - {formatMoneyRupees(rec.costMax)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-muted-foreground text-xs">Value Uplift</p>
                          <p className="font-bold text-green-600">~{rec.valueUpliftPercent}%</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-24 bg-card rounded-xl border border-border shadow-sm">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <Paintbrush className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-bold mb-2">No recommendations found</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                Try adjusting your filters or increasing your maximum budget to see more ideas.
              </p>
              <Button 
                variant="outline" 
                className="mt-6"
                onClick={() => { setSelectedCategory("all"); setMaxBudget([5000000]); }}
              >
                Clear Filters
              </Button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
