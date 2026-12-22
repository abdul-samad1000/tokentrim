import { describe, expect, it } from "vitest";
import {
  ASSUMPTIONS,
  analyseLine,
  analyseWorkload,
  type WorkloadLine,
} from "./engine";

function line(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: "l1",
    label: "Test line",
    modelId: "claude-sonnet-5-5",
    requestsPerMonth: 10_000,
    inputTokens: 1_000,
    outputTokens: 200,
    task: "chat",
    quality: "good_enough",
    cachedPrefixShare: 0,
    batchableShare: 0,
    ...overrides,
  };
}

describe("cost engine", () => {
  it("computes the current monthly cost from published per-token prices", () => {
    // Sonnet 5.5: $2 in, $10 out per 1M. (1000*2 + 200*10) / 1e6 * 1000 requests = $4.00
    const result = analyseLine(line({ requestsPerMonth: 1_000 }));
    expect(result.currentMonthly).toBeCloseTo(4, 6);
  });

  it("downgrades to the cheapest model that meets the quality requirement", () => {
    const result = analyseLine(
      line({
        modelId: "claude-fable-5-2",
        task: "classification",
        quality: "good_enough",
      }),
    );
    // Haiku 5.5 is the cheapest rated model at tier 3 or better.
    expect(result.targetModelId).toBe("claude-haiku-5-5");
    expect(result.levers.downgrade).toBeGreaterThan(0);
  });

  it("never downgrades or routes when the user must stay frontier", () => {
    const result = analyseLine(
      line({ modelId: "claude-fable-5-2", quality: "frontier" }),
    );
    expect(result.targetModelId).toBe("claude-fable-5-2");
    expect(result.levers.downgrade).toBe(0);
    expect(result.levers.routing).toBe(0);
  });

  it("prices caching on the recommended model, not the one being replaced", () => {
    const result = analyseLine(
      line({
        modelId: "claude-fable-5-2",
        task: "classification",
        quality: "good_enough",
        cachedPrefixShare: 0.8,
      }),
    );
    expect(result.targetModelId).toBe("claude-haiku-5-5");
    // Haiku: input $0.10, cache read $0.01, cache write $0.125 per 1M tokens.
    const hit = ASSUMPTIONS.cacheHitRate;
    const prefixTokens = 1_000 * 0.8;
    const perRequestSaving =
      (prefixTokens * (0.1 - (hit * 0.01 + (1 - hit) * 0.125))) / 1e6;
    expect(result.levers.caching).toBeCloseTo(perRequestSaving * 10_000, 6);
  });

  it("does not stack batch pricing on top of caching (no double-counting)", () => {
    // Fable 5.2, frontier, 95% cached prefix, all traffic batchable.
    // Cached request: $0.005521. Batch request: $0.006. Caching already wins,
    // so batch must add nothing. A naive sum would claim another 50% off.
    const result = analyseLine(
      line({
        modelId: "claude-fable-5-2",
        quality: "frontier",
        inputTokens: 1_000,
        outputTokens: 100,
        cachedPrefixShare: 0.95,
        batchableShare: 1,
      }),
    );
    expect(result.currentMonthly).toBeCloseTo(120, 4);
    expect(result.levers.batch).toBeCloseTo(0, 6);
    expect(result.optimisedMonthly).toBeCloseTo(55.21, 1);
    // Naive stacking would give 120 - cache saving - 50% of the rest, far lower.
    expect(result.optimisedMonthly).toBeGreaterThan(120 * 0.4);
  });

  it("makes the levers add up exactly to the total saving", () => {
    const result = analyseLine(
      line({
        modelId: "gpt-6-3-astra",
        task: "summarisation",
        cachedPrefixShare: 0.6,
        batchableShare: 0.5,
      }),
    );
    const { downgrade, caching, batch, routing } = result.levers;
    expect(downgrade).toBeGreaterThanOrEqual(0);
    expect(caching).toBeGreaterThanOrEqual(0);
    expect(batch).toBeGreaterThanOrEqual(0);
    expect(routing).toBeGreaterThanOrEqual(0);
    expect(result.currentMonthly - downgrade - caching - batch - routing).toBeCloseTo(
      result.optimisedMonthly,
      6,
    );
    expect(result.optimisedMonthly).toBeGreaterThanOrEqual(0);
  });

  it("applies Meterline's flat 20% discount last, on the remaining bill", () => {
    const result = analyseLine(line({ modelId: "claude-fable-5-2" }));
    expect(result.levers.committed).toBeCloseTo(result.optimisedMonthly * 0.2, 6);
    expect(result.withMeterlineMonthly).toBeCloseTo(result.optimisedMonthly * 0.8, 6);
  });

  it("claims no routing saving when the target is already the cheapest rated model", () => {
    const result = analyseLine(
      line({ modelId: "claude-haiku-5-5", quality: "cheapest" }),
    );
    expect(result.targetModelId).toBe("claude-haiku-5-5");
    expect(result.levers.routing).toBe(0);
  });

  it("says so honestly when there is nothing to save", () => {
    const report = analyseWorkload([
      line({ modelId: "gpt-6-luna", quality: "cheapest", requestsPerMonth: 100 }),
    ]);
    expect(report.totals.freeSavingsMonthly).toBeCloseTo(0, 6);
    expect(report.alreadyEfficient).toBe(true);
    expect(report.verdict).toBe("low");
    expect(report.lines[0]?.reason).toContain("Already efficient");
  });

  it("flags high-savings workloads for the Meterline call-to-action", () => {
    const report = analyseWorkload([
      line({
        modelId: "claude-fable-5-2",
        requestsPerMonth: 2_000_000,
        task: "classification",
      }),
    ]);
    expect(report.verdict).toBe("high");
  });

  it("returns at most three options, cheapest first, and never an unrated model", () => {
    const result = analyseLine(
      line({ modelId: "claude-fable-5-2", task: "chat", quality: "cheapest" }),
    );
    expect(result.options.length).toBeLessThanOrEqual(3);
    for (let i = 1; i < result.options.length; i++) {
      const prev = result.options[i - 1];
      const next = result.options[i];
      if (prev && next) {
        expect(prev.optimisedMonthly).toBeLessThanOrEqual(next.optimisedMonthly + 1e-9);
      }
    }
    for (const option of result.options) {
      if (!option.isCurrent) expect(option.tier).not.toBeNull();
    }
  });

  it("rejects a model that is not in the pricing table", () => {
    expect(() => analyseLine(line({ modelId: "made-up-model" }))).toThrow(
      "Unknown model",
    );
  });

  it("clamps shares outside 0 to 1 instead of producing negative costs", () => {
    const result = analyseLine(
      line({ cachedPrefixShare: 5, batchableShare: -2, modelId: "claude-fable-5-2" }),
    );
    expect(result.optimisedMonthly).toBeGreaterThanOrEqual(0);
  });
});
