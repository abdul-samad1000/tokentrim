import { MODELS, type Provider } from "@/lib/pricing";
import {
  PROVIDER_LABEL,
  QUALITY_OPTIONS,
  TASK_OPTIONS,
  type FormLine,
} from "@/lib/form";

const control =
  "w-full rounded-md border border-line bg-surface px-3 py-2 text-base text-ink";
const labelClass = "block text-sm font-medium";
const hintClass = "mt-1 text-xs text-muted";

const PROVIDERS = Array.from(new Set(MODELS.map((m) => m.provider))) as Provider[];

interface Props {
  line: FormLine;
  index: number;
  canRemove: boolean;
  onChange: (patch: Partial<FormLine>) => void;
  onRemove: () => void;
}

export function LineEditor({ line, index, canRemove, onChange, onRemove }: Props) {
  const id = (field: string) => `${line.id}-${field}`;

  return (
    <fieldset className="rounded-sm border border-line bg-surface p-5 sm:p-6">
      <legend className="px-2 font-mono text-xs uppercase tracking-widest text-muted">
        Workload line {index + 1}
      </legend>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={id("label")} className={labelClass}>
            What is it?
          </label>
          <input
            id={id("label")}
            className={control}
            value={line.label}
            maxLength={60}
            placeholder="e.g. Support chatbot"
            onChange={(e) => onChange({ label: e.target.value })}
          />
        </div>

        <div>
          <label htmlFor={id("model")} className={labelClass}>
            Model you use today
          </label>
          <select
            id={id("model")}
            className={control}
            value={line.modelId}
            onChange={(e) => onChange({ modelId: e.target.value })}
          >
            {PROVIDERS.map((provider) => (
              <optgroup key={provider} label={PROVIDER_LABEL[provider]}>
                {MODELS.filter((m) => m.provider === provider).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={id("requests")} className={labelClass}>
            Requests per month
          </label>
          <input
            id={id("requests")}
            className={control}
            inputMode="numeric"
            value={line.requests}
            placeholder="40000"
            onChange={(e) => onChange({ requests: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor={id("input")} className={labelClass}>
              Input tokens
            </label>
            <input
              id={id("input")}
              className={control}
              inputMode="numeric"
              value={line.inputTokens}
              placeholder="3000"
              onChange={(e) => onChange({ inputTokens: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor={id("output")} className={labelClass}>
              Output tokens
            </label>
            <input
              id={id("output")}
              className={control}
              inputMode="numeric"
              value={line.outputTokens}
              placeholder="400"
              onChange={(e) => onChange({ outputTokens: e.target.value })}
            />
          </div>
          <p className={`${hintClass} col-span-2 -mt-2`}>
            Average per request. Roughly 4 characters is 1 token.
          </p>
        </div>

        <div>
          <label htmlFor={id("task")} className={labelClass}>
            Task type
          </label>
          <select
            id={id("task")}
            className={control}
            value={line.task}
            onChange={(e) => {
              const option = TASK_OPTIONS.find((o) => o.value === e.target.value);
              if (option) onChange({ task: option.value });
            }}
          >
            {TASK_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={id("quality")} className={labelClass}>
            Quality you need
          </label>
          <select
            id={id("quality")}
            className={control}
            value={line.quality}
            onChange={(e) => {
              const option = QUALITY_OPTIONS.find((o) => o.value === e.target.value);
              if (option) onChange({ quality: option.value });
            }}
          >
            {QUALITY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={id("prefix")} className={labelClass}>
            Repeated prefix (% of input)
          </label>
          <input
            id={id("prefix")}
            className={control}
            inputMode="numeric"
            value={line.prefixPercent}
            onChange={(e) => onChange({ prefixPercent: e.target.value })}
          />
          <p className={hintClass}>
            The part of every prompt that never changes, such as a system prompt.
            This is what caching saves on.
          </p>
        </div>

        <div>
          <label htmlFor={id("batch")} className={labelClass}>
            Requests that can wait 24h (%)
          </label>
          <input
            id={id("batch")}
            className={control}
            inputMode="numeric"
            value={line.batchPercent}
            onChange={(e) => onChange({ batchPercent: e.target.value })}
          />
          <p className={hintClass}>
            Nightly jobs and backfills can use cheaper batch pricing.
          </p>
        </div>
      </div>

      {canRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="mt-5 text-sm text-muted underline underline-offset-4 hover:text-accent"
        >
          Remove this line
        </button>
      )}
    </fieldset>
  );
}
