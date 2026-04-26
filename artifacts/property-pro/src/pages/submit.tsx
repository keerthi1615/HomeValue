import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useLocation } from "wouter";
import { useCreateProperty, getListMyPropertiesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useEffect } from "react";
import { Navbar } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Building2, Home } from "lucide-react";

const formSchema = z.object({
  ownerName: z.string().min(2, "Name is required"),
  contactEmail: z.string().email("Invalid email address"),
  city: z.string().min(2, "City is required"),
  locality: z.string().min(2, "Locality/Area is required"),
  propertyType: z.string().min(1, "Please select property type"),
  bhkConfig: z.string().min(1, "Please select BHK configuration"),
  carpetAreaSqft: z.coerce.number().min(100, "Must be at least 100 sqft"),
  ageYears: z.coerce.number().min(0, "Age cannot be negative"),
  currentValueLakhs: z.coerce.number().min(1, "Current value is required"),
  renovationBudgetLakhs: z.coerce.number().min(0, "Budget cannot be negative"),
  primaryGoal: z.string().min(1, "Please select a goal"),
  notes: z.string().optional()
});

export default function SubmitProperty() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createProperty = useCreateProperty();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      ownerName: user?.name || "",
      contactEmail: user?.email || "",
      city: "",
      locality: "",
      propertyType: "",
      bhkConfig: "",
      carpetAreaSqft: 1000,
      ageYears: 5,
      currentValueLakhs: 50,
      renovationBudgetLakhs: 5,
      primaryGoal: "",
      notes: ""
    }
  });

  useEffect(() => {
    if (user) {
      form.setValue("ownerName", user.name);
      form.setValue("contactEmail", user.email);
    }
  }, [user, form]);

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    createProperty.mutate({ data: values }, {
      onSuccess: (data) => {
        toast({
          title: "Report Generating",
          description: "We are analyzing your property details.",
        });
        queryClient.invalidateQueries({ queryKey: getListMyPropertiesQueryKey() });
        setLocation(`/properties/${data.id}`);
      },
      onError: (err: any) => {
        toast({
          variant: "destructive",
          title: "Submission failed",
          description: err.message || "An unexpected error occurred.",
        });
      }
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-muted/10">
      <Navbar />

      <main className="flex-1 container max-w-3xl mx-auto px-4 py-12">
        <div className="mb-8 text-center max-w-2xl mx-auto">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 text-primary">
            <Home className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-serif font-bold mb-3">Tell us about your property</h1>
          <p className="text-muted-foreground">
            Provide a few details to receive a customized report with renovation recommendations tailored to maximize your home's value in the Indian market.
          </p>
        </div>

        <div className="bg-card border border-border shadow-sm rounded-2xl p-6 md:p-10">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              
              <div className="space-y-6">
                <h3 className="text-xl font-bold border-b pb-2 flex items-center gap-2">
                  <span className="bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-sm">1</span> 
                  Contact Details
                </h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <FormField control={form.control} name="ownerName" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl><Input placeholder="Rahul Sharma" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="contactEmail" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl><Input type="email" placeholder="rahul@example.com" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
              </div>

              <div className="space-y-6">
                <h3 className="text-xl font-bold border-b pb-2 flex items-center gap-2">
                  <span className="bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-sm">2</span> 
                  Location
                </h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <FormField control={form.control} name="city" render={({ field }) => (
                    <FormItem>
                      <FormLabel>City</FormLabel>
                      <FormControl><Input placeholder="e.g., Pune, Bengaluru" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="locality" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Locality / Area</FormLabel>
                      <FormControl><Input placeholder="e.g., Baner, Indiranagar" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
              </div>

              <div className="space-y-6">
                <h3 className="text-xl font-bold border-b pb-2 flex items-center gap-2">
                  <span className="bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-sm">3</span> 
                  Property Details
                </h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <FormField control={form.control} name="propertyType" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Property Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="apartment">Apartment / Flat</SelectItem>
                          <SelectItem value="independent_house">Independent House</SelectItem>
                          <SelectItem value="villa">Villa</SelectItem>
                          <SelectItem value="builder_floor">Builder Floor</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="bhkConfig" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Configuration</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select BHK" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="1BHK">1 BHK</SelectItem>
                          <SelectItem value="2BHK">2 BHK</SelectItem>
                          <SelectItem value="3BHK">3 BHK</SelectItem>
                          <SelectItem value="4BHK">4+ BHK</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="carpetAreaSqft" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Carpet Area (Sqft)</FormLabel>
                      <FormControl><Input type="number" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="ageYears" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Property Age (Years)</FormLabel>
                      <FormControl><Input type="number" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
              </div>

              <div className="space-y-6">
                <h3 className="text-xl font-bold border-b pb-2 flex items-center gap-2">
                  <span className="bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-sm">4</span> 
                  Financials & Goals
                </h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <FormField control={form.control} name="currentValueLakhs" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Estimated Current Value (₹ Lakhs)</FormLabel>
                      <FormControl><Input type="number" {...field} /></FormControl>
                      <FormDescription>e.g., enter 75 for ₹75,000,000</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="renovationBudgetLakhs" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Renovation Budget Cap (₹ Lakhs)</FormLabel>
                      <FormControl><Input type="number" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <FormField control={form.control} name="primaryGoal" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Primary Goal</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="What do you want to achieve?" /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="resale_value">Maximize Resale Value</SelectItem>
                        <SelectItem value="rental_yield">Increase Rental Yield</SelectItem>
                        <SelectItem value="comfort_and_aesthetics">Improve Personal Comfort & Aesthetics</SelectItem>
                        <SelectItem value="energy_efficiency">Energy Efficiency & Sustainability</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="notes" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Any specific requirements? (Optional)</FormLabel>
                    <FormControl><Textarea placeholder="e.g., We have seepage issues in the master bathroom..." className="resize-none h-24" {...field} value={field.value || ""} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <div className="pt-6">
                <Button type="submit" size="lg" className="w-full text-lg py-6" disabled={createProperty.isPending}>
                  {createProperty.isPending ? "Analyzing Property..." : "Generate My Personalized Report"}
                </Button>
              </div>

            </form>
          </Form>
        </div>
      </main>
    </div>
  );
}
