import { Link } from "wouter";
import { useListTopRecommendations } from "@workspace/api-client-react";
import { formatMoneyRupees } from "@/lib/utils";
import { Navbar } from "@/components/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Home as HomeIcon, CheckCircle2, TrendingUp, Paintbrush } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { data: topRecommendations, isLoading } = useListTopRecommendations({ limit: 3 });

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative py-24 md:py-32 overflow-hidden border-b border-border/50">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-secondary/5 -z-10" />
          <div className="container max-w-6xl mx-auto px-4 grid md:grid-cols-2 gap-12 items-center">
            <div className="max-w-2xl space-y-8">
              <Badge variant="secondary" className="px-3 py-1 font-medium bg-secondary/20 text-secondary-foreground border-0">
                Tailored for Indian Homes
              </Badge>
              <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground leading-tight tracking-tight">
                Unlock the hidden value in your home.
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed">
                Whether you're planning to sell your 2BHK in Pune or upgrade your family home in Lucknow, get personalized renovation recommendations to maximize your returns.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/submit" className="inline-flex justify-center items-center gap-2 bg-primary text-primary-foreground px-8 py-4 rounded-lg font-medium hover:bg-primary/90 transition-all shadow-md hover:shadow-lg text-lg">
                  Get My Free Report <ArrowRight className="w-5 h-5" />
                </Link>
                <Link href="/recommendations" className="inline-flex justify-center items-center gap-2 bg-white text-foreground border border-border px-8 py-4 rounded-lg font-medium hover:bg-accent transition-all text-lg">
                  Browse Ideas
                </Link>
              </div>
            </div>
            
            <div className="relative">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl border border-border bg-muted">
                <img 
                  src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80" 
                  alt="Beautiful Indian Home Interior" 
                  className="w-full h-full object-cover"
                />
              </div>
              
              <div className="absolute -bottom-6 -left-6 bg-card p-6 rounded-xl shadow-xl border border-border max-w-xs animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300">
                <div className="flex items-center gap-4 mb-2">
                  <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground font-medium">Estimated Value Uplift</p>
                    <p className="text-xl font-bold text-foreground">+12.5% (₹15L)</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="py-20 bg-card">
          <div className="container max-w-6xl mx-auto px-4">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-3xl font-serif font-bold mb-4">Smart decisions, backed by data.</h2>
              <p className="text-lg text-muted-foreground">We analyze local market trends and renovation costs to give you actionable advice for your property.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: HomeIcon,
                  title: "1. Tell us about your home",
                  desc: "Share basic details like location, carpet area, age, and your primary goal (resale vs comfort)."
                },
                {
                  icon: Paintbrush,
                  title: "2. Get tailored ideas",
                  desc: "Receive curated recommendations ranging from quick fixes like repainting to deep upgrades like modular kitchens."
                },
                {
                  icon: CheckCircle2,
                  title: "3. See the ROI",
                  desc: "Review estimated costs against projected value uplift to make confident investment decisions."
                }
              ].map((step, i) => (
                <div key={i} className="bg-background rounded-2xl p-8 border border-border shadow-sm">
                  <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-6">
                    <step.icon className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{step.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Top Recommendations */}
        <section className="py-24">
          <div className="container max-w-6xl mx-auto px-4">
            <div className="flex justify-between items-end mb-12">
              <div className="max-w-2xl">
                <h2 className="text-3xl font-serif font-bold mb-4">High-Impact Upgrades</h2>
                <p className="text-lg text-muted-foreground">These projects consistently deliver the best return on investment for Indian homes.</p>
              </div>
              <Link href="/recommendations" className="hidden sm:flex items-center gap-2 text-primary font-medium hover:underline">
                View all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {isLoading ? (
                Array(3).fill(0).map((_, i) => (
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
                ))
              ) : topRecommendations?.map((rec) => (
                <Link key={rec.id} href={`/recommendations/${rec.id}`}>
                  <Card className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer h-full flex flex-col group border-border/60">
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
                          <p className="text-muted-foreground">Est. Cost</p>
                          <p className="font-medium text-foreground">{formatMoneyRupees(rec.costMin)} - {formatMoneyRupees(rec.costMax)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-muted-foreground">Value Uplift</p>
                          <p className="font-bold text-green-600">~{rec.valueUpliftPercent}%</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
            
            <div className="mt-8 sm:hidden text-center">
              <Link href="/recommendations" className="inline-flex items-center gap-2 text-primary font-medium">
                View all ideas <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-card border-t py-12 text-center text-muted-foreground">
        <div className="container max-w-6xl mx-auto px-4 flex flex-col items-center">
          <div className="flex items-center gap-2 text-foreground font-serif font-bold text-xl mb-6 opacity-80">
            <HomeIcon className="h-6 w-6 text-primary" />
            <span>HomeValue</span>
          </div>
          <p className="mb-6 max-w-md">Helping Indian homeowners make smart, data-driven decisions to improve their property's value.</p>
          <div className="flex gap-6 text-sm">
            <Link href="/" className="hover:text-primary transition-colors">Home</Link>
            <Link href="/recommendations" className="hover:text-primary transition-colors">Ideas</Link>
            <Link href="/submit" className="hover:text-primary transition-colors">Get Report</Link>
            <Link href="/admin" className="hover:text-primary transition-colors">Admin</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
