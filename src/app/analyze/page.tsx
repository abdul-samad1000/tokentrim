import type { Metadata } from "next";
import Link from "next/link";
import { AnalyzeClient } from "@/components/analyze-client";

export const metadata: Metadata = {
  title: "Analyse your LLM costs | TokenTrim",
  description:
    "Enter your models, volumes and token counts to see what you spend today and how much you could save.",
};

export default function AnalyzePage() {
  return (
    <>
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between px-6 py-6">
        <Link href="/" className="font-display text-2xl font-medium tracking-tight">
          TokenTrim<span className="text-accent">.</span>
        </Link>
        <span className="font-mono text-xs uppercase tracking-widest text-muted">
          Free &middot; No login
        </span>
      </header>
      <main id="main" className="mx-auto w-full max-w-4xl flex-1 px-6 pb-24 pt-6">
        <h1 className="font-display text-4xl font-medium leading-tight tracking-tight sm:text-5xl">
          Describe your workload
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          One line per job. Start with the example, change the numbers to match your usage, and
          add more lines for other jobs.
        </p>
        <div className="mt-10">
          <AnalyzeClient />
        </div>
      </main>
    </>
  );
}
