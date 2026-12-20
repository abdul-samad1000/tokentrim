# Pricing sources

All prices are USD per 1M tokens. Every figure in `src/lib/pricing.ts` traces to an official page below, checked on 2026-12-20. Where a lever (caching or batch) has no official source for a model, the engine claims no savings from it ("no source, no savings").

## Anthropic
Official page: https://platform.claude.com/docs/en/about-claude/pricing
- Claude Fable 5.2: input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
- Claude Sonnet 5.5: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
- Claude Haiku 5.5: input $0.10 / output $0.50 per 1M tokens (prompts up to 100K tokens; $0.50 / $2.50 above) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
- Prompt caching (5-minute): Fable 5.2 write $10 / read $0.20; Sonnet 5.5 write $2.50 / read $0.10; Haiku 5.5 write $0.125 / read $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
- Batch API (50% off): Fable 5.2 $4 / $20; Sonnet 5.5 $1 / $5; Haiku 5.5 $0.05 / $0.25 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20

## OpenAI
Official page: https://developers.openai.com/api/docs/pricing (short-context rates, up to 272K input tokens)
- GPT-6.3 Astra: input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- GPT-6.2 Sol: input $2 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- GPT-6 Luna: input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- Prompt caching (30-minute write): Astra write $10 / read $0.40; Sol write $2.50 / read $0.10; Luna write $0.125 / read $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- Batch API: Astra $4 / $20; Sol $1 / $5; Luna $0.05 / $0.25 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20

## Google (Gemini API)
Official page: https://ai.google.dev/gemini-api/docs/pricing (Paid tier, Standard)
- Gemini Carbon: input $4 / output $20 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-20
- Gemini Helium: input $1.50 / output $7.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-20
- Gemini 3.5 Flash-Lite: input $0.30 / output $2.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-20
- Prompt caching: Carbon read $0.20; Helium read $0.075; 3.5 Flash-Lite read $0.03 per 1M tokens. Carbon and Helium support implicit caching only, with no write fee — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-20
- Batch API: Google's Paid tier summary states a 50% cost reduction, so the engine uses half the Standard price (Flash-Lite batch $0.15 / $1.25 was listed explicitly) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-20

## Mistral
Official page: https://docs.mistral.ai/inference/pricing (Standard)
- Mistral Large 4: input $0.70 / output $2.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-20
- Mistral Small 4: input $0.15 / output $0.60 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-20
- Ministral 3 (3B): input $0.10 / output $0.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-20
- Prompt caching: Large 4 read $0.07 per 1M tokens. Small 4 and Ministral 3 list no cached-input price, so no caching savings are claimed — https://docs.mistral.ai/inference/pricing — checked 2026-12-20
- Batch API: Mistral advertises 50% off batch requests (https://mistral.ai/pricing), so the engine uses half the Standard price.

## DeepSeek
Official page: https://api-docs.deepseek.com/quick_start/pricing/ (peak-hour rates; off-peak is half)
- DeepSeek V4 Pro (deepseek-v4-pro): input (cache miss) $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-20
- DeepSeek V4.1 Flash (deepseek-flash): input (cache miss) $0.30 / output $1.20 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-20
- Prompt caching (automatic, no write fee): V4 Pro hit $0.044; Flash hit $0.006 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-20
- Batch: none listed, so no batch savings are claimed.

## Groq (hosted open-weight models)
Official page: https://console.groq.com/docs/models
- GPT-OSS 120B: input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-20
- GPT-OSS 20B: input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-20
- Caching and batch: no official figure was captured, so none are claimed.

## Judgment calls and known gaps
- DeepSeek and Groq offer only two models each, so they have no mid-tier entry.
- The Gemini Carbon heading was cut off in the copy I read, so the model name comes from the page order. I will re-check the exact model name on the live page.
- Google and Mistral batch prices are 50% of Standard based on each provider's stated discount, not a per-model figure. Both are flagged in code comments.
- Groq's Llama models show "Contact Sales" with no public price, so they are excluded. Preview models (Mistral 5, Qwen3.8-27B) are excluded.
- Third-party price trackers disagreed with official pages in several places (Mistral Large 4 listed at $1.36 / $4.18 against $0.70 / $2.10 officially; Groq GPT-OSS rates off by up to 2x). Only official pages are used here.
- Some Gemini 3.8 Flash prices double on 2027-01-01. That model is not in the engine, and every price carries a checked date so stale prices can be spotted.
