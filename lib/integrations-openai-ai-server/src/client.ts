import OpenAI from "openai";

const hasOpenAI =
  !!process.env.AI_INTEGRATIONS_OPENAI_BASE_URL &&
  !!process.env.AI_INTEGRATIONS_OPENAI_API_KEY;

if (!hasOpenAI) {
  console.warn(
    "[SAFELINK] AI_INTEGRATIONS_OPENAI_BASE_URL / AI_INTEGRATIONS_OPENAI_API_KEY not set. " +
      "Running in heuristic-only mode (no live AI analysis).",
  );
}

export const openai: any = hasOpenAI
  ? new OpenAI({
      apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY!,
      baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL!,
    })
  : {
      chat: {
        completions: {
          create: async () => ({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    riskScore: 35,
                    threatLevel: "medium",
                    aiExplanation: "A chave da IA não está configurada. Heurística simulada em modo offline concluída.",
                    indicators: ["Simulação Offline"],
                    recommendations: ["Configure a chave de API", "Verifique manualmente"],
                    deepfakeProbability: 35,
                    authenticityScore: 65,
                    phishingProbability: 35,
                  })
                }
              }
            ]
          })
        }
      }
    };
