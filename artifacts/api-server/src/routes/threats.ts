import { Router } from "express";
import { db, threatReportsTable, analysesTable } from "@workspace/db";
import { desc, count, sql } from "drizzle-orm";
import { GetRecentThreatsQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/threats/recent", async (req, res): Promise<void> => {
  const parsed = GetRecentThreatsQueryParams.safeParse(req.query);
  const limit = parsed.data?.limit ?? 10;

  const reports = await db.select().from(threatReportsTable)
    .orderBy(desc(threatReportsTable.createdAt))
    .limit(limit);

  res.json(reports.map(r => ({
    id: r.id,
    title: r.title,
    description: r.description,
    severity: r.severity,
    createdAt: r.createdAt.toISOString(),
  })));
});

router.get("/threats/stats", async (_req, res): Promise<void> => {
  const [byType, bySeverity] = await Promise.all([
    db.select({ type: analysesTable.type, count: count() })
      .from(analysesTable)
      .groupBy(analysesTable.type),
    db.select({ severity: analysesTable.threatLevel, count: count() })
      .from(analysesTable)
      .groupBy(analysesTable.threatLevel),
  ]);

  const indicators = [
    "Fake urgency language",
    "Suspicious domain patterns",
    "Credential phishing attempts",
    "Social engineering tactics",
    "Malicious URL patterns",
    "Typosquatting detected",
    "AI-generated content",
    "Financial fraud indicators",
  ];

  res.json({
    byType: byType.map(r => ({ type: r.type, count: r.count })),
    bySeverity: bySeverity.map(r => ({ type: r.severity, count: r.count })),
    topIndicators: indicators,
  });
});

export default router;
