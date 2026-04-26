import {
  pgTable,
  serial,
  text,
  integer,
  timestamp,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const propertiesTable = pgTable("properties", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => usersTable.id, {
    onDelete: "set null",
  }),
  ownerName: text("owner_name").notNull(),
  contactEmail: text("contact_email").notNull(),
  city: text("city").notNull(),
  locality: text("locality").notNull(),
  propertyType: text("property_type").notNull(),
  bhkConfig: text("bhk_config").notNull(),
  carpetAreaSqft: integer("carpet_area_sqft").notNull(),
  ageYears: integer("age_years").notNull(),
  currentValueLakhs: integer("current_value_lakhs").notNull(),
  renovationBudgetLakhs: integer("renovation_budget_lakhs").notNull(),
  primaryGoal: text("primary_goal").notNull(),
  notes: text("notes"),
  status: text("status").notNull().default("new"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertPropertySchema = createInsertSchema(propertiesTable).omit({
  id: true,
  createdAt: true,
});
export type InsertProperty = z.infer<typeof insertPropertySchema>;
export type Property = typeof propertiesTable.$inferSelect;
