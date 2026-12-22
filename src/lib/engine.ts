import { MODELS, getModel, type ModelPrice } from "./pricing";
import {
  meetsRequirement,
  modelTier,
  type QualityRequirement,
  type QualityTier,
  type TaskType,
} from "./tiers";

const M = 1_000_000;
const EPS = 1e-9;

/**
 * Every assumption the engine makes. The results page shows these to the user,
 * and the numbers are repeated in ARCHITECTURE.md.
 */
export const ASSUMPTIONS = {
  /** Share of cached-prefix tokens served as cache reads. The rest are (re)written. */
  cacheHitRate: 0.9,
  /** Meterline's committed-capacity discount, flat off list price. */
  committedDiscount: 0.2,
  /**
   * Share of requests assumed "easy" enough to send to the cheapest rated model.
   * These are judgment calls, not measurements. Simple, repetitive tasks have more
   * easy requests; code and agentic work has few.
   */
  routingEasyShare: {
    classification: 0.7,
    chat: 0.5,
    summarisation: 0.4,
    rag: 0.3,
    code: 0.2,
    agentic: 0.1,
  } satisfies Record<TaskType, number>,
  /** Verdict thresholds, in USD per month. */
  highSavingsPerMonth: 1000,
  lowSavingsPerMonth: 50,
} as const;

export interface WorkloadLine {
  id: string;
  label: string;
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: TaskType;
  quality: QualityRequirement;
  /** 0 to 1: share of input tokens that is a repeated prefix. */
  cachedPrefixShare: number;
  /** 0 to 1: share of requests that can wait up to 24 hours. */
  batchableShare: number;
}

export interface LeverBreakdown {
  downgrade: number;
  caching: number;
  batch: number;
  routing: number;
  /** Meterline's committed-capacity discount, applied last, on top of the others. */
  committed: number;
}

export interface ModelOption {
  modelId: string;
  name: string;
  tier: QualityTier | null;
  optimisedMonthly: number;
  isCurrent: boolean;
}

export interface LineResult {
  lineId: string;
  label: string;
  currentModelId: string;
  targetModelId: string;
  routerModelId: string | null;
  currentMonthly: number;
  /** After downgrade, caching, batch and routing. Excludes Meterline's discount. */
  optimisedMonthly: number;
  withMeterlineMonthly: number;
  levers: LeverBreakdown;
  options: ModelOption[];
  reason: string;
}

export type Verdict = "high" | "medium" | "low";

export interface Report {
  lines: LineResult[];
  totals: {
    currentMonthly: number;
    optimisedMonthly: number;
    withMeterlineMonthly: number;
    freeSavingsMonthly: number;
    freeSavingsAnnual: number;
    potentialSavingsMonthly: number;
    potentialSavingsAnnual: number;
    levers: LeverBreakdown;
  };
  verdict: Verdict;
  /** True when the free levers save under 5% of the current bill. */
  alreadyEfficient: boolean;
}

const clamp01 = (n: number): number =>
  Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
const nonNegative = (n: number): number =>
  Number.isFinite(n) ? Math.max(0, n) : 0;

function sanitise(line: WorkloadLine): WorkloadLine {
  return {
    ...line,
    requestsPerMonth: nonNegative(line.requestsPerMonth),
    inputTokens: nonNegative(line.inputTokens),
    outputTokens: nonNegative(line.outputTokens),
    cachedPrefixShare: clamp01(line.cachedPrefixShare),
    batchableShare: clamp01(line.batchableShare),
  };
}

/** USD for one request at the model's standard (list) price. */
function standardPerRequest(m: ModelPrice, line: WorkloadLine): number {
  return (
    (line.inputTokens * m.inputPerM + line.outputTokens * m.outputPerM) / M
  );
}

/**
 * USD for one request with prompt caching. Of the cached prefix, cacheHitRate is
 * billed at the cache-read price and the rest at the cache-write price (or the
 * normal input price where the provider charges no write premium).
 * With no verified cache price, no saving is claimed.
 */
function cachedPerRequest(m: ModelPrice, line: WorkloadLine): number {
  const standard = standardPerRequest(m, line);
  if (m.cacheReadPerM === null || line.cachedPrefixShare <= 0) return standard;
  const prefixTokens = line.inputTokens * line.cachedPrefixShare;
  const writePrice = m.cacheWritePerM ?? m.inputPerM;
  const hit = ASSUMPTIONS.cacheHitRate;
  const cachedPrefixCost =
    (prefixTokens * (hit * m.cacheReadPerM + (1 - hit) * writePrice)) / M;
  const normalPrefixCost = (prefixTokens * m.inputPerM) / M;
  return standard - Math.max(0, normalPrefixCost - cachedPrefixCost);
}

/** USD for one request at the batch price, or null when no batch price is verified. */
function batchPerRequest(m: ModelPrice, line: WorkloadLine): number | null {
  if (m.batchInputPerM === null || m.batchOutputPerM === null) return null;
  return (
    (line.inputTokens * m.batchInputPerM +
      line.outputTokens * m.batchOutputPerM) /
    M
  );
}

interface Priced {
  /** Monthly cost at list price. */
  standard: number;
  /** After prompt caching on all requests. */
  afterCache: number;
  /** After batch pricing on the batchable share. */
  afterBatch: number;
}

/**
 * Price one model for a line, applying levers in a fixed order:
 * 1. caching on every request;
 * 2. batch on the batchable share, which REPLACES the cached price for those
 *    requests only where batch is cheaper. Batch and caching are never stacked,
 *    because stacking is not verified for every provider, and that would
 *    double-count.
 */
function priceModel(m: ModelPrice, line: WorkloadLine): Priced {
  const requests = line.requestsPerMonth;
  const standard = standardPerRequest(m, line) * requests;
  const cachedReq = cachedPerRequest(m, line);
  const batchReq = batchPerRequest(m, line);
  const afterCache = cachedReq * requests;
  const batched = batchReq === null ? cachedReq : Math.min(cachedReq, batchReq);
  const share = line.batchableShare;
  const afterBatch = requests * ((1 - share) * cachedReq + share * batched);
  return { standard, afterCache, afterBatch };
}

/** The cheapest model with a benchmark score, used for easy requests. */
function pickRouter(line: WorkloadLine): ModelPrice | null {
  let best: ModelPrice | null = null;
  let bestCost = Infinity;
  let bestTier: QualityTier = 4;
  for (const m of MODELS) {
    const tier = modelTier(m.id);
    if (tier === null) continue;
    const cost = standardPerRequest(m, line);
    const cheaper = cost < bestCost - EPS;
    const sameButBetter = Math.abs(cost - bestCost) <= EPS && tier < bestTier;
    if (cheaper || sameButBetter) {
      best = m;
      bestCost = cost;
      bestTier = tier;
    }
  }
  return best;
}

const REQUIREMENT_LABEL: Record<QualityRequirement, string> = {
  frontier: "frontier-only",
  good_enough: "good-enough",
  cheapest: "cheapest-that-works",
};

const TASK_LABEL: Record<TaskType, string> = {
  chat: "chat",
  classification: "classification and extraction",
  summarisation: "summarisation",
  code: "code generation",
  rag: "RAG and Q&A",
  agentic: "agentic work",
};

function buildReason(
  line: WorkloadLine,
  current: ModelPrice,
  target: ModelPrice,
  levers: LeverBreakdown,
  routerName: string | null,
): string {
  if (target.id !== current.id) {
    return `Move to ${target.name}: it meets the ${REQUIREMENT_LABEL[line.quality]} bar for ${TASK_LABEL[line.task]} at a lower cost.`;
  }
  const parts: string[] = [];
  if (levers.caching > 0) parts.push("prompt caching");
  if (levers.batch > 0) parts.push("batch pricing");
  if (levers.routing > 0 && routerName) parts.push(`routing easy requests to ${routerName}`);
  if (parts.length > 0) {
    return `Keep ${current.name}: ${parts.join(" and ")} cut the bill without changing quality.`;
  }
  return "Already efficient: no verified saving was found for this line.";
}

export function analyseLine(input: WorkloadLine): LineResult {
  const line = sanitise(input);
  const current = getModel(line.modelId);
  if (!current) throw new Error(`Unknown model: ${line.modelId}`);

  const currentMonthly = priceModel(current, line).standard;

  // Step 1, downgrade: the current model is always allowed. Any other model must
  // meet the quality requirement and cost no more than the current one.
  const candidates = MODELS.filter(
    (m) =>
      m.id === current.id ||
      (meetsRequirement(m.id, line.task, line.quality) &&
        priceModel(m, line).standard <= currentMonthly + EPS),
  )
    .map((model) => ({ model, priced: priceModel(model, line) }))
    .sort((a, b) => {
      const diff = a.priced.afterBatch - b.priced.afterBatch;
      if (Math.abs(diff) > EPS) return diff;
      if (a.model.id === current.id) return -1;
      if (b.model.id === current.id) return 1;
      return (modelTier(a.model.id) ?? 9) - (modelTier(b.model.id) ?? 9);
    });

  const best = candidates[0];
  if (!best) throw new Error("No candidate models");
  const target = best.model;

  // Steps 2 and 3, caching then batch, are priced on the target model only, so
  // savings on a model we replaced are never counted.
  const downgrade = currentMonthly - best.priced.standard;
  const caching = best.priced.standard - best.priced.afterCache;
  const batch = best.priced.afterCache - best.priced.afterBatch;

  // Step 4, routing: easy requests move to the cheapest rated model. We compare
  // against what those requests cost AFTER steps 1 to 3, so nothing is counted
  // twice. Routed requests are priced at list price on the router (conservative).
  let routing = 0;
  let routerModelId: string | null = null;
  let routerName: string | null = null;
  if (line.quality !== "frontier") {
    const router = pickRouter(line);
    if (router && router.id !== target.id) {
      const share = ASSUMPTIONS.routingEasyShare[line.task];
      const before = share * best.priced.afterBatch;
      const after = share * standardPerRequest(router, line) * line.requestsPerMonth;
      if (before - after > EPS) {
        routing = before - after;
        routerModelId = router.id;
        routerName = router.name;
      }
    }
  }

  const optimisedMonthly = currentMonthly - downgrade - caching - batch - routing;
  // Step 5, committed capacity: Meterline's flat discount on what is left.
  const committed = optimisedMonthly * ASSUMPTIONS.committedDiscount;
  const levers: LeverBreakdown = { downgrade, caching, batch, routing, committed };

  return {
    lineId: line.id,
    label: line.label,
    currentModelId: current.id,
    targetModelId: target.id,
    routerModelId,
    currentMonthly,
    optimisedMonthly,
    withMeterlineMonthly: optimisedMonthly - committed,
    levers,
    options: candidates.slice(0, 3).map((c) => ({
      modelId: c.model.id,
      name: c.model.name,
      tier: modelTier(c.model.id),
      optimisedMonthly: c.priced.afterBatch,
      isCurrent: c.model.id === current.id,
    })),
    reason: buildReason(line, current, target, levers, routerName),
  };
}

const emptyLevers = (): LeverBreakdown => ({
  downgrade: 0,
  caching: 0,
  batch: 0,
  routing: 0,
  committed: 0,
});

export function analyseWorkload(lines: WorkloadLine[]): Report {
  const results = lines.map(analyseLine);
  const levers = emptyLevers();
  let currentMonthly = 0;
  let optimisedMonthly = 0;
  let withMeterlineMonthly = 0;
  for (const r of results) {
    currentMonthly += r.currentMonthly;
    optimisedMonthly += r.optimisedMonthly;
    withMeterlineMonthly += r.withMeterlineMonthly;
    levers.downgrade += r.levers.downgrade;
    levers.caching += r.levers.caching;
    levers.batch += r.levers.batch;
    levers.routing += r.levers.routing;
    levers.committed += r.levers.committed;
  }
  const freeSavingsMonthly = currentMonthly - optimisedMonthly;
  const potentialSavingsMonthly = currentMonthly - withMeterlineMonthly;

  let verdict: Verdict = "medium";
  if (potentialSavingsMonthly > ASSUMPTIONS.highSavingsPerMonth) verdict = "high";
  else if (potentialSavingsMonthly < ASSUMPTIONS.lowSavingsPerMonth) verdict = "low";

  return {
    lines: results,
    totals: {
      currentMonthly,
      optimisedMonthly,
      withMeterlineMonthly,
      freeSavingsMonthly,
      freeSavingsAnnual: freeSavingsMonthly * 12,
      potentialSavingsMonthly,
      potentialSavingsAnnual: potentialSavingsMonthly * 12,
      levers,
    },
    verdict,
    alreadyEfficient: freeSavingsMonthly < 0.05 * currentMonthly,
  };
}
