import { describe, expect, it } from "vitest";
import { MODELS } from "./pricing";
import { INDEX_SCORE, meetsRequirement, modelTier } from "./tiers";

describe("model tiers", () => {
  it("has a benchmark entry for every priced model", () => {
    for (const model of MODELS) {
      expect(model.id in INDEX_SCORE).toBe(true);
    }
  });

  it("never recommends a model with no benchmark score", () => {
    expect(modelTier("gpt-oss-120b-groq")).toBeNull();
    expect(
      meetsRequirement("gpt-oss-120b-groq", "classification", "cheapest"),
    ).toBe(false);
  });

  it("lets only frontier-tier models satisfy 'must stay frontier'", () => {
    expect(meetsRequirement("claude-fable-5-2", "chat", "frontier")).toBe(true);
    expect(meetsRequirement("gemini-helium", "chat", "frontier")).toBe(false);
  });

  it("applies the minimum tier for each task type", () => {
    expect(
      meetsRequirement("claude-haiku-5-5", "classification", "good_enough"),
    ).toBe(true);
    expect(meetsRequirement("claude-haiku-5-5", "code", "good_enough")).toBe(
      false,
    );
    expect(meetsRequirement("gpt-6-luna", "classification", "cheapest")).toBe(
      true,
    );
  });
});
