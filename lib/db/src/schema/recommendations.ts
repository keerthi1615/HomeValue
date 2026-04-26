import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  doublePrecision,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const recommendationsTable = pgTable("recommendations", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  shortDescription: text("short_description").notNull(),
  description: text("description").notNull(),
  costMin: integer("cost_min").notNull(),
  costMax: integer("cost_max").notNull(),
  valueUpliftPercent: doublePrecision("value_uplift_percent").notNull(),
  difficulty: text("difficulty").notNull(),
  timeWeeks: integer("time_weeks").notNull(),
  propertyTypes: text("property_types").array().notNull().default([]),
  roiScore: integer("roi_score").notNull(),
  imageUrl: text("image_url"),
  isFeatured: boolean("is_featured").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertRecommendationSchema = createInsertSchema(
  recommendationsTable,
).omit({ id: true, createdAt: true });
export type InsertRecommendation = z.infer<typeof insertRecommendationSchema>;
export type Recommendation = typeof recommendationsTable.$inferSelect;
