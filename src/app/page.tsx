import Link from "next/link";

const receiptLines = [
  "Model downgrade",
  "Prompt caching",
  "Batch pricing",
  "Smart routing",
  "Committed capacity",
];

const steps = [
  {
    title: "Tell us what you run",
    body: "Type it the way you would tell a colleague, or fill in the form. Models, volumes, token counts, task types.",
  },
  {
    title: "Read the itemised bill",
    body: "Every line shows what you pay now, what to change, and why that change is safe for your quality bar.",
  },
  {
    title: "Send it to whoever signs off",
    body: "Each report has its own link, with no email or company name on the public page.",
  },
];

export default function Home() {
  return (
    <>
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <span className="font-display text-2xl font-medium tracking-tight">
          TokenTrim<span className="text-accent">.</span>
        </span>
        <span className="font-mono text-xs uppercase tracking-widest text-muted">
          Free &middot; No login
        </span>
      </header>

      <main id="main" className="flex-1">
        <section className="mx-auto grid max-w-6xl items-center gap-14 px-6 pb-20 pt-10 lg:grid-cols-[1.1fr_0.9fr] lg:pb-28 lg:pt-16">
          <div>
            <h1 className="font-display text-5xl font-medium leading-[1.05] tracking-tight sm:text-6xl">
              Your LLM bill is{" "}
              <span className="underline decoration-accent decoration-4 underline-offset-8 [text-decoration-skip-ink:none]">
                higher
              </span>{" "}
              than it needs to be.
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-muted">
              Describe your workload in plain English. Get a line-by-line
              breakdown of what to switch, cache, batch and route, in seconds.
              Free, no login.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-5">
              <Link
                href="/analyze"
                className="rounded-full bg-ink px-7 py-3.5 text-base font-medium text-canvas transition-colors hover:bg-accent"
              >
                Itemise my LLM bill
              </Link>
              <span className="text-sm text-muted">
                We only ask for your email after you have seen the results.
              </span>
            </div>
          </div>

          <aside
            aria-label="Preview of what a TokenTrim report covers"
            className="rounded-sm border border-line bg-surface p-7 shadow-[0_1px_0_rgba(28,25,23,0.04),0_18px_40px_-18px_rgba(28,25,23,0.25)] lg:rotate-1"
          >
            <p className="font-mono text-xs uppercase tracking-widest text-muted">
              Your report, itemised
            </p>
            <ul className="mt-6 space-y-4 font-mono text-sm">
              {receiptLines.map((line) => (
                <li key={line} className="flex items-baseline gap-2">
                  <span>{line}</span>
                  <span
                    aria-hidden
                    className="flex-1 border-b border-dotted border-muted/50"
                  />
                  <span aria-hidden className="text-muted">
                    $ ——
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex items-baseline justify-between border-t-2 border-ink pt-4 font-mono">
              <span className="font-semibold">Potential savings / mo</span>
              <span aria-hidden className="font-semibold text-save">
                $ ——
              </span>
            </div>
            <p className="mt-5 text-xs text-muted">
              The blanks fill in once you describe your workload.
            </p>
          </aside>
        </section>

        <section className="border-t border-line">
          <div className="mx-auto max-w-6xl px-6 py-16">
            <h2 className="font-display text-3xl font-medium tracking-tight">
              How it works
            </h2>
            <ol className="mt-10 divide-y divide-line border-y border-line">
              {steps.map((step, i) => (
                <li
                  key={step.title}
                  className="grid gap-2 py-8 sm:grid-cols-[5rem_1fr_1.4fr] sm:gap-8"
                >
                  <span className="font-display text-4xl text-accent">
                    {i + 1}
                  </span>
                  <h3 className="text-lg font-semibold">{step.title}</h3>
                  <p className="text-muted">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-20">
          <div className="rounded-sm bg-save-soft p-8 sm:p-12">
            <h2 className="font-display text-3xl font-medium tracking-tight text-save">
              If there is nothing to save, we will say so.
            </h2>
            <p className="mt-4 max-w-2xl text-muted">
              Plenty of setups are already efficient. TokenTrim shows the honest
              number, and when it is small, it offers a price-drop alert
              instead of a sales pitch.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto max-w-6xl px-6 py-6 text-sm text-muted">
          Built for Meterline, a fictional company created for a take-home
          assignment.
        </div>
      </footer>
    </>
  );
}
