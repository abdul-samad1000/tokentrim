"use client";

import Link from "next/link";
import { useMemo, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { analyseWorkload, type Report } from "@/lib/engine";
import { DEFAULT_LINES, MAX_LINES, loadLines, newLine, parseForm, type FormLine } from "@/lib/form";
import { readStored, subscribe, writeStored } from "@/lib/persist";
import { LineEditor } from "./line-editor";
import { Results } from "./results";

const STORAGE_KEY = "tokentrim:form:v1";

export function AnalyzeClient() {
  // The form lives in localStorage so it survives a reload. During server render and
  // hydration the snapshot is null, so the page starts from the example line.
  const raw = useSyncExternalStore(
    subscribe,
    () => readStored(STORAGE_KEY),
    () => null,
  );
  const lines = useMemo(() => loadLines(raw), [raw]);
  const [report, setReport] = useState<Report | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const resultsRef = useRef<HTMLDivElement>(null);

  const save = (next: FormLine[]) => writeStored(STORAGE_KEY, JSON.stringify(next));
  const update = (id: string, patch: Partial<FormLine>) =>
    save(lines.map((l) => (l.id === id ? { ...l, ...patch } : l)));

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseForm(lines);
    setErrors(parsed.errors);
    if (parsed.errors.length > 0) {
      setReport(null);
      return;
    }
    setReport(analyseWorkload(parsed.lines));
    window.setTimeout(
      () => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
      50,
    );
  }

  return (
    <>
      <form onSubmit={calculate} noValidate>
        <div className="space-y-6">
          {lines.map((line, index) => (
            <LineEditor
              key={line.id}
              line={line}
              index={index}
              canRemove={lines.length > 1}
              onChange={(patch) => update(line.id, patch)}
              onRemove={() => save(lines.filter((l) => l.id !== line.id))}
            />
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          {lines.length < MAX_LINES && (
            <button
              type="button"
              onClick={() => save([...lines, newLine()])}
              className="rounded-full border border-ink px-5 py-2.5 text-sm font-medium hover:bg-ink hover:text-canvas"
            >
              Add another line
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              save(DEFAULT_LINES);
              setReport(null);
              setErrors([]);
            }}
            className="text-sm text-muted underline underline-offset-4 hover:text-accent"
          >
            Reset to the example
          </button>
        </div>

        {errors.length > 0 && (
          <div role="alert" className="mt-6 rounded-sm border border-accent bg-surface p-5">
            <p className="font-medium text-accent">Please fix these first:</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {errors.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          </div>
        )}

        <button
          type="submit"
          className="mt-8 rounded-full bg-ink px-8 py-3.5 text-base font-medium text-canvas transition-colors hover:bg-accent"
        >
          Calculate my savings
        </button>
        <p className="mt-3 text-sm text-muted">
          Your numbers stay in this browser until you choose to save a report.{" "}
          <Link href="/" className="underline underline-offset-4">
            Back to the start
          </Link>
        </p>
      </form>

      <div ref={resultsRef} aria-live="polite" className="mt-16 scroll-mt-6">
        {report && <Results report={report} />}
      </div>
    </>
  );
}
