import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const threatReportsTable = pgTable("threat_reports", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  severity: text("severity").notNull().default("low"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertThreatReportSchema = createInsertSchema(threatReportsTable).omit({ id: true, createdAt: true });
export type InsertThreatReport = z.infer<typeof insertThreatReportSchema>;
export type ThreatReport = typeof threatReportsTable.$inferSelect;
