import { Router, type IRouter } from "express";
import { desc, sql } from "drizzle-orm";
import {
  db,
  propertiesTable,
  recommendationsTable,
} from "@workspace/db";
import {
  GetDashboardSummaryResponse,
  ListRecentPropertiesQueryParams,
  ListRecentPropertiesResponse,
} from "@workspace/api-zod";
import { requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/dashboard/summary", requireAdmin, async (_req, res): Promise<void> => {
  const [propsCountRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(propertiesTable);
  const [recsCountRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(recommendationsTable);

  const [budgetRow] = await db
    .select({
      avg: sql<number>`coalesce(avg(${propertiesTable.renovationBudgetLakhs}), 0)::float`,
    })
    .from(propertiesTable);
  const [upliftRow] = await db
    .select({
      avg: sql<number>`coalesce(avg(${recommendationsTable.valueUpliftPercent}), 0)::float`,
    })
    .from(recommendationsTable);

  const cityRows = await db
    .select({
      city: propertiesTable.city,
      count: sql<number>`count(*)::int`,
    })
    .from(propertiesTable)
    .groupBy(propertiesTable.city)
    .orderBy(desc(sql<number>`count(*)`));

  const statusRows = await db
    .select({
      status: propertiesTable.status,
      count: sql<number>`count(*)::int`,
    })
    .from(propertiesTable)
    .groupBy(propertiesTable.status)
    .orderBy(desc(sql<number>`count(*)`));

  res.json(
    GetDashboardSummaryResponse.parse({
      totalProperties: propsCountRow?.count ?? 0,
      totalRecommendations: recsCountRow?.count ?? 0,
      averageBudgetLakhs: Number((budgetRow?.avg ?? 0).toFixed(2)),
      averageValueUpliftPercent: Number((upliftRow?.avg ?? 0).toFixed(2)),
      propertiesByCity: cityRows,
      propertiesByStatus: statusRows,
    }),
  );
});

router.get("/dashboard/recent-properties", requireAdmin, async (req, res): Promise<void> => {
  const params = ListRecentPropertiesQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const limit = params.data.limit ?? 5;

  const rows = await db
    .select()
    .from(propertiesTable)
    .orderBy(desc(propertiesTable.createdAt))
    .limit(limit);

  res.json(ListRecentPropertiesResponse.parse(rows));
});

export default router;
