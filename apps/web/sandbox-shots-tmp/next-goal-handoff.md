# Performance + is-agentic Handoff — 2026-09-15

## Commits this session

| Commit | Change |
|---|---|
| `13fde5d` | API: JSON error responses, v1 aliases, OPTIONS handlers, full OpenAPI coverage |
| `272d11a` | perf(logos): make logos/[slug] static SSG (remove force-dynamic) |

---

## is-agentic score

**Score: 88/100** — cached 2026-09-14T21:30:16Z (pre-commit `13fde5d`)

The scan cache is stale. Our API fixes (json-error-responses, api-error-model, api-versioning-policy, function-calling-compat) are not yet reflected. Score will change on next rescan.

**Checks that should now pass (pending rescan):**
- `json-error-responses` — all routes return 405 JSON, /api returns JSON index
- `api-error-model` — Error schema uses $ref in all 4xx responses
- `api-versioning-policy` — /api/v1/* routes exist; v1 paths in OpenAPI
- `function-calling-compat` — PhotoList/LogoList/VersionInfo named schemas with $ref

**Checks still failing (not fixable without infrastructure or external action):**
- `rate-limit-headers` — no real shared state, cannot fake static headers
- `brand-search-accuracy` — SEO/search indexing issue ("Gainmaps" search doesn't surface domain)
- `agentic-search-specific` — developer resources not surfaced in search
- `public-api` partial — "best-of-protocols score 3/7" (API detection heuristic may improve post-rescan)
- `cli-tool` partial — CLI mentioned in llms.txt but not top-indexed

---

## Validation: logos/[slug] static change

- **Before:** `ƒ (Dynamic)` — force-dynamic due to container SSG issue in dev mode
- **After:** `● (SSG)` — prerendered as static HTML with generateStaticParams
- **Prod verification:** `x-vercel-cache: PRERENDER` confirmed on https://gainmaps.com/logos/toyota
- **Tests:** 864 pass, 100% statements/branches/functions/lines
- **Lint:** clean (ESLint exit 0)
- **Typecheck:** clean (tsc exit 0)
- **Build:** clean; tsconfig.json restored to committed HEAD

---

## Lighthouse matrix — single-run (2026-09-15, commit 272d11a)

| Route | Desktop perf | Desktop LCP | Desktop TBT | Mobile perf | Mobile LCP | Mobile TBT |
|---|---|---|---|---|---|---|
| `/` | 84 | 1109ms | 299ms | 53 | 4311ms | 2985ms |
| `/photos` | 76 | 1205ms | 439ms | 55 | 4032ms | 2881ms |
| `/logos` | 87 | 666ms | 297ms | 55 | 3643ms | 4507ms |
| `/logos/toyota` | **99** | 579ms | 91ms | 69 | 2955ms | 1255ms |
| `/developers` | 93 | 662ms | 214ms | 69 | 1524ms | 3276ms |
| `/text` | **99** | 594ms | 67ms | 73 | 2284ms | 1451ms |

All routes: a11y 100, best-practices 100, seo 100 on both form factors.

**Note:** Single-run mobile scores are high-variance (see Toyota 3-run below).

---

## Toyota mobile — 3 serial runs (more reliable)

| Run | Perf | LCP | TBT | FCP |
|---|---|---|---|---|
| 1 | 96 | 1790ms | 211ms | 1057ms |
| 2 | 89 | 2600ms | 317ms | 1667ms |
| 3 | 95 | 2430ms | 173ms | 1064ms |
| **Median** | **95** | **2430ms** | **211ms** | **1064ms** |

Toyota logo page (/logos/toyota) median mobile perf: **95**. Not 100 yet.

---

## Trace-backed bottleneck: PostHog idle callback fires in TBT window

**Chunk 4552** = PostHog module (45KB transfer / 127KB uncompressed).

**Source:** `apps/web/instrumentation-client.ts` — PostHog is correctly deferred:
- Only loads on user interaction (pointerdown/keydown), OR
- Loads via `requestIdleCallback(start, { timeout: 5000 })` after window load

**Problem:** With 4x CPU throttle, `requestIdleCallback` fires during the LCP→TTI measurement window and loads/evaluates the 45KB PostHog bundle. This contributes 586ms (matrix run) to TBT.

**Variance explanation:** Run 1 of the Toyota 3-run (TBT 211ms, perf 96) shows what happens when the rIC fires just after TTI; run 2 (TBT 317ms) and the matrix run (TBT 1255ms) show it firing inside the TBT window.

**Evidence:**
```
Long tasks (matrix run):
  586ms  chunks/4552.fd706693034744f4.js   ← PostHog evaluation
  336ms  chunks/2009-c20ed7850c306914.js   ← shared chunk
  333ms  chunks/main-app-63b5e5c8621969f8.js
Main thread: 1846ms script eval + 1481ms style/layout
```

**Candidate fix (trace-backed, needs A/B to verify):**
Remove the `requestIdleCallback` path from `instrumentation-client.ts`. Load PostHog only on explicit user interaction (pointerdown/keydown). Analytics impact: `capture_pageview: "history_change"` means initial page views are not captured via PostHog anyway — only route transitions are. Removing rIC would not lose meaningful analytics for users who navigate away without interacting.

This is the single highest-leverage intervention available in source code. Needs isolated A/B with ≥6 Toyota mobile runs per arm before deploy.

---

## Other TBT/LCP drivers (desktop and mobile)

**Render-blocking CSS** — `_next/static/css/2a96b95d724a1815.css` blocks 150ms every page.
- Candidate: split critical/non-critical CSS or inline critical styles.
- Risk: complex, requires measuring impact on each route. Defer until PostHog fix quantified.

**Shared chunk 2009** (45.6KB, `chunks/2009-c20ed7850c306914.js`) and `main-app` — both are app-router framework chunks; hard to split without Next.js changes.

---

## Goals not yet complete

- **is-agentic 100/100:** Score 88 (cached pre-API-fix). Needs rescan. Even after rescan, `rate-limit-headers` requires real infrastructure; `brand-search-accuracy` requires SEO/press work.
- **Lighthouse perf 100 desktop:** Home 84, Photos 76, Logos 87 — TBT is primary gap
- **Lighthouse perf 100 mobile:** All routes 53–73 — TBT gap is large; PostHog rIC is primary candidate
- **logos/[slug] is now 99 desktop / median 95 mobile** — static change helped, not at 100

**Next step:** A/B test PostHog interaction-only load (remove rIC path). 6-run mobile Toyota median per arm. Do not deploy without proof of genuine improvement.
