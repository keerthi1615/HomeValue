import {
  Router,
  type IRouter,
} from "express";
import { and, eq, desc, lte, sql } from "drizzle-orm";
import { db, recommendationsTable } from "@workspace/db";
import {
  ListRecommendationsQueryParams,
  CreateRecommendationBody,
  GetRecommendationParams,
  UpdateRecommendationParams,
  UpdateRecommendationBody,
  DeleteRecommendationParams,
  ListTopRecommendationsQueryParams,
  ListRecommendationsResponse,
  GetRecommendationResponse,
  UpdateRecommendationResponse,
  ListRecommendationCategoriesResponse,
  ListTopRecommendationsResponse,
} from "@workspace/api-zod";
import { requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/recommendations", async (req, res): Promise<void> => {
  const params = ListRecommendationsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const conditions = [];
  if (params.data.category) {
    conditions.push(eq(recommendationsTable.category, params.data.category));
  }
  if (params.data.maxBudget !== undefined) {
    conditions.push(lte(recommendationsTable.costMin, params.data.maxBudget));
  }

  const rows = await db
    .select()
    .from(recommendationsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(recommendationsTable.isFeatured), desc(recommendationsTable.roiScore));

  res.json(ListRecommendationsResponse.parse(rows));
});

router.get("/recommendations/categories", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      category: recommendationsTable.category,
      count: sql<number>`count(*)::int`,
      averageRoi: sql<number>`coalesce(avg(${recommendationsTable.roiScore}), 0)::float`,
    })
    .from(recommendationsTable)
    .groupBy(recommendationsTable.category)
    .orderBy(desc(sql<number>`count(*)`));

  res.json(ListRecommendationCategoriesResponse.parse(rows));
});

router.get("/recommendations/top", async (req, res): Promise<void> => {
  const params = ListTopRecommendationsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const limit = params.data.limit ?? 6;

  const rows = await db
    .select()
    .from(recommendationsTable)
    .orderBy(
      desc(recommendationsTable.roiScore),
      desc(recommendationsTable.valueUpliftPercent),
    )
    .limit(limit);

  res.json(ListTopRecommendationsResponse.parse(rows));
});

router.get("/recommendations/:id", async (req, res): Promise<void> => {
  const params = GetRecommendationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db
    .select()
    .from(recommendationsTable)
    .where(eq(recommendationsTable.id, params.data.id));

  if (!row) {
    res.status(404).json({ error: "Recommendation not found" });
    return;
  }

  res.json(GetRecommendationResponse.parse(row));
});

router.post("/recommendations", requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreateRecommendationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [row] = await db
    .insert(recommendationsTable)
    .values({
      ...parsed.data,
      imageUrl: parsed.data.imageUrl ?? null,
      isFeatured: parsed.data.isFeatured ?? false,
    })
    .returning();

  res.status(201).json(GetRecommendationResponse.parse(row));
});

router.patch("/recommendations/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = UpdateRecommendationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateRecommendationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [row] = await db
    .update(recommendationsTable)
    .set(parsed.data)
    .where(eq(recommendationsTable.id, params.data.id))
    .returning();

  if (!row) {
    res.status(404).json({ error: "Recommendation not found" });
    return;
  }

  res.json(UpdateRecommendationResponse.parse(row));
});

router.delete("/recommendations/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = DeleteRecommendationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db
    .delete(recommendationsTable)
    .where(eq(recommendationsTable.id, params.data.id))
    .returning();

  if (!row) {
    res.status(404).json({ error: "Recommendation not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
