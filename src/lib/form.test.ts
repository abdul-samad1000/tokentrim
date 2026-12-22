import { describe, expect, it } from "vitest";
import { DEFAULT_LINES, MAX_LINES, loadLines, newLine, parseForm } from "./form";

function valid() {
  return { ...DEFAULT_LINES[0]!, id: "a" };
}

describe("workload form", () => {
  it("converts typed text into engine input, turning percents into shares", () => {
    const parsed = parseForm([{ ...valid(), requests: "40,000", prefixPercent: "70" }]);
    expect(parsed.errors).toEqual([]);
    expect(parsed.lines[0]?.requestsPerMonth).toBe(40_000);
    expect(parsed.lines[0]?.cachedPrefixShare).toBeCloseTo(0.7, 6);
  });

  it("explains each problem in plain English instead of calculating", () => {
    const parsed = parseForm([
      { ...valid(), requests: "-5", inputTokens: "", prefixPercent: "150" },
    ]);
    expect(parsed.lines).toHaveLength(0);
    expect(parsed.errors).toHaveLength(3);
    expect(parsed.errors[0]).toContain("requests per month");
  });

  it("rejects an unknown model and too many lines", () => {
    expect(parseForm([{ ...valid(), modelId: "nope" }]).errors[0]).toContain("choose a model");
    const many = Array.from({ length: MAX_LINES + 1 }, () => ({ ...valid(), ...newLine(), requests: "1", inputTokens: "1" }));
    expect(parseForm(many).errors.join(" ")).toContain("at most");
  });

  it("restores a saved form after a reload", () => {
    const saved = [{ ...valid(), label: "Saved line" }];
    expect(loadLines(JSON.stringify(saved))[0]?.label).toBe("Saved line");
  });

  it("falls back to the example when saved data is missing or damaged", () => {
    expect(loadLines(null)).toEqual(DEFAULT_LINES);
    expect(loadLines("{not json")).toEqual(DEFAULT_LINES);
    expect(loadLines(JSON.stringify([{ id: 1 }]))).toEqual(DEFAULT_LINES);
  });
});
