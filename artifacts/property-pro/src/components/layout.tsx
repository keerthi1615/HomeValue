import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Home, LayoutDashboard, List, PlusCircle, Building } from "lucide-react";

export function Navbar() {
  const [location] = useLocation();
  const isAdmin = location.startsWith('/admin');

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="container max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-primary font-serif font-bold text-xl hover:opacity-90 transition-opacity">
          <Home className="h-6 w-6" />
          <span>Aangan</span>
        </Link>
        
        <div className="flex items-center gap-6 text-sm font-medium">
          {!isAdmin ? (
            <>
              <Link href="/recommendations" className={cn("hover:text-primary transition-colors", location.startsWith("/recommendations") ? "text-primary" : "text-muted-foreground")}>
                Browse Ideas
              </Link>
              <Link href="/submit" className="bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 transition-colors shadow-sm">
                Get My Report
              </Link>
            </>
          ) : (
            <Link href="/" className="text-muted-foreground hover:text-primary transition-colors">
              Exit Admin
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const links = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/properties", label: "Properties", icon: Building },
    { href: "/admin/recommendations", label: "Recommendations", icon: List },
    { href: "/admin/recommendations/new", label: "New Recommendation", icon: PlusCircle },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      <Navbar />
      <div className="flex-1 container max-w-6xl mx-auto px-4 py-8 grid md:grid-cols-[240px_1fr] gap-8">
        <aside className="space-y-2">
          <div className="font-serif font-semibold text-lg mb-4 px-3 text-foreground">Admin Portal</div>
          <nav className="flex flex-col gap-1">
            {links.map((link) => {
              const active = location === link.href;
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-md transition-all text-sm font-medium",
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </aside>
        <main className="min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
