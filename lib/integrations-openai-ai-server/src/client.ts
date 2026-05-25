import { GoogleGenerativeAI } from "@google/generative-ai";

const hasGemini = !!process.env.GEMINI_API_KEY;

if (!hasGemini) {
  console.warn(
    "[SAFELINK] GEMINI_API_KEY not set. " +
      "Running in heuristic-only mode (no live AI analysis).",
  );
}

export const genAI = hasGemini ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY!) : null;
