import { Router } from "express";
import { db, usersTable, analysesTable, activityLogsTable } from "@workspace/db";
import { desc, count, eq, and, gte, sql } from "drizzle-orm";
import {
  ListAdminUsersQueryParams,
  BlockUserParams,
  BlockUserBody,
  ListAdminAnalysesQueryParams,
  ListAdminLogsQueryParams,
} from "@workspace/api-zod";
import { requireAdmin } from "../lib/auth";
import type { User } from "@workspace/db";

const router = Router();

function serializeUser(u: User) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    isActive: u.isActive,
    createdAt: u.createdAt.toISOString(),
    updatedAt: u.updatedAt?.toISOString() ?? null,
  };
}

function serializeAnalysis(a: typeof analysesTable.$inferSelect) {
  return {
    id: a.id,
    userId: a.userId,
    type: a.type,
    content: a.content,
    riskScore: a.riskScore,
    threatLevel: a.threatLevel,
    aiExplanation: a.aiExplanation,
    indicators: a.indicators,
    recommendations: a.recommendations,
    metadata: a.metadata,
    createdAt: a.createdAt.toISOString(),
  };
}

router.get("/admin/stats", requireAdmin, async (_req, res): Promise<void> => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [totalUsers, activeUsers, totalAnalyses, analysesToday, threatsByLevel] = await Promise.all([
    db.select({ count: count() }).from(usersTable),
    db.select({ count: count() }).from(usersTable).where(eq(usersTable.isActive, true)),
    db.select({ count: count() }).from(analysesTable),
    db.select({ count: count() }).from(analysesTable).where(gte(analysesTable.createdAt, today)),
    db.select({ threatLevel: analysesTable.threatLevel, count: count() })
      .from(analysesTable)
      .groupBy(analysesTable.threatLevel),
  ]);

  const threatLevelMap: Record<string, number> = {};
  for (const row of threatsByLevel) {
    threatLevelMap[row.threatLevel] = row.count;
  }

  const analysisGrowth: { date: string; count: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    const nextD = new Date(d);
    nextD.setDate(nextD.getDate() + 1);
    const [result] = await db.select({ count: count() })
      .from(analysesTable)
      .where(and(gte(analysesTable.createdAt, d), sql`${analysesTable.createdAt} < ${nextD}`));
    analysisGrowth.push({
      date: d.toISOString().split("T")[0],
      count: result?.count ?? 0,
    });
  }

  res.json({
    totalUsers: totalUsers[0]?.count ?? 0,
    activeUsers: activeUsers[0]?.count ?? 0,
    totalAnalyses: totalAnalyses[0]?.count ?? 0,
    analysesToday: analysesToday[0]?.count ?? 0,
    threatsByLevel: threatLevelMap,
    analysisGrowth,
  });
});

router.get("/admin/users", requireAdmin, async (req, res): Promise<void> => {
  const parsed = ListAdminUsersQueryParams.safeParse(req.query);
  const page = parsed.data?.page ?? 1;
  const limit = parsed.data?.limit ?? 20;
  const offset = (page - 1) * limit;

  const [users, totalResult] = await Promise.all([
    db.select().from(usersTable).orderBy(desc(usersTable.createdAt)).limit(limit).offset(offset),
    db.select({ count: count() }).from(usersTable),
  ]);

  res.json({
    users: users.map(serializeUser),
    total: totalResult[0]?.count ?? 0,
    page,
    limit,
  });
});

router.patch("/admin/users/:id/block", requireAdmin, async (req, res): Promise<void> => {
  const paramsParsed = BlockUserParams.safeParse(req.params);
  if (!paramsParsed.success) {
    res.status(400).json({ error: paramsParsed.error.message });
    return;
  }

  const bodyParsed = BlockUserBody.safeParse(req.body);
  if (!bodyParsed.success) {
    res.status(400).json({ error: bodyParsed.error.message });
    return;
  }

  const [updated] = await db.update(usersTable)
    .set({ isActive: bodyParsed.data.isActive })
    .where(eq(usersTable.id, paramsParsed.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  res.json(serializeUser(updated));
});

router.get("/admin/analyses", requireAdmin, async (req, res): Promise<void> => {
  const parsed = ListAdminAnalysesQueryParams.safeParse(req.query);
  const page = parsed.data?.page ?? 1;
  const limit = parsed.data?.limit ?? 20;
  const offset = (page - 1) * limit;

  const [analyses, totalResult] = await Promise.all([
    db.select().from(analysesTable).orderBy(desc(analysesTable.createdAt)).limit(limit).offset(offset),
    db.select({ count: count() }).from(analysesTable),
  ]);

  res.json({
    analyses: analyses.map(serializeAnalysis),
    total: totalResult[0]?.count ?? 0,
    page,
    limit,
  });
});

router.get("/admin/logs", requireAdmin, async (req, res): Promise<void> => {
  const parsed = ListAdminLogsQueryParams.safeParse(req.query);
  const page = parsed.data?.page ?? 1;
  const limit = parsed.data?.limit ?? 50;
  const offset = (page - 1) * limit;

  const [logs, totalResult] = await Promise.all([
    db.select().from(activityLogsTable).orderBy(desc(activityLogsTable.createdAt)).limit(limit).offset(offset),
    db.select({ count: count() }).from(activityLogsTable),
  ]);

  res.json({
    logs: logs.map(l => ({
      id: l.id,
      action: l.action,
      userId: l.userId,
      metadata: l.metadata,
      createdAt: l.createdAt.toISOString(),
    })),
    total: totalResult[0]?.count ?? 0,
    page,
    limit,
  });
});

export default router;
