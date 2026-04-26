import { useEffect, useRef } from "react";
import { useParams, useLocation, Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { 
  useCreateRecommendation, 
  useUpdateRecommendation, 
  useGetRecommendation,
  getGetRecommendationQueryKey,
  getListRecommendationsQueryKey,
  getListRecommendationCategoriesQueryKey,
  getListTopRecommendationsQueryKey
} from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const propertyTypeOptions = [
  { id: "apartment", label: "Apartment / Flat" },
  { id: "independent_house", label: "Independent House" },
  { id: "villa", label: "Villa" },
  { id: "builder_floor", label: "Builder Floor" },
  { id: "any", label: "Any" },
];

const formSchema = z.object({
  title: z.string().min(2, "Title is required"),
  category: z.string().min(2, "Category is required"),
  shortDescription: z.string().min(10, "Short description is required"),
  description: z.string().min(20, "Detailed description is required"),
  costMin: z.coerce.number().min(0),
  costMax: z.coerce.number().min(0),
  valueUpliftPercent: z.coerce.number().min(0).max(100),
  difficulty: z.enum(["easy", "moderate", "advanced"]),
  timeWeeks: z.coerce.number().min(1),
  propertyTypes: z.array(z.string()).min(1, "Select at least one property type"),
  roiScore: z.coerce.number().min(0).max(100),
  imageUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  isFeatured: z.boolean().default(false),
});

export default function AdminRecommendationForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const recommendationId = parseInt(id || "0", 10);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createRec = useCreateRecommendation();
  const updateRec = useUpdateRecommendation();
  
  const { data: rec, isLoading } = useGetRecommendation(recommendationId, {
    query: { enabled: isEdit, queryKey: getGetRecommendationQueryKey(recommendationId) }
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      category: "",
      shortDescription: "",
      description: "",
      costMin: 10000,
      costMax: 50000,
      valueUpliftPercent: 5,
      difficulty: "moderate",
      timeWeeks: 2,
      propertyTypes: ["any"],
      roiScore: 70,
      imageUrl: "",
      isFeatured: false,
    }
  });

  const initializedRef = useRef<number | null>(null);

  useEffect(() => {
    if (isEdit && rec && initializedRef.current !== recommendationId) {
      initializedRef.current = recommendationId;
      form.reset({
        title: rec.title,
        category: rec.category,
        shortDescription: rec.shortDescription,
        description: rec.description,
        costMin: rec.costMin,
        costMax: rec.costMax,
        valueUpliftPercent: rec.valueUpliftPercent,
        difficulty: rec.difficulty as "easy" | "moderate" | "advanced",
        timeWeeks: rec.timeWeeks,
        propertyTypes: rec.propertyTypes,
        roiScore: rec.roiScore,
        imageUrl: rec.imageUrl || "",
        isFeatured: rec.isFeatured,
      });
    }
  }, [isEdit, rec, recommendationId, form]);

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    const submitData = {
      ...values,
      imageUrl: values.imageUrl || null
    };

    if (isEdit) {
      updateRec.mutate({ id: recommendationId, data: submitData }, {
        onSuccess: () => {
          toast({ title: "Recommendation updated successfully" });
          invalidateQueries();
          setLocation("/admin/recommendations");
        },
        onError: (err) => {
          toast({ variant: "destructive", title: "Error", description: err.message });
        }
      });
    } else {
      createRec.mutate({ data: submitData as any }, {
        onSuccess: () => {
          toast({ title: "Recommendation created successfully" });
          invalidateQueries();
          setLocation("/admin/recommendations");
        },
        onError: (err) => {
          toast({ variant: "destructive", title: "Error", description: err.message });
        }
      });
    }
  };

  const invalidateQueries = () => {
    queryClient.invalidateQueries({ queryKey: getListRecommendationsQueryKey() });
    queryClient.invalidateQueries({ queryKey: getListRecommendationCategoriesQueryKey() });
    queryClient.invalidateQueries({ queryKey: getListTopRecommendationsQueryKey() });
    if (isEdit) {
      queryClient.invalidateQueries({ queryKey: getGetRecommendationQueryKey(recommendationId) });
    }
  };

  if (isEdit && isLoading) {
    return (
      <AdminLayout>
        <Skeleton className="h-10 w-64 mb-8" />
        <div className="space-y-6">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-3xl space-y-6">
        <div className="flex items-center gap-4">
          <Button asChild variant="ghost" size="icon">
            <Link href="/admin/recommendations"><ArrowLeft className="w-5 h-5" /></Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight font-serif mb-1">
              {isEdit ? "Edit Recommendation" : "New Recommendation"}
            </h1>
          </div>
        </div>

        <div className="bg-card border border-border shadow-sm rounded-xl p-6 md:p-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              
              <div className="grid md:grid-cols-2 gap-6">
                <FormField control={form.control} name="title" render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Title</FormLabel>
                    <FormControl><Input placeholder="e.g., Premium Modular Kitchen" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="category" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <FormControl><Input placeholder="e.g., Kitchen, Bathroom, Exterior" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="difficulty" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Difficulty</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="easy">Easy</SelectItem>
                        <SelectItem value="moderate">Moderate</SelectItem>
                        <SelectItem value="advanced">Advanced</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <FormField control={form.control} name="costMin" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Min Cost (₹)</FormLabel>
                    <FormControl><Input type="number" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="costMax" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Max Cost (₹)</FormLabel>
                    <FormControl><Input type="number" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="valueUpliftPercent" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Value Uplift (%)</FormLabel>
                    <FormControl><Input type="number" step="0.1" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="roiScore" render={({ field }) => (
                  <FormItem>
                    <FormLabel>ROI Score (0-100)</FormLabel>
                    <FormControl><Input type="number" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="timeWeeks" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Time to complete (Weeks)</FormLabel>
                    <FormControl><Input type="number" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="imageUrl" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Image URL</FormLabel>
                    <FormControl><Input placeholder="https://..." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <FormField control={form.control} name="shortDescription" render={({ field }) => (
                <FormItem>
                  <FormLabel>Short Description</FormLabel>
                  <FormControl><Textarea className="resize-none h-20" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem>
                  <FormLabel>Detailed Description</FormLabel>
                  <FormControl><Textarea className="resize-y min-h-[120px]" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="propertyTypes" render={() => (
                <FormItem>
                  <div className="mb-4">
                    <FormLabel className="text-base">Suitable Property Types</FormLabel>
                    <FormDescription>Select all that apply.</FormDescription>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {propertyTypeOptions.map((item) => (
                      <FormField
                        key={item.id}
                        control={form.control}
                        name="propertyTypes"
                        render={({ field }) => {
                          return (
                            <FormItem key={item.id} className="flex flex-row items-start space-x-3 space-y-0">
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(item.id)}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? field.onChange([...field.value, item.id])
                                      : field.onChange(field.value?.filter((value) => value !== item.id))
                                  }}
                                />
                              </FormControl>
                              <FormLabel className="font-normal cursor-pointer">{item.label}</FormLabel>
                            </FormItem>
                          )
                        }}
                      />
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="isFeatured" render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Featured Recommendation</FormLabel>
                    <FormDescription>Show this on the homepage.</FormDescription>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )} />

              <div className="flex gap-4">
                <Button type="submit" disabled={createRec.isPending || updateRec.isPending}>
                  {createRec.isPending || updateRec.isPending ? "Saving..." : "Save Recommendation"}
                </Button>
                <Button type="button" variant="outline" asChild>
                  <Link href="/admin/recommendations">Cancel</Link>
                </Button>
              </div>

            </form>
          </Form>
        </div>
      </div>
    </AdminLayout>
  );
}
