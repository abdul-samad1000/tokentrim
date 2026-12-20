# Build log

Assumption: the 6-day window runs from 2026-12-19 to the deadline on 2026-12-24. Day 1 is 2026-12-19, when I did not work. I started the assignment on 2026-12-20.

## Day 1 — 2026-12-19
**Hours worked:** 0
**Shipped today:** Nothing. I had not started the assignment yet.
**Learned:** Nothing.
**Stuck on:** Nothing.
**Tomorrow:** Start the build on 2026-12-20.

## Day 2 — 2026-12-20
**Hours worked:** 2 (an estimate from commit timestamps, 03:01 to 04:12, plus setup before the first commit. I did not time myself.)
**Shipped today:** A Next.js, TypeScript and Tailwind project with a public GitHub repo, placeholder files for all 13 required Markdown documents, Vitest with lint, type-check and test scripts, a GitHub Actions CI workflow, and a ledger-style landing page. I worked step by step with Claude as an AI pair programmer, ran every command myself, and will describe the details in RETRO.md.
**Learned:** My first CI run failed because Next.js generates route types locally that do not exist on a clean checkout, so type-checking needs "next typegen" first. Installing Vitest also hit a peer dependency conflict with @types/node 20, and I upgraded to @types/node 24 instead of forcing the install. My first landing page looked like a generic template, so I redesigned it with its own typeface and palette.
**Stuck on:** The failed CI run (fixed in commit 8a5f266 the same day).
**Tomorrow:** Research official model prices and public benchmarks, build the pricing data and quality tiers, then start the cost engine.
