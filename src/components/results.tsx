import { ASSUMPTIONS, type LineResult, type ModelOption, type Report } from "@/lib/engine";
import { formatPercent, formatUsd, tierLabel } from "@/lib/format";
import { MODELS, getModel } from "@/lib/pricing";
import { modelTier } from "@/lib/tiers";

const PRICES_CHECKED = MODELS.map((m) => m.checked).sort().at(-1) ?? "";

function Stat({ label, value, tone }: { label: string; value: string; tone?: "save" }) {
  return (
    <div className="rounded-sm border border-line bg-surface p-5 sm:p-6">
      <p className="font-mono text-xs uppercase tracking-widest text-muted">{label}</p>
      <p
        className={`mt-3 font-display text-4xl font-medium tracking-tight sm:text-5xl ${
          tone === "save" ? "text-save" : ""
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function LeverChart({ report }: { report: Report }) {
  const { levers } = report.totals;
  const rows = [
    { name: "Model downgrade", value: levers.downgrade },
    { name: "Prompt caching", value: levers.caching },
    { name: "Batch pricing", value: levers.batch },
    { name: "Smart routing", value: levers.routing },
  ];
  const max = Math.max(...rows.map((r) => r.value), levers.committed);

  return (
    <section aria-labelledby="levers-heading" className="mt-12">
      <h2 id="levers-heading" className="font-display text-2xl font-medium tracking-tight">
        Where the savings come from
      </h2>
      {max <= 0 ? (
        <p className="mt-4 text-muted">No lever found a verified saving for this workload.</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {[...rows, { name: "Meterline committed capacity (on top)", value: levers.committed }].map(
            (row, i) => (
              <li key={row.name} className="grid items-center gap-2 sm:grid-cols-[14rem_1fr_6rem] sm:gap-4">
                <span className="text-sm font-medium">{row.name}</span>
                <span aria-hidden className="block h-4 rounded-sm bg-line">
                  <span
                    className={`block h-4 rounded-sm ${i === rows.length ? "bg-accent" : "bg-save"}`}
                    style={{ width: `${max > 0 ? (row.value / max) * 100 : 0}%` }}
                  />
                </span>
                <span className="font-mono text-sm sm:text-right">{formatUsd(row.value)}/mo</span>
              </li>
            ),
          )}
        </ul>
      )}
    </section>
  );
}

function tradeOff(option: ModelOption, line: LineResult): string {
  if (option.isCurrent) return "Your current model, with caching and batch applied.";
  const currentTier = modelTier(line.currentModelId);
  const cheaper = line.currentMonthly > 0 ? 1 - option.optimisedMonthly / line.currentMonthly : 0;
  let quality = `${tierLabel(option.tier)} tier`;
  if (currentTier !== null && option.tier !== null) {
    const diff = option.tier - currentTier;
    if (diff > 0) quality += `, ${diff} tier${diff > 1 ? "s" : ""} below your current model`;
    else if (diff === 0) quality += ", same tier as today";
    else quality += ", a higher tier than today";
  }
  return `${quality}. ${formatPercent(cheaper)} cheaper than today.`;
}

function LineCard({ line }: { line: LineResult }) {
  const current = getModel(line.currentModelId);
  const target = getModel(line.targetModelId);
  const router = line.routerModelId ? getModel(line.routerModelId) : null;
  const saved = line.currentMonthly - line.optimisedMonthly;
  const savedShare = line.currentMonthly > 0 ? saved / line.currentMonthly : 0;
  const changed = line.targetModelId !== line.currentModelId;

  return (
    <article className="rounded-sm border border-line bg-surface p-5 sm:p-6">
      <h3 className="font-display text-xl font-medium">{line.label}</h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-muted">Today</p>
          <p className="mt-1 font-medium">{current?.name}</p>
          <p className="font-mono">{formatUsd(line.currentMonthly)}/mo</p>
        </div>
        <span aria-hidden className="hidden text-2xl text-muted sm:block">
          &rarr;
        </span>
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-muted">
            {changed ? "Recommended" : "Keep"}
          </p>
          <p className="mt-1 font-medium">{target?.name}</p>
          <p className="font-mono text-save">
            {formatUsd(line.optimisedMonthly)}/mo
            {saved > 0.005 && <span> (save {formatUsd(saved)}, {formatPercent(savedShare)})</span>}
          </p>
        </div>
      </div>
      <p className="mt-4">{line.reason}</p>
      {router && line.levers.routing > 0 && (
        <p className="mt-2 text-sm text-muted">
          Routing: send the easy requests to {router.name} and keep the hard ones on{" "}
          {target?.name}. This saves {formatUsd(line.levers.routing)}/mo and rests on an assumed
          easy-request share (see the assumptions below).
        </p>
      )}

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
          <caption className="pb-2 text-left font-mono text-xs uppercase tracking-widest text-muted">
            Top options for this line
          </caption>
          <thead>
            <tr className="border-b border-line">
              <th scope="col" className="py-2 pr-4 font-medium">Model</th>
              <th scope="col" className="py-2 pr-4 font-medium">Monthly cost</th>
              <th scope="col" className="py-2 font-medium">Trade-off</th>
            </tr>
          </thead>
          <tbody>
            {line.options.map((option) => (
              <tr key={option.modelId} className="border-b border-line align-top">
                <th scope="row" className="py-2 pr-4 font-medium">{option.name}</th>
                <td className="py-2 pr-4 font-mono">{formatUsd(option.optimisedMonthly)}</td>
                <td className="py-2 text-muted">{tradeOff(option, line)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
}

function Verdict({ report }: { report: Report }) {
  const t = report.totals;
  if (report.verdict === "high") {
    return (
      <section className="mt-10 rounded-sm bg-ink p-6 text-canvas sm:p-8">
        <h2 className="font-display text-2xl font-medium">
          Meterline could take your total saving to {formatUsd(t.potentialSavingsAnnual)} a year
        </h2>
        <p className="mt-3 max-w-2xl opacity-90">
          At this size the biggest remaining lever is committed capacity. Meterline sells it at a
          flat {formatPercent(ASSUMPTIONS.committedDiscount)} off list price and routes each request
          to the cheapest model that can handle it. Your bill would come to{" "}
          {formatUsd(t.withMeterlineMonthly)} a month.
        </p>
      </section>
    );
  }
  if (report.verdict === "low" || report.alreadyEfficient) {
    return (
      <section className="mt-10 rounded-sm bg-save-soft p-6 sm:p-8">
        <h2 className="font-display text-2xl font-medium text-save">
          Your setup is already efficient
        </h2>
        <p className="mt-3 max-w-2xl text-muted">
          We found very little we could verify, so we are not going to invent savings. Prices move
          often, so it is worth checking again when a provider changes its rates.
        </p>
      </section>
    );
  }
  return (
    <section className="mt-10 rounded-sm bg-save-soft p-6 sm:p-8">
      <h2 className="font-display text-2xl font-medium text-save">
        With Meterline the bill drops to {formatUsd(t.withMeterlineMonthly)} a month
      </h2>
      <p className="mt-3 max-w-2xl text-muted">
        That adds a flat {formatPercent(ASSUMPTIONS.committedDiscount)} committed-capacity
        discount on top of the changes above.
      </p>
    </section>
  );
}

export function Results({ report }: { report: Report }) {
  const t = report.totals;
  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="You spend today" value={`${formatUsd(t.currentMonthly)}/mo`} />
        <Stat label="You could spend" value={`${formatUsd(t.optimisedMonthly)}/mo`} />
        <Stat label="Annual savings" value={formatUsd(t.freeSavingsAnnual)} tone="save" />
      </div>

      <Verdict report={report} />
      <LeverChart report={report} />

      <section aria-labelledby="lines-heading" className="mt-12">
        <h2 id="lines-heading" className="font-display text-2xl font-medium tracking-tight">
          Line by line
        </h2>
        <div className="mt-6 space-y-6">
          {report.lines.map((line) => (
            <LineCard key={line.lineId} line={line} />
          ))}
        </div>
      </section>

      <section aria-labelledby="assumptions-heading" className="mt-12">
        <h2 id="assumptions-heading" className="font-display text-2xl font-medium tracking-tight">
          How we calculated this
        </h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-muted">
          <li>
            Levers are applied in this order: switch model, then caching, then batch, then routing,
            then Meterline. Each is priced on the model that remains, so nothing is counted twice.
          </li>
          <li>Batch pricing replaces caching on the requests that can wait. The two never stack.</li>
          <li>
            Caching assumes {formatPercent(ASSUMPTIONS.cacheHitRate)} of the repeated prefix is
            served from cache.
          </li>
          <li>
            Routing assumes this share of requests is easy, by task: chat{" "}
            {formatPercent(ASSUMPTIONS.routingEasyShare.chat)}, classification{" "}
            {formatPercent(ASSUMPTIONS.routingEasyShare.classification)}, summarisation{" "}
            {formatPercent(ASSUMPTIONS.routingEasyShare.summarisation)}, Q&amp;A{" "}
            {formatPercent(ASSUMPTIONS.routingEasyShare.rag)}, code{" "}
            {formatPercent(ASSUMPTIONS.routingEasyShare.code)}, agentic{" "}
            {formatPercent(ASSUMPTIONS.routingEasyShare.agentic)}. These are estimates, not
            measurements.
          </li>
          <li>Models without a public benchmark score are never recommended.</li>
          <li>
            List prices checked {PRICES_CHECKED} from each provider&apos;s official pricing page.
            Real bills also depend on reasoning tokens and volume discounts.
          </li>
        </ul>
      </section>
    </div>
  );
}
