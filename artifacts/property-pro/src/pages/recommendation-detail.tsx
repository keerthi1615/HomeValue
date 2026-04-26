import { useParams } from "wouter";
import { useGetRecommendation, getGetRecommendationQueryKey } from "@workspace/api-client-react";
import { formatMoneyRupees } from "@/lib/utils";
import { Navbar } from "@/components/layout";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Paintbrush, Clock, TrendingUp, AlertTriangle, Home, IndianRupee } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function RecommendationDetail() {
  const { id } = useParams();
  const recommendationId = parseInt(id || "0", 10);
  
  const { data: rec, isLoading } = useGetRecommendation(recommendationId, {
    query: { enabled: !!recommendationId, queryKey: getGetRecommendationQueryKey(recommendationId) }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 container max-w-4xl mx-auto px-4 py-12">
          <Skeleton className="h-8 w-24 mb-6" />
          <Skeleton className="h-12 w-3/4 mb-4" />
          <Skeleton className="h-6 w-full mb-12" />
          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-2"><Skeleton className="h-[400px] w-full" /></div>
            <div><Skeleton className="h-[300px] w-full" /></div>
          </div>
        </main>
      </div>
    );
  }

  if (!rec) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-muted/20">
        <Navbar />
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold mb-2">Recommendation Not Found</h2>
          <p className="text-muted-foreground">The idea you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 bg-background">
        {/* Header Hero */}
        <div className="bg-card border-b border-border py-12">
          <div className="container max-w-4xl mx-auto px-4">
            <Badge className="mb-4 bg-primary/10 text-primary hover:bg-primary/20 border-0">{rec.category}</Badge>
            <h1 className="text-3xl md:text-5xl font-serif font-bold text-foreground mb-4 leading-tight">
              {rec.title}
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-3xl">
              {rec.shortDescription}
            </p>
          </div>
        </div>

        <div className="container max-w-4xl mx-auto px-4 py-12">
          <div className="grid md:grid-cols-[1fr_300px] gap-12">
            
            <div className="space-y-10">
              {rec.imageUrl && (
                <div className="rounded-2xl overflow-hidden shadow-lg border border-border/50">
                  <img src={rec.imageUrl} alt={rec.title} className="w-full h-auto object-cover aspect-[16/9]" />
                </div>
              )}

              <div>
                <h2 className="text-2xl font-serif font-bold mb-4">Why this matters</h2>
                <div className="prose prose-slate max-w-none text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {rec.description}
                </div>
              </div>

              <div>
                <h3 className="text-xl font-bold mb-4 border-b pb-2">Suitable for Property Types</h3>
                <div className="flex flex-wrap gap-2">
                  {rec.propertyTypes.map(pt => (
                    <Badge key={pt} variant="outline" className="text-sm py-1.5 px-3">
                      {pt.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <Card className="bg-card shadow-sm border-border sticky top-24">
                <CardContent className="p-6 space-y-6">
                  
                  <div>
                    <p className="text-sm font-medium text-muted-foreground flex items-center gap-2 mb-1">
                      <IndianRupee className="w-4 h-4" /> Estimated Cost
                    </p>
                    <p className="text-2xl font-bold text-foreground">
                      {formatMoneyRupees(rec.costMin)} - {formatMoneyRupees(rec.costMax)}
                    </p>
                  </div>

                  <div className="bg-green-50 dark:bg-green-950/30 p-4 rounded-xl border border-green-100 dark:border-green-900">
                    <p className="text-sm font-medium text-green-700 dark:text-green-400 flex items-center gap-2 mb-1">
                      <TrendingUp className="w-4 h-4" /> Potential Value Uplift
                    </p>
                    <p className="text-2xl font-bold text-green-800 dark:text-green-500">
                      ~{rec.valueUpliftPercent}%
                    </p>
                    <p className="text-xs text-green-600 dark:text-green-400 mt-1 font-medium">ROI Score: {rec.roiScore}/100</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground flex items-center gap-2 mb-1">
                        <Clock className="w-4 h-4" /> Timeline
                      </p>
                      <p className="font-semibold">{rec.timeWeeks} {rec.timeWeeks === 1 ? 'week' : 'weeks'}</p>
                    </div>
                    
                    <div>
                      <p className="text-sm font-medium text-muted-foreground flex items-center gap-2 mb-1">
                        <AlertTriangle className="w-4 h-4" /> Difficulty
                      </p>
                      <Badge variant={rec.difficulty === 'easy' ? 'secondary' : rec.difficulty === 'moderate' ? 'default' : 'destructive'} className="capitalize">
                        {rec.difficulty}
                      </Badge>
                    </div>
                  </div>

                </CardContent>
              </Card>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
