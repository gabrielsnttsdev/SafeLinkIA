import { Router } from "express";
import { db, usersTable, analysesTable } from "@workspace/db";
import { eq, desc, count, avg } from "drizzle-orm";
import { UpdateUserProfileBody, UpdateAvatarBody } from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";
import type { Request } from "express";
import type { User } from "@workspace/db";

const router = Router();
type AuthRequest = Request & { user: User };

function serializeUser(u: User) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    isActive: u.isActive,
    avatarBase64: u.avatarBase64 ?? null,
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

router.get("/users/dashboard", requireAuth, async (req, res): Promise<void> => {
  const user = (req as AuthRequest).user;

  const [allAnalyses, recentAnalyses, breakdownResult, avgResult] = await Promise.all([
    db.select({ count: count(), threatLevel: analysesTable.threatLevel })
      .from(analysesTable)
      .where(eq(analysesTable.userId, user.id))
      .groupBy(analysesTable.threatLevel),
    db.select().from(analysesTable)
      .where(eq(analysesTable.userId, user.id))
      .orderBy(desc(analysesTable.createdAt))
      .limit(5),
    db.select({ type: analysesTable.type, count: count() })
      .from(analysesTable)
      .where(eq(analysesTable.userId, user.id))
      .groupBy(analysesTable.type),
    db.select({ avg: avg(analysesTable.riskScore) })
      .from(analysesTable)
      .where(eq(analysesTable.userId, user.id)),
  ]);

  const totalAnalyses = allAnalyses.reduce((s, r) => s + r.count, 0);
  const safeChecks = allAnalyses.filter(r => r.threatLevel === "safe").reduce((s, r) => s + r.count, 0);
  const threatsDetected = totalAnalyses - safeChecks;

  res.json({
    totalAnalyses,
    threatsDetected,
    safeChecks,
    avgRiskScore: Number(avgResult[0]?.avg ?? 0),
    recentAnalyses: recentAnalyses.map(serializeAnalysis),
    threatBreakdown: breakdownResult.map(r => ({ type: r.type, count: r.count })),
  });
});

router.get("/users/profile", requireAuth, async (req, res): Promise<void> => {
  const user = (req as AuthRequest).user;
  res.json(serializeUser(user));
});

router.patch("/users/profile", requireAuth, async (req, res): Promise<void> => {
  const user = (req as AuthRequest).user;
  const parsed = UpdateUserProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db.update(usersTable)
    .set({ name: parsed.data.name ?? user.name })
    .where(eq(usersTable.id, user.id))
    .returning();

  res.json(serializeUser(updated));
});

router.patch("/users/avatar", requireAuth, async (req, res): Promise<void> => {
  const user = (req as AuthRequest).user;
  const parsed = UpdateAvatarBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db.update(usersTable)
    .set({ avatarBase64: parsed.data.avatarBase64 })
    .where(eq(usersTable.id, user.id))
    .returning();

  res.json(serializeUser(updated));
});

router.get("/users/security-score", requireAuth, async (req, res): Promise<void> => {
  const user = (req as AuthRequest).user;

  const [riskByType, overall] = await Promise.all([
    db.select({
      type: analysesTable.type,
      avgRisk: avg(analysesTable.riskScore),
      count: count(),
    })
      .from(analysesTable)
      .where(eq(analysesTable.userId, user.id))
      .groupBy(analysesTable.type),
    db.select({ avg: avg(analysesTable.riskScore), count: count() })
      .from(analysesTable)
      .where(eq(analysesTable.userId, user.id)),
  ]);

  const avgRisk = Number(overall[0]?.avg ?? 0);
  const totalAnalyses = overall[0]?.count ?? 0;
  const score = Math.max(0, 100 - avgRisk);

  let grade = "A+";
  if (score < 60) grade = "F";
  else if (score < 70) grade = "D";
  else if (score < 75) grade = "C";
  else if (score < 80) grade = "B";
  else if (score < 90) grade = "A";
  else grade = "A+";

  const insights: string[] = [];
  if (totalAnalyses === 0) {
    insights.push("Inicie escaneando mensagens e links para construir seu perfil de segurança.");
  } else if (avgRisk > 60) {
    insights.push("Alto risco médio detectado — revise suas análises recentes.");
    insights.push("Considere ser mais cauteloso com mensagens não solicitadas.");
  } else if (avgRisk > 30) {
    insights.push("Ameaças moderadas detectadas no seu histórico.");
    insights.push("Continue usando o SafeLink IA para se manter protegido.");
  } else {
    insights.push("Excelente postura de segurança — baixo risco médio detectado.");
    insights.push("Continue escaneando conteúdos suspeitos regularmente.");
  }

  res.json({
    score,
    grade,
    insights,
    riskByType: riskByType.map(r => ({
      type: r.type,
      avgRisk: Number(r.avgRisk ?? 0),
      count: r.count,
    })),
  });
});

export default router;
