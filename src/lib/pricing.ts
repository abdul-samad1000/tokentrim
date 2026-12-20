export type Provider =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "groq";

export type Tier = "flagship" | "mid" | "small";

export interface ModelPrice {
  id: string;
  provider: Provider;
  name: string;
  tier: Tier;
  /** USD per 1M tokens */
  inputPerM: number;
  outputPerM: number;
  /** null = no verified caching discount, so the engine claims no caching savings */
  cacheReadPerM: number | null;
  /** extra price to write the cache, if the provider documents one */
  cacheWritePerM: number | null;
  /** null = no verified batch price, so the engine claims no batch savings */
  batchInputPerM: number | null;
  batchOutputPerM: number | null;
  sourceUrl: string;
  checked: string;
  notes?: string;
}

const CHECKED = "2026-12-20";

export const MODELS: ModelPrice[] = [
  // Anthropic
  {
    id: "claude-fable-5-2", provider: "anthropic", name: "Claude Fable 5.2", tier: "flagship",
    inputPerM: 8, outputPerM: 40, cacheReadPerM: 0.2, cacheWritePerM: 10,
    batchInputPerM: 4, batchOutputPerM: 20,
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing", checked: CHECKED,
    notes: "Cache write is the 5-minute price.",
  },
  {
    id: "claude-sonnet-5-5", provider: "anthropic", name: "Claude Sonnet 5.5", tier: "mid",
    inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.1, cacheWritePerM: 2.5,
    batchInputPerM: 1, batchOutputPerM: 5,
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing", checked: CHECKED,
  },
  {
    id: "claude-haiku-5-5", provider: "anthropic", name: "Claude Haiku 5.5", tier: "small",
    inputPerM: 0.1, outputPerM: 0.5, cacheReadPerM: 0.01, cacheWritePerM: 0.125,
    batchInputPerM: 0.05, batchOutputPerM: 0.25,
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing", checked: CHECKED,
    notes: "Prices for prompts up to 100K tokens; above that, input is $0.50 and output is $2.50.",
  },
  // OpenAI
  {
    id: "gpt-6-3-astra", provider: "openai", name: "GPT-6.3 Astra", tier: "flagship",
    inputPerM: 8, outputPerM: 40, cacheReadPerM: 0.4, cacheWritePerM: 10,
    batchInputPerM: 4, batchOutputPerM: 20,
    sourceUrl: "https://developers.openai.com/api/docs/pricing", checked: CHECKED,
    notes: "Short-context rates, up to 272K input tokens. Cache write is the 30-minute price.",
  },
  {
    id: "gpt-6-2-sol", provider: "openai", name: "GPT-6.2 Sol", tier: "mid",
    inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.1, cacheWritePerM: 2.5,
    batchInputPerM: 1, batchOutputPerM: 5,
    sourceUrl: "https://developers.openai.com/api/docs/pricing", checked: CHECKED,
    notes: "Short-context rates, up to 272K input tokens.",
  },
  {
    id: "gpt-6-luna", provider: "openai", name: "GPT-6 Luna", tier: "small",
    inputPerM: 0.1, outputPerM: 0.5, cacheReadPerM: 0.01, cacheWritePerM: 0.125,
    batchInputPerM: 0.05, batchOutputPerM: 0.25,
    sourceUrl: "https://developers.openai.com/api/docs/pricing", checked: CHECKED,
    notes: "Short-context rates, up to 272K input tokens.",
  },
  // Google
  {
    id: "gemini-carbon", provider: "google", name: "Gemini Carbon", tier: "flagship",
    inputPerM: 4, outputPerM: 20, cacheReadPerM: 0.2, cacheWritePerM: null,
    batchInputPerM: 2, batchOutputPerM: 10,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing", checked: CHECKED,
    notes: "Implicit caching only. Batch is 50% per Google's Paid tier summary; the per-model Batch tab was not captured.",
  },
  {
    id: "gemini-helium", provider: "google", name: "Gemini Helium", tier: "mid",
    inputPerM: 1.5, outputPerM: 7.5, cacheReadPerM: 0.075, cacheWritePerM: null,
    batchInputPerM: 0.75, batchOutputPerM: 3.75,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing", checked: CHECKED,
    notes: "Implicit caching only. Batch is 50% per Google's Paid tier summary; the per-model Batch tab was not captured.",
  },
  {
    id: "gemini-3-5-flash-lite", provider: "google", name: "Gemini 3.5 Flash-Lite", tier: "small",
    inputPerM: 0.3, outputPerM: 2.5, cacheReadPerM: 0.03, cacheWritePerM: null,
    batchInputPerM: 0.15, batchOutputPerM: 1.25,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing", checked: CHECKED,
    notes: "Explicit caching also charges $1.00 per 1M tokens per hour for storage; the engine ignores storage.",
  },
  // Mistral
  {
    id: "mistral-large-4", provider: "mistral", name: "Mistral Large 4", tier: "flagship",
    inputPerM: 0.7, outputPerM: 2.1, cacheReadPerM: 0.07, cacheWritePerM: null,
    batchInputPerM: 0.35, batchOutputPerM: 1.05,
    sourceUrl: "https://docs.mistral.ai/inference/pricing", checked: CHECKED,
    notes: "Batch is 50% per mistral.ai/pricing; the per-model Batch tab was not captured.",
  },
  {
    id: "mistral-small-4", provider: "mistral", name: "Mistral Small 4", tier: "mid",
    inputPerM: 0.15, outputPerM: 0.6, cacheReadPerM: null, cacheWritePerM: null,
    batchInputPerM: 0.075, batchOutputPerM: 0.3,
    sourceUrl: "https://docs.mistral.ai/inference/pricing", checked: CHECKED,
    notes: "No cached-input price listed. Batch is 50% per mistral.ai/pricing.",
  },
  {
    id: "ministral-3-3b", provider: "mistral", name: "Ministral 3 (3B)", tier: "small",
    inputPerM: 0.1, outputPerM: 0.1, cacheReadPerM: null, cacheWritePerM: null,
    batchInputPerM: 0.05, batchOutputPerM: 0.05,
    sourceUrl: "https://docs.mistral.ai/inference/pricing", checked: CHECKED,
    notes: "No cached-input price listed. Batch is 50% per mistral.ai/pricing.",
  },
  // DeepSeek
  {
    id: "deepseek-v4-pro", provider: "deepseek", name: "DeepSeek V4 Pro", tier: "flagship",
    inputPerM: 1.32, outputPerM: 3.96, cacheReadPerM: 0.044, cacheWritePerM: null,
    batchInputPerM: null, batchOutputPerM: null,
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/", checked: CHECKED,
    notes: "Peak-hour rates. Off-peak is half. No batch discount is listed.",
  },
  {
    id: "deepseek-flash", provider: "deepseek", name: "DeepSeek V4.1 Flash", tier: "small",
    inputPerM: 0.3, outputPerM: 1.2, cacheReadPerM: 0.006, cacheWritePerM: null,
    batchInputPerM: null, batchOutputPerM: null,
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/", checked: CHECKED,
    notes: "Peak-hour rates. Off-peak is half. No batch discount is listed.",
  },
  // Groq (open-weight, hosted)
  {
    id: "gpt-oss-120b-groq", provider: "groq", name: "GPT-OSS 120B (Groq)", tier: "flagship",
    inputPerM: 0.33, outputPerM: 0.71, cacheReadPerM: null, cacheWritePerM: null,
    batchInputPerM: null, batchOutputPerM: null,
    sourceUrl: "https://console.groq.com/docs/models", checked: CHECKED,
    notes: "Caching and batch are not claimed because no official Groq source was captured.",
  },
  {
    id: "gpt-oss-20b-groq", provider: "groq", name: "GPT-OSS 20B (Groq)", tier: "small",
    inputPerM: 0.17, outputPerM: 0.36, cacheReadPerM: null, cacheWritePerM: null,
    batchInputPerM: null, batchOutputPerM: null,
    sourceUrl: "https://console.groq.com/docs/models", checked: CHECKED,
    notes: "Caching and batch are not claimed because no official Groq source was captured.",
  },
];

export function getModel(id: string): ModelPrice | undefined {
  return MODELS.find((m) => m.id === id);
}
