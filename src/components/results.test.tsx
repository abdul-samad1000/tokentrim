import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { analyseWorkload, type WorkloadLine } from "@/lib/engine";
import { Results } from "./results";

const base: WorkloadLine = {
  id: "a",
  label: "Support chatbot",
  modelId: "gpt-6-3-astra",
  requestsPerMonth: 40_000,
  inputTokens: 3_000,
  outputTokens: 400,
  task: "chat",
  quality: "good_enough",
  cachedPrefixShare: 0.7,
  batchableShare: 0,
};

describe("results page", () => {
  it("shows the headline numbers, the lever chart and the top options", () => {
    const html = renderToStaticMarkup(<Results report={analyseWorkload([base])} />);
    expect(html).toContain("You spend today");
    expect(html).toContain("Annual savings");
    expect(html).toContain("Where the savings come from");
    expect(html).toContain("Top options for this line");
    expect(html).toContain("Support chatbot");
  });

  it("points high-savings users to Meterline", () => {
    const html = renderToStaticMarkup(
      <Results report={analyseWorkload([{ ...base, requestsPerMonth: 4_000_000 }])} />,
    );
    expect(html).toContain("Meterline could take your total saving");
  });

  it("is honest and does not pitch Meterline when the setup is already efficient", () => {
    const html = renderToStaticMarkup(
      <Results
        report={analyseWorkload([
          { ...base, modelId: "gpt-6-luna", quality: "cheapest", requestsPerMonth: 100, cachedPrefixShare: 0 },
        ])}
      />,
    );
    expect(html).toContain("already efficient");
    expect(html).not.toContain("Meterline could take your total saving");
  });
});
