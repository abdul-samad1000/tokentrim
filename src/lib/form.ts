import type { WorkloadLine } from "./engine";
import { getModel, type Provider } from "./pricing";
import type { QualityRequirement, TaskType } from "./tiers";

export const MAX_LINES = 8;
export const LIMITS = {
  requestsPerMonth: 10_000_000_000,
  tokensPerRequest: 2_000_000,
} as const;

export const PROVIDER_LABEL: Record<Provider, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google (Gemini)",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  groq: "Groq (open-weight)",
};

export const TASK_OPTIONS: { value: TaskType; label: string }[] = [
  { value: "chat", label: "Chat assistant" },
  { value: "classification", label: "Classification / extraction" },
  { value: "summarisation", label: "Summarisation" },
  { value: "code", label: "Code generation" },
  { value: "rag", label: "RAG / Q&A" },
  { value: "agentic", label: "Agentic / multi-step" },
];

export const QUALITY_OPTIONS: { value: QualityRequirement; label: string }[] = [
  { value: "frontier", label: "Must stay frontier" },
  { value: "good_enough", label: "Good enough is fine" },
  { value: "cheapest", label: "Cheapest that works" },
];

/** What the user types. Everything is a string so half-typed input never breaks the form. */
export interface FormLine {
  id: string;
  label: string;
  modelId: string;
  requests: string;
  inputTokens: string;
  outputTokens: string;
  task: TaskType;
  quality: QualityRequirement;
  prefixPercent: string;
  batchPercent: string;
}

export const DEFAULT_LINES: FormLine[] = [
  {
    id: "line-1",
    label: "Support chatbot",
    modelId: "gpt-6-3-astra",
    requests: "40000",
    inputTokens: "3000",
    outputTokens: "400",
    task: "chat",
    quality: "good_enough",
    prefixPercent: "70",
    batchPercent: "0",
  },
];

export function newLine(): FormLine {
  return {
    id: `line-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    label: "",
    modelId: "gpt-6-2-sol",
    requests: "",
    inputTokens: "",
    outputTokens: "",
    task: "chat",
    quality: "good_enough",
    prefixPercent: "0",
    batchPercent: "0",
  };
}

const TASKS = new Set<string>(TASK_OPTIONS.map((o) => o.value));
const QUALITIES = new Set<string>(QUALITY_OPTIONS.map((o) => o.value));

function isFormLine(value: unknown): value is FormLine {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  const strings = [
    "id",
    "label",
    "modelId",
    "requests",
    "inputTokens",
    "outputTokens",
    "prefixPercent",
    "batchPercent",
  ];
  return (
    strings.every((key) => typeof v[key] === "string") &&
    typeof v.task === "string" &&
    TASKS.has(v.task) &&
    typeof v.quality === "string" &&
    QUALITIES.has(v.quality)
  );
}

/** Read the saved form. Anything missing or damaged falls back to the example line. */
export function loadLines(raw: string | null): FormLine[] {
  if (raw === null) return DEFAULT_LINES;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      Array.isArray(parsed) &&
      parsed.length > 0 &&
      parsed.length <= MAX_LINES &&
      parsed.every(isFormLine)
    ) {
      return parsed;
    }
  } catch {
    // Damaged JSON: use the default below.
  }
  return DEFAULT_LINES;
}

function toNumber(text: string): number | null {
  const cleaned = text.trim().replace(/,/g, "");
  if (cleaned === "") return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

export interface ParsedForm {
  lines: WorkloadLine[];
  errors: string[];
}

/** Turn what the user typed into engine input, or a list of plain-English problems. */
export function parseForm(formLines: FormLine[]): ParsedForm {
  const errors: string[] = [];
  const lines: WorkloadLine[] = [];

  if (formLines.length === 0) errors.push("Add at least one workload line.");
  if (formLines.length > MAX_LINES) errors.push(`Use at most ${MAX_LINES} lines.`);

  formLines.forEach((line, index) => {
    const name = line.label.trim() || `Line ${index + 1}`;
    const requests = toNumber(line.requests);
    const input = toNumber(line.inputTokens);
    const output = toNumber(line.outputTokens);
    const prefix = toNumber(line.prefixPercent);
    const batch = toNumber(line.batchPercent);
    let ok = true;

    if (!getModel(line.modelId)) {
      errors.push(`${name}: choose a model.`);
      ok = false;
    }
    if (requests === null || requests <= 0 || requests > LIMITS.requestsPerMonth) {
      errors.push(`${name}: requests per month must be a number above 0.`);
      ok = false;
    }
    if (input === null || input <= 0 || input > LIMITS.tokensPerRequest) {
      errors.push(`${name}: average input tokens must be a number above 0.`);
      ok = false;
    }
    if (output === null || output < 0 || output > LIMITS.tokensPerRequest) {
      errors.push(`${name}: average output tokens must be 0 or more.`);
      ok = false;
    }
    if (prefix === null || prefix < 0 || prefix > 100) {
      errors.push(`${name}: the repeated prefix must be between 0 and 100 percent.`);
      ok = false;
    }
    if (batch === null || batch < 0 || batch > 100) {
      errors.push(`${name}: the share that can wait must be between 0 and 100 percent.`);
      ok = false;
    }

    if (ok && requests !== null && input !== null && output !== null && prefix !== null && batch !== null) {
      lines.push({
        id: line.id,
        label: name,
        modelId: line.modelId,
        requestsPerMonth: requests,
        inputTokens: input,
        outputTokens: output,
        task: line.task,
        quality: line.quality,
        cachedPrefixShare: prefix / 100,
        batchableShare: batch / 100,
      });
    }
  });

  return { lines, errors };
}

