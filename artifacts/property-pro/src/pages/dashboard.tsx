import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useListMyProperties } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoneyRupees } from "@/lib/utils";
import { Building, PlusCircle, ExternalLink, ArrowRight } from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: properties, isLoading } = useListMyProperties();

  const formatLakhs = (lakhs: number) => {
    if (lakhs >= 100) return `₹${(lakhs / 100).toFixed(2)} Cr`;
    return `₹${lakhs.toFixed(2)}L`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-muted/10">
      <Navbar />
      
      <main className="flex-1 container max-w-5xl mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-serif font-bold mb-2">Welcome, {user?.name}</h1>
            <p className="text-muted-foreground">Manage your properties and view your personalized reports.</p>
          </div>
          <Button asChild className="shrink-0">
            <Link href="/submit">
              <PlusCircle className="w-4 h-4 mr-2" /> Submit a New Property
            </Link>
          </Button>
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-bold border-b pb-2">Your Properties</h2>
          
          {isLoading ? (
            <div className="grid md:grid-cols-2 gap-6">
              {Array(2).fill(0).map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <CardHeader className="pb-2">
                    <Skeleton className="h-6 w-1/2 mb-2" />
                    <Skeleton className="h-4 w-1/3" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-20 w-full mb-4" />
                    <Skeleton className="h-10 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : properties && properties.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-6">
              {properties.map((prop) => (
                <Card key={prop.id} className="flex flex-col h-full hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3 flex-row items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{prop.locality}, {prop.city}</CardTitle>
                      <CardDescription className="mt-1">
                        {prop.propertyType.replace('_', ' ')} • {prop.bhkConfig}
                      </CardDescription>
                    </div>
                    <Badge variant={prop.status === 'new' ? 'default' : prop.status === 'completed' ? 'secondary' : 'outline'} className="capitalize">
                      {prop.status.replace('_', ' ')}
                    </Badge>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col justify-end pt-0">
                    <div className="grid grid-cols-2 gap-4 text-sm bg-muted/50 p-4 rounded-lg mb-4">
                      <div>
                        <p className="text-muted-foreground text-xs mb-1">Carpet Area</p>
                        <p className="font-medium">{prop.carpetAreaSqft} sqft</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs mb-1">Current Value</p>
                        <p className="font-medium">{formatLakhs(prop.currentValueLakhs)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs mb-1">Budget</p>
                        <p className="font-medium text-primary">{formatLakhs(prop.renovationBudgetLakhs)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs mb-1">Age</p>
                        <p className="font-medium">{prop.ageYears} years</p>
                      </div>
                    </div>
                    <Button asChild variant="outline" className="w-full">
                      <Link href={`/properties/${prop.id}`}>
                        View Full Report <ExternalLink className="w-4 h-4 ml-2" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-12 text-center border-dashed">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <Building className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-bold mb-2">No properties yet</h3>
              <p className="text-muted-foreground max-w-md mx-auto mb-6">
                Submit your first property to receive a tailored report with renovation recommendations and ROI estimates.
              </p>
              <Button asChild>
                <Link href="/submit">Submit Property</Link>
              </Button>
            </Card>
          )}

          <div className="mt-12 p-6 bg-primary/5 rounded-2xl border border-primary/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-lg mb-1">Need inspiration?</h3>
              <p className="text-muted-foreground text-sm">Browse our database of high-ROI renovation ideas tailored for Indian homes.</p>
            </div>
            <Button asChild variant="secondary" className="shrink-0 bg-white">
              <Link href="/recommendations">
                Explore Ideas <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
