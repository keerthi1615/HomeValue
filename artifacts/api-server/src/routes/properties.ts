import { Router, type IRouter } from "express";
import { and, eq, desc, sql, inArray, lte } from "drizzle-orm";
import {
  db,
  propertiesTable,
  recommendationsTable,
} from "@workspace/db";
import {
  ListPropertiesQueryParams,
  CreatePropertyBody,
  GetPropertyParams,
  UpdatePropertyParams,
  UpdatePropertyBody,
  DeletePropertyParams,
  GetPropertyRecommendationsParams,
  ListPropertiesResponse,
  GetPropertyResponse,
  UpdatePropertyResponse,
  GetPropertyRecommendationsResponse,
  ListMyPropertiesResponse,
} from "@workspace/api-zod";
import { requireAdmin, requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get(
  "/properties",
  requireAdmin,
  async (req, res): Promise<void> => {
    const params = ListPropertiesQueryParams.safeParse(req.query);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const rows = await db
      .select()
      .from(propertiesTable)
      .where(
        params.data.status
          ? eq(propertiesTable.status, params.data.status)
          : undefined,
      )
      .orderBy(desc(propertiesTable.createdAt));

    res.json(ListPropertiesResponse.parse(rows));
  },
);

router.get(
  "/properties/mine",
  requireAuth,
  async (req, res): Promise<void> => {
    const userId = req.user!.userId;
    const rows = await db
      .select()
      .from(propertiesTable)
      .where(eq(propertiesTable.userId, userId))
      .orderBy(desc(propertiesTable.createdAt));
    res.json(ListMyPropertiesResponse.parse(rows));
  },
);

router.post(
  "/properties",
  requireAuth,
  async (req, res): Promise<void> => {
    const parsed = CreatePropertyBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const userId = req.user!.userId;
    const [row] = await db
      .insert(propertiesTable)
      .values({
        ...parsed.data,
        userId,
        notes: parsed.data.notes ?? null,
        status: "new",
      })
      .returning();

    res.status(201).json(GetPropertyResponse.parse(row));
  },
);

router.get("/properties/:id", async (req, res): Promise<void> => {
  const params = GetPropertyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db
    .select()
    .from(propertiesTable)
    .where(eq(propertiesTable.id, params.data.id));

  if (!row) {
    res.status(404).json({ error: "Property not found" });
    return;
  }

  // Owners and admins can view; otherwise reject.
  const me = req.user;
  if (!me) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  if (me.role !== "admin" && row.userId !== me.userId) {
    res.status(403).json({ error: "You do not have access to this property." });
    return;
  }

  res.json(GetPropertyResponse.parse(row));
});

router.patch(
  "/properties/:id",
  requireAdmin,
  async (req, res): Promise<void> => {
    const params = UpdatePropertyParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }
    const parsed = UpdatePropertyBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const [row] = await db
      .update(propertiesTable)
      .set(parsed.data)
      .where(eq(propertiesTable.id, params.data.id))
      .returning();

    if (!row) {
      res.status(404).json({ error: "Property not found" });
      return;
    }

    res.json(UpdatePropertyResponse.parse(row));
  },
);

router.delete(
  "/properties/:id",
  requireAdmin,
  async (req, res): Promise<void> => {
    const params = DeletePropertyParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const [row] = await db
      .delete(propertiesTable)
      .where(eq(propertiesTable.id, params.data.id))
      .returning();

    if (!row) {
      res.status(404).json({ error: "Property not found" });
      return;
    }

    res.sendStatus(204);
  },
);

router.get(
  "/properties/:id/recommendations",
  async (req, res): Promise<void> => {
    const params = GetPropertyRecommendationsParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const [property] = await db
      .select()
      .from(propertiesTable)
      .where(eq(propertiesTable.id, params.data.id));

    if (!property) {
      res.status(404).json({ error: "Property not found" });
      return;
    }

    const me = req.user;
    if (!me) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    if (me.role !== "admin" && property.userId !== me.userId) {
      res
        .status(403)
        .json({ error: "You do not have access to this property report." });
      return;
    }

    const budgetRupees = property.renovationBudgetLakhs * 100_000;

    const matches = await db
      .select()
      .from(recommendationsTable)
      .where(
        and(
          sql`(${recommendationsTable.propertyTypes} @> ARRAY[${property.propertyType}]::text[]
            OR ${recommendationsTable.propertyTypes} @> ARRAY['any']::text[]
            OR cardinality(${recommendationsTable.propertyTypes}) = 0)`,
          lte(recommendationsTable.costMin, budgetRupees),
        ),
      )
      .orderBy(
        desc(recommendationsTable.roiScore),
        desc(recommendationsTable.valueUpliftPercent),
      );

    let remaining = budgetRupees;
    const selected: typeof matches = [];
    let totalCost = 0;
    let totalUpliftPercent = 0;
    for (const rec of matches) {
      const avgCost = (rec.costMin + rec.costMax) / 2;
      if (avgCost <= remaining) {
        selected.push(rec);
        remaining -= avgCost;
        totalCost += avgCost;
        totalUpliftPercent += rec.valueUpliftPercent;
      }
      if (selected.length >= 8) break;
    }

    if (selected.length === 0 && matches.length > 0) {
      const top = matches.slice(0, 3);
      for (const rec of top) {
        const avgCost = (rec.costMin + rec.costMax) / 2;
        selected.push(rec);
        totalCost += avgCost;
        totalUpliftPercent += rec.valueUpliftPercent;
      }
    }

    const totalCostLakhs = totalCost / 100_000;
    const valueUpliftLakhs =
      (totalUpliftPercent / 100) * property.currentValueLakhs;
    const newValueLakhs = property.currentValueLakhs + valueUpliftLakhs;

    res.json(
      GetPropertyRecommendationsResponse.parse({
        property,
        recommendations: selected,
        estimatedTotalCostLakhs: Number(totalCostLakhs.toFixed(2)),
        estimatedValueUpliftLakhs: Number(valueUpliftLakhs.toFixed(2)),
        estimatedNewValueLakhs: Number(newValueLakhs.toFixed(2)),
      }),
    );

    void inArray;
  },
);

export default router;
