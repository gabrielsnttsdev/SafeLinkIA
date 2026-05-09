import { Router } from "express";
import { db, analysesTable, activityLogsTable } from "@workspace/db";
import { eq, desc, count, and, sql } from "drizzle-orm";
import {
  AnalyzeTextBody,
  AnalyzeLinkBody,
  AnalyzeImageBody,
  AnalyzeDeepfakeBody,
  ListAnalysesQueryParams,
  GetAnalysisParams,
} from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";
import { openai } from "@workspace/integrations-openai-ai-server";
import type { Request } from "express";
import type { User } from "@workspace/db";

const router = Router();

type AuthRequest = Request & { user: User };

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

async function runAIAnalysis(
  type: string,
  content: string,
  additionalContext?: string
): Promise<{
  riskScore: number;
  threatLevel: string;
  aiExplanation: string;
  indicators: string[];
  recommendations: string[];
}> {
  const systemPrompt = `You are SafeLink IA, an expert AI cybersecurity analyst. 
You analyze ${type} content for security threats.
Always respond with valid JSON in exactly this format:
{
  "riskScore": <number 0-100>,
  "threatLevel": "<safe|low|medium|high|critical>",
  "aiExplanation": "<detailed explanation of findings>",
  "indicators": ["<indicator1>", "<indicator2>"],
  "recommendations": ["<action1>", "<action2>"]
}

Risk score guide: 0-20=safe, 21-40=low, 41-60=medium, 61-80=high, 81-100=critical.`;

  let userMessage = "";
  if (type === "text") {
    userMessage = `Analyze this message for phishing, scam, social engineering, and fraud indicators:\n\n${content}${additionalContext ? `\n\nSource: ${additionalContext}` : ""}`;
  } else if (type === "link") {
    userMessage = `Analyze this URL for malicious content, phishing, typosquatting, and security threats:\n\n${content}`;
  } else if (type === "image") {
    userMessage = `Analyze this image description/metadata for manipulation, fake documents, and forensic anomalies:\n\n${content}`;
  } else if (type === "deepfake") {
    userMessage = `Analyze this media for deepfake indicators, AI-generated content, and authenticity concerns:\n\n${content}`;
  }

  const response = await openai.chat.completions.create({
    model: "gpt-5.4",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userMessage },
    ],
    response_format: { type: "json_object" },
    max_completion_tokens: 1024,
  });

  const raw = response.choices[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(raw) as {
    riskScore: number;
    threatLevel: string;
    aiExplanation: string;
    indicators: string[];
    recommendations: string[];
  };

  return {
    riskScore: Math.min(100, Math.max(0, Number(parsed.riskScore) || 0)),
    threatLevel: parsed.threatLevel || "safe",
    aiExplanation: parsed.aiExplanation || "Analysis complete.",
    indicators: Array.isArray(parsed.indicators) ? parsed.indicators : [],
    recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations : [],
  };
}

router.post("/analysis/text", requireAuth, async (req, res): Promise<void> => {
  const user = (req as AuthRequest).user;
  const parsed = AnalyzeTextBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { content, source } = parsed.data;
  const result = await runAIAnalysis("text", content, source ?? undefined);

  const [analysis] = await db.insert(analysesTable).values({
    userId: user.id,
    type: "text",
    content,
    ...result,
    metadata: source ? { source } : null,
  }).returning();

  await db.insert(activityLogsTable).values({
    action: "text_analysis",
    userId: user.id,
    metadata: { analysisId: analysis.id, threatLevel: result.threatLevel },
  });

  res.json(serializeAnalysis(analysis));
});

router.post("/analysis/link", requireAuth, async (req, res): Promise<void> => {
  const user = (req as AuthRequest).user;
  const parsed = AnalyzeLinkBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { url } = parsed.data;
  const result = await runAIAnalysis("link", url);

  const [analysis] = await db.insert(analysesTable).values({
    userId: user.id,
    type: "link",
    content: url,
    ...result,
    metadata: { url },
  }).returning();

  await db.insert(activityLogsTable).values({
    action: "link_analysis",
    userId: user.id,
    metadata: { analysisId: analysis.id, threatLevel: result.threatLevel },
  });

  res.json(serializeAnalysis(analysis));
});

router.post("/analysis/image", requireAuth, async (req, res): Promise<void> => {
  const user = (req as AuthRequest).user;
  const parsed = AnalyzeImageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { imageBase64, filename } = parsed.data;
  const sizeKB = Math.round((imageBase64.length * 3) / 4 / 1024);
  const content = `Image file${filename ? ` "${filename}"` : ""} (approx ${sizeKB} KB) submitted for forensic analysis.`;
  const result = await runAIAnalysis("image", content);

  const [analysis] = await db.insert(analysesTable).values({
    userId: user.id,
    type: "image",
    content,
    ...result,
    metadata: { filename: filename ?? null, sizeKB },
  }).returning();

  await db.insert(activityLogsTable).values({
    action: "image_analysis",
    userId: user.id,
    metadata: { analysisId: analysis.id, threatLevel: result.threatLevel },
  });

  res.json(serializeAnalysis(analysis));
});

router.post("/analysis/deepfake", requireAuth, async (req, res): Promise<void> => {
  const user = (req as AuthRequest).user;
  const parsed = AnalyzeDeepfakeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { mediaBase64, mediaType, filename } = parsed.data;
  const sizeKB = Math.round((mediaBase64.length * 3) / 4 / 1024);
  const content = `${mediaType} media file${filename ? ` "${filename}"` : ""} (approx ${sizeKB} KB) submitted for deepfake detection analysis.`;
  const result = await runAIAnalysis("deepfake", content);

  const [analysis] = await db.insert(analysesTable).values({
    userId: user.id,
    type: "deepfake",
    content,
    ...result,
    metadata: { filename: filename ?? null, mediaType, sizeKB },
  }).returning();

  await db.insert(activityLogsTable).values({
    action: "deepfake_analysis",
    userId: user.id,
    metadata: { analysisId: analysis.id, threatLevel: result.threatLevel },
  });

  res.json(serializeAnalysis(analysis));
});

router.get("/analysis/history", requireAuth, async (req, res): Promise<void> => {
  const user = (req as AuthRequest).user;
  const parsed = ListAnalysesQueryParams.safeParse(req.query);
  const page = parsed.data?.page ?? 1;
  const limit = parsed.data?.limit ?? 20;
  const type = parsed.data?.type ?? null;
  const offset = (page - 1) * limit;

  const conditions = [eq(analysesTable.userId, user.id)];
  if (type && type !== "null") {
    conditions.push(eq(analysesTable.type, type));
  }

  const where = and(...conditions);

  const [analyses, totalResult] = await Promise.all([
    db.select().from(analysesTable).where(where).orderBy(desc(analysesTable.createdAt)).limit(limit).offset(offset),
    db.select({ count: count() }).from(analysesTable).where(where),
  ]);

  res.json({
    analyses: analyses.map(serializeAnalysis),
    total: totalResult[0]?.count ?? 0,
    page,
    limit,
  });
});

router.get("/analysis/:id", requireAuth, async (req, res): Promise<void> => {
  const user = (req as AuthRequest).user;
  const parsed = GetAnalysisParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [analysis] = await db.select().from(analysesTable)
    .where(and(eq(analysesTable.id, parsed.data.id), eq(analysesTable.userId, user.id)));

  if (!analysis) {
    res.status(404).json({ error: "Analysis not found" });
    return;
  }

  res.json(serializeAnalysis(analysis));
});

export default router;
