import { pgTable, text, serial, timestamp, real, integer, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const analysesTable = pgTable("analyses", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => usersTable.id),
  type: text("type").notNull(),
  content: text("content").notNull(),
  riskScore: real("risk_score").notNull().default(0),
  threatLevel: text("threat_level").notNull().default("safe"),
  aiExplanation: text("ai_explanation").notNull().default(""),
  indicators: text("indicators").array().notNull().default([]),
  recommendations: text("recommendations").array().notNull().default([]),
  metadata: json("metadata"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertAnalysisSchema = createInsertSchema(analysesTable).omit({ id: true, createdAt: true });
export type InsertAnalysis = z.infer<typeof insertAnalysisSchema>;
export type Analysis = typeof analysesTable.$inferSelect;
