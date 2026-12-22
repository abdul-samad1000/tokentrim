# Model quality tiers

## Source and method
Every tier placement comes from one public benchmark: the Artificial Analysis Intelligence Index, a composite of independent evaluations covering knowledge work, coding and agentic tasks. Leaderboard: https://artificialanalysis.ai/ (Models leaderboard, Intelligence tab), read on 2026-12-20. Scores below are at each model's maximum listed reasoning effort.

## Tier bands (judgment call)
| Tier | Name | Index score | Meaning |
|---|---|---|---|
| T1 | Frontier | 58 and above | Best available; used when the user insists on frontier quality |
| T2 | Strong | 45 to 57 | Handles hard coding, agentic and retrieval work |
| T3 | Capable | 30 to 44 | Reliable on routine work |
| T4 | Basic | 15 to 29 | Fine for simple, high-volume tasks |
| Unrated | n/a | no score on the leaderboard | Never recommended (see below) |

The band edges are my own choice. They sit in the gaps between clusters of scores on the leaderboard, so no model is placed by a one-point difference.

## Placements
| Model | Index score | Tier |
|---|---|---|
| Claude Fable 5.2 | 62 | T1 |
| GPT-6.3 Astra | 61 | T1 |
| Gemini Carbon | 55 | T2 |
| Gemini Helium | 55 | T2 |
| GPT-6.2 Sol | 54 | T2 |
| Claude Sonnet 5.5 | 52 | T2 |
| DeepSeek V4.1 Flash | 38 | T3 |
| Claude Haiku 5.5 | 34 | T3 |
| GPT-6 Luna | 24 | T4 |
| Mistral Large 4 | 24 | T4 |
| Gemini 3.5 Flash-Lite | no score | Unrated |
| DeepSeek V4 Pro | no score | Unrated |
| Mistral Small 4 | no score | Unrated |
| Ministral 3 (3B) | no score | Unrated |
| GPT-OSS 120B (Groq) | no score | Unrated |
| GPT-OSS 20B (Groq) | no score | Unrated |

## Minimum tier by task type (judgment call)
| Task type | "Good enough is fine" | "Cheapest that works" |
|---|---|---|
| Classification / extraction | T3 | T4 |
| Summarisation | T3 | T4 |
| Chat | T2 | T3 |
| RAG / Q&A | T2 | T3 |
| Code generation | T2 | T3 |
| Agentic / multi-step | T2 | T2 |

"Must stay frontier" means T1 only, for every task type. The engine never recommends a downgrade there.

Why these minimums: the index weights coding and agentic evaluations heavily, so a model must score well on it before we trust it with code or multi-step agents. Simple classification, summarisation and chat are far easier than the index's tests, so lower tiers are enough.

## Rules the engine follows
1. A model is recommended only if its tier is at or above the minimum for the line's task type and quality requirement.
2. Unrated models are never recommended. They still work as a user's current model, because pricing needs no benchmark.
3. Price class in `src/lib/pricing.ts` (flagship, mid, small) is not quality. For example, DeepSeek V4.1 Flash scores higher than DeepSeek V4 Pro on this leaderboard, so quality always comes from the tier above.

## Known limitations
- The index is a general composite, not a per-task benchmark. The task minimums above are my judgment on top of it.
- Scores are at maximum reasoning effort, which can use many more tokens than the list price implies. The tool estimates cost from the token counts users enter, so heavy reasoning use may cost more than the report shows.
- Scores change as Artificial Analysis re-bases the index. Placements are dated 2026-12-20 and should be re-checked before relying on them.

## Revision log
- 2026-12-22: Raised the chat minimum from T3 to T2 for "good enough" (and T4 to T3 for "cheapest"). A first run of the cost engine moved a customer-facing support bot to a Capable-tier model for a 99% saving, which an engineer managing an LLM budget would not believe. Customer-facing conversation needs the Strong tier.
