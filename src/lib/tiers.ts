export type TaskType =
  | "chat"
  | "classification"
  | "summarisation"
  | "code"
  | "rag"
  | "agentic";

export type QualityRequirement = "frontier" | "good_enough" | "cheapest";

/** 1 = best. Bands are defined in MODEL_TIERS.md. */
export type QualityTier = 1 | 2 | 3 | 4;

/**
 * Artificial Analysis Intelligence Index score at max reasoning effort,
 * read from https://artificialanalysis.ai/ on 2026-12-20.
 * null = no score on the leaderboard, so the model is never recommended.
 */
export const INDEX_SCORE: Record<string, number | null> = {
  "claude-fable-5-2": 62,
  "gpt-6-3-astra": 61,
  "gemini-carbon": 55,
  "gemini-helium": 55,
  "gpt-6-2-sol": 54,
  "claude-sonnet-5-5": 52,
  "deepseek-flash": 38,
  "claude-haiku-5-5": 34,
  "gpt-6-luna": 24,
  "mistral-large-4": 24,
  "gemini-3-5-flash-lite": null,
  "deepseek-v4-pro": null,
  "mistral-small-4": null,
  "ministral-3-3b": null,
  "gpt-oss-120b-groq": null,
  "gpt-oss-20b-groq": null,
};

export function tierFromScore(score: number | null): QualityTier | null {
  if (score === null) return null;
  if (score >= 58) return 1;
  if (score >= 45) return 2;
  if (score >= 30) return 3;
  if (score >= 15) return 4;
  return null;
}

export function modelTier(modelId: string): QualityTier | null {
  return tierFromScore(INDEX_SCORE[modelId] ?? null);
}

/** Lowest acceptable tier (as a number) per task type and quality requirement. */
const MIN_TIER: Record<
  TaskType,
  Record<"good_enough" | "cheapest", QualityTier>
> = {
  classification: { good_enough: 3, cheapest: 4 },
  summarisation: { good_enough: 3, cheapest: 4 },
  chat: { good_enough: 3, cheapest: 4 },
  rag: { good_enough: 2, cheapest: 3 },
  code: { good_enough: 2, cheapest: 3 },
  agentic: { good_enough: 2, cheapest: 2 },
};

export function meetsRequirement(
  modelId: string,
  task: TaskType,
  requirement: QualityRequirement,
): boolean {
  const tier = modelTier(modelId);
  if (tier === null) return false;
  if (requirement === "frontier") return tier === 1;
  return tier <= MIN_TIER[task][requirement];
}
