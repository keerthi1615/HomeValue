import { useParams, Link } from "wouter";
import { 
  useGetProperty, 
  getGetPropertyQueryKey,
  useGetPropertyRecommendations,
  getGetPropertyRecommendationsQueryKey
} from "@workspace/api-client-react";
import { Navbar } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { formatMoneyRupees } from "@/lib/utils";
import { ArrowLeft, Home, MapPin, IndianRupee, Clock, AlertTriangle, TrendingUp, Sparkles, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PropertyResult() {
  const { id } = useParams();
  const propertyId = parseInt(id || "0", 10);
  
  const { data: property, isLoading: isPropertyLoading } = useGetProperty(propertyId, {
    query: { enabled: !!propertyId, queryKey: getGetPropertyQueryKey(propertyId) }
  });

  const { data: report, isLoading: isReportLoading } = useGetPropertyRecommendations(propertyId, {
    query: { enabled: !!propertyId, queryKey: getGetPropertyRecommendationsQueryKey(propertyId) }
  });

  const formatLakhs = (lakhs: number) => {
    if (lakhs >= 100) {
      return `₹${(lakhs / 100).toFixed(2)} Cr`;
    }
    return `₹${lakhs.toFixed(2)}L`;
  };

  if (isPropertyLoading || isReportLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 container max-w-5xl mx-auto px-4 py-12">
          <Skeleton className="h-12 w-64 mb-8" />
          <div className="grid md:grid-cols-[1fr_300px] gap-8">
            <div className="space-y-6">
              <Skeleton className="h-64 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
            <div>
              <Skeleton className="h-96 w-full" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!property || !report) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-muted/20">
        <Navbar />
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold mb-2">Report Not Found</h2>
          <p className="text-muted-foreground">The personalized report you're looking for doesn't exist.</p>
          <Button asChild className="mt-6">
            <Link href="/submit">Generate New Report</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-muted/10">
      <Navbar />

      <main className="flex-1 container max-w-5xl mx-auto px-4 py-12">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-2">
              Property Enhancement Report
            </h1>
            <p className="text-muted-foreground text-lg">Personalized recommendations for {property.ownerName}</p>
          </div>
          <Button asChild variant="outline" className="hidden sm:flex">
            <Link href="/submit">
              <ArrowLeft className="mr-2 w-4 h-4" /> New Report
            </Link>
          </Button>
        </div>

        <div className="grid lg:grid-cols-[1fr_350px] gap-8 items-start">
          
          <div className="space-y-8">
            <section>
              <h2 className="text-2xl font-bold mb-6 font-serif flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-primary" /> Top Recommendations
              </h2>
              
              {report.recommendations.length > 0 ? (
                <div className="space-y-4">
                  {report.recommendations.map(rec => (
                    <Card key={rec.id} className="overflow-hidden border-border/60 hover:shadow-md transition-shadow">
                      <div className="grid sm:grid-cols-[160px_1fr] h-full">
                        <div className="bg-muted relative">
                          {rec.imageUrl ? (
                            <img src={rec.imageUrl} alt={rec.title} className="w-full h-full object-cover min-h-[160px]" />
                          ) : (
                            <div className="w-full h-full min-h-[160px] flex items-center justify-center bg-secondary/10">
                              <Building2 className="w-8 h-8 text-secondary/40" />
                            </div>
                          )}
                        </div>
                        <div className="p-5 flex flex-col justify-between">
                          <div>
                            <div className="flex justify-between items-start mb-2">
                              <Badge className="bg-primary/10 text-primary border-0">{rec.category}</Badge>
                              <Badge variant={rec.difficulty === 'easy' ? 'secondary' : rec.difficulty === 'moderate' ? 'default' : 'destructive'} className="capitalize">
                                {rec.difficulty}
                              </Badge>
                            </div>
                            <h3 className="text-xl font-bold mb-1 group-hover:text-primary transition-colors">
                              <Link href={`/recommendations/${rec.id}`}>{rec.title}</Link>
                            </h3>
                            <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                              {rec.shortDescription}
                            </p>
                          </div>
                          
                          <div className="grid grid-cols-3 gap-4 text-sm border-t border-border/50 pt-3">
                            <div>
                              <p className="text-muted-foreground text-xs mb-0.5">Est. Cost</p>
                              <p className="font-semibold text-foreground">{formatMoneyRupees(rec.costMin)}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground text-xs mb-0.5">Timeline</p>
                              <p className="font-semibold text-foreground">{rec.timeWeeks} wks</p>
                            </div>
                            <div className="text-right">
                              <p className="text-muted-foreground text-xs mb-0.5">Value Uplift</p>
                              <p className="font-bold text-green-600">~{rec.valueUpliftPercent}%</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-card rounded-xl border border-border shadow-sm">
                  <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                    <Sparkles className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">No specific recommendations</h3>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    We couldn't find matches for your specific criteria right now. Try increasing your budget or checking back later.
                  </p>
                </div>
              )}
            </section>
          </div>

          <div className="space-y-6">
            <Card className="shadow-sm border-primary/20 bg-primary/5">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">Projected ROI</CardTitle>
                <CardDescription>Based on selected recommendations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center pb-3 border-b border-border/50">
                  <span className="text-muted-foreground text-sm">Est. Total Cost</span>
                  <span className="font-semibold">{formatLakhs(report.estimatedTotalCostLakhs)}</span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-border/50">
                  <span className="text-muted-foreground text-sm">Est. Value Uplift</span>
                  <span className="font-bold text-green-600">+{formatLakhs(report.estimatedValueUpliftLakhs)}</span>
                </div>
                <div className="pt-2">
                  <p className="text-xs text-muted-foreground mb-1">Projected New Value</p>
                  <p className="text-3xl font-bold text-primary">{formatLakhs(report.estimatedNewValueLakhs)}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Home className="w-5 h-5" /> Property Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 mt-0.5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{property.locality}, {property.city}</p>
                    <p className="text-muted-foreground">{property.propertyType.replace('_', ' ')} • {property.bhkConfig}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div>
                    <p className="text-muted-foreground text-xs">Carpet Area</p>
                    <p className="font-medium">{property.carpetAreaSqft} sqft</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Property Age</p>
                    <p className="font-medium">{property.ageYears} years</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Current Value</p>
                    <p className="font-medium">{formatLakhs(property.currentValueLakhs)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Budget Cap</p>
                    <p className="font-medium">{formatLakhs(property.renovationBudgetLakhs)}</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-border/50 mt-2">
                  <p className="text-muted-foreground text-xs mb-1">Primary Goal</p>
                  <Badge variant="outline" className="capitalize bg-muted/50">{property.primaryGoal.replace(/_/g, ' ')}</Badge>
                </div>
              </CardContent>
            </Card>
          </div>

        </div>
      </main>
    </div>
  );
}
