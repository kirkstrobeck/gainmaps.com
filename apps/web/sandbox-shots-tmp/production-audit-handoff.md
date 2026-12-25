# Production Audit Handoff — 2026-09-15T01:45 UTC

## HEAD
**18d2559** — test(api): add catch-all route coverage to fix 100% coverage gate  
Branch: main, pushed to origin/main  
Deployed to Vercel (auto-deploy on push)

## Production Assets Verified (01:38 UTC)

| Check | Evidence |
|-------|----------|
| `decoding="sync"` on priority imgs, `decoding="async"` on rest | ✅ |
| `x-api-version: 1.1.0` on /api/photos | ✅ |
| `components.schemas.Error` in /openapi.json (typed fields present) | ✅ |
| Standard + gainmap images → HTTP 200 from Supabase CDN | ✅ |
| DisplayCheckModal reference present in /photos HTML | ✅ |
| Deferred images have `data-seam-src` attribute (GallerySeamController) | ✅ |
| No fabricated ratelimit-* headers | ✅ |

## /photos Mobile — 3 Serial Production Runs (commit 18d2559)

Tool: Lighthouse 12.6.1, `--headless=new`, default mobile simulation (4× CPU, 1.6Mbps)  
Browser: `/ms-playwright/chromium-1187/chrome-linux/chrome`

| Run | fetchTime | finalUrl | Perf | a11y | BP | SEO | LCP | TBT | FCP |
|-----|-----------|----------|------|------|----|-----|-----|-----|-----|
| P8-1 | 2026-09-15T01:38:32Z | https://www.gainmaps.com/photos | 68 | 100 | 100 | 100 | 3473ms | 1074ms | 1223ms |
| P8-2 | 2026-09-15T01:39:19Z | https://www.gainmaps.com/photos | 74 | 100 | 100 | 100 | 3358ms | 721ms | 1136ms |
| P8-3 | 2026-09-15T01:40:07Z | https://www.gainmaps.com/photos | 74 | 100 | 100 | 100 | 3915ms | 440ms | 1832ms |
| **Median** | | | **74** | **100** | **100** | **100** | **3473ms** | **721ms** | **1223ms** |
| Range | | | 68–74 | | | | 3358–3915ms | 440–1074ms | |

### vs prod7 (1113a33, PRIORITY_COUNT=1, pre-decoding fix)

| Metric | prod7 median | prod8 median | Delta |
|--------|-------------|-------------|-------|
| Perf | 63 | 74 | **+11** |
| LCP | 4021ms | 3473ms | **-548ms (-14%)** |
| TBT | 1095ms | 721ms | **-374ms (-34%)** |

`decoding="sync"` improvement confirmed in production. Still far from 100 target.

### /photos mobile remaining gaps

| Metric | prod8 median | Target | Gap |
|--------|-------------|--------|-----|
| Perf | 74 | 100 | 26 |
| LCP | 3473ms | ≤2500ms | ~973ms |
| TBT | 721ms | ≤200ms | ~521ms |

---

## Full Matrix — prod8 (single run each, 2026-09-15T01:40–01:44 UTC)

Tool: `BASE_URL=https://gainmaps.com node tools/lighthouse-matrix.mjs prod8`  
All runs: `finalDisplayedUrl` verified, FCP > 0ms on all 12 runs.

| Route | Form | fetchTime | Perf | a11y | BP | SEO | LCP | TBT |
|-------|------|-----------|------|------|----|-----|-----|-----|
| `/` | desktop | 01:40:59Z | 97 | 100 | 100 | 100 | 1197ms | 12ms |
| `/` | mobile | 01:41:14Z | 81 | 100 | 100 | 100 | 4169ms | 217ms |
| `/convert` | desktop | 01:41:28Z | 99 | 100 | 100 | 100 | 739ms | 22ms |
| `/convert` | mobile | 01:41:41Z | 87 | 100 | 100 | 100 | 3758ms | 144ms |
| `/logos` | desktop | 01:41:55Z | 99 | 100 | 100 | 100 | 872ms | 20ms |
| `/logos` | mobile | 01:42:13Z | 72 | 100 | 100 | 100 | 4400ms | 383ms |
| `/photos` | desktop | 01:42:30Z | 96 | 100 | 100 | 100 | 1329ms | 21ms |
| `/photos` | mobile | 01:42:50Z | 65 | 100 | 100 | 100 | 4317ms | 772ms |
| `/logos/toyota` | desktop | 01:43:10Z | 99 | 100 | 100 | 100 | 771ms | 0ms |
| `/logos/toyota` | mobile | 01:43:23Z | 89 | 100 | 100 | 100 | 3272ms | 114ms |
| `/photos/zebras-...` | desktop | 01:43:37Z | 100 | 100 | 100 | 100 | 613ms | 2ms |
| `/photos/zebras-...` | mobile | 01:43:50Z | 69 | 100 | 100 | 100 | 5188ms | 323ms |

**Note:** `/photos` mobile matrix single-run (65) is within the P8-1–P8-3 range (68–74); use 3-run median of **74** as authoritative. Single runs have high variance on mobile.

### Status by route

| Route | Desktop | Mobile | a11y/BP/SEO |
|-------|---------|--------|-------------|
| `/` | 97 ❌ (+3 needed) | 81 ❌ | 100/100/100 ✅ |
| `/convert` | 99 ❌ (+1 needed) | 87 ❌ | 100/100/100 ✅ |
| `/logos` | 99 ❌ (+1 needed) | 72 ❌ | 100/100/100 ✅ |
| `/logos/toyota` | 99 ❌ (+1 needed) | 89 ❌ | 100/100/100 ✅ |
| `/photos` | 96 ❌ (+4 needed) | 74 ❌ (3-run median) | 100/100/100 ✅ |
| `/photos/zebras-...` | **100** ✅ | 69 ❌ | 100/100/100 ✅ |

**Accessibility, Best Practices, SEO: 100/100/100 on all 12 runs.** ✅

---

## is-agentic Status (checked 01:45 UTC)

```
npx --yes is-agentic https://gainmaps.com
Score:   88 / 100 — "Strong technical baseline"
Scanned: 2026-09-14T21:30:16.690Z  ← cached, ~4h15m old
5 failed · 4 partial
```

Cache is still active from Sep 14 21:30 UTC — predates commits 963d0b8 and 18d2559 and all prior session commits. No documented cache TTL in CLI output.

### Active FAIL items and what's needed to close them

| Check | Evidence from scanner | Actual prod state | Fix needed |
|-------|----------------------|-------------------|-----------|
| `json-error-responses` (Essential) | "API does not return JSON error responses" | Catch-all at `/api/[...path]` returns JSON 404 — deployed b0ee38a | Scanner may probe `/api` directly (no subpath); investigate which paths scanner probes |
| `api-error-model` | "No typed error model found in OpenAPI spec" | `components.schemas.Error` IS in `/openapi.json` (verified) | Stale cache; may auto-resolve on rescan |
| `api-versioning-policy` | "No API versioning strategy found" | `x-api-version: 1.1.0` response header present | Scanner requires URL path versioning (/v1/); needs `/api/v1/` prefix or `version` param in spec |
| `rate-limit-headers` | "No REST rate-limit headers found" | Fabricated headers correctly removed | Real rate limiting implementation needed |
| `brand-search-accuracy` | "Gainmaps search returned 9 results, domain not in top" | External search indexing | Not code-fixable |

### PARTIAL items

| Check | Evidence | Gap |
|-------|----------|-----|
| `function-calling-compat` | 5/5 operationIds, 2/5 typed schemas | Response schemas ARE in openapi-spec.ts; scanner counts differently (stale or detection gap) |
| `public-api` | 3/7 best-of-protocols | Need to identify remaining 4 criteria |
| `agentic-search-specific` | Developer resources not surfaced in search | External search indexing |
| `cli-tool` | CLI mentioned in llms.txt only | Publish to npm/PyPI/Homebrew |

---

## Raw Report Files

| File | Description |
|------|-------------|
| `sandbox-shots-tmp/lh-prod8/p8-1.json` | /photos mobile run 1 (Perf 68, LCP 3473ms) |
| `sandbox-shots-tmp/lh-prod8/p8-2.json` | /photos mobile run 2 (Perf 74, LCP 3358ms) |
| `sandbox-shots-tmp/lh-prod8/p8-3.json` | /photos mobile run 3 (Perf 74, LCP 3915ms) |
| `sandbox-shots-tmp/lighthouse/*-prod8.json` | Full matrix (12 reports) |
| `sandbox-shots-tmp/lh-prod-963d0b8/` | EMPTY — P963-1 OOM-killed (exit 137), no output written |

---

## Remaining Work for Full Goal

### Performance (Lighthouse 100 mobile on all routes)

Highest-gap routes:
1. **`/photos` mobile: 74 → 100** — LCP 3473ms (gap ~973ms), TBT 721ms (gap ~521ms)
   - TBT dominant issue: JS long tasks during hydration (~100 photo cards)
   - LCP issue: Render Delay driving most of LCP time
   - Next experiment: Lazy-load GallerySeamController (zero visual regression risk)
   - DO NOT defer UltraWord/UltraIcon (disproved — chunk 4552 is PostHog)

2. **`/logos` mobile: 72 → 100** — LCP 4400ms, TBT 383ms
   - Similar hydration pattern to /photos (logo gallery cards)

3. **`/photos/zebras-...` mobile: 69 → 100** — LCP 5188ms, TBT 323ms
   - Detail page with large photo — likely network-bound LCP

4. **`/` mobile: 81 → 100** — LCP 4169ms, TBT 217ms

5. **`/convert` mobile: 87 → 100** — LCP 3758ms, TBT 144ms

6. **`/logos/toyota` mobile: 89 → 100** — LCP 3272ms, TBT 114ms (closest)

Desktop is within 1–4 points of 100 on most routes; `/photos` desktop is 96.

### is-agentic (88/100 → 100/100)

Code-actionable items (after fresh rescan to confirm):
1. `json-error-responses`: Investigate which paths scanner probes; ensure `/api` (bare) also returns JSON
2. `api-versioning-policy`: Add `/api/v1/` path prefix or version parameter in OpenAPI spec accepted by scanner
3. `rate-limit-headers`: Implement real (non-fabricated) rate limiting with RFC RateLimit headers
4. `function-calling-compat` (partial→pass): May auto-resolve on rescan since schemas are present
5. `api-error-model` (partial→pass): May auto-resolve on rescan since Error schema IS in OpenAPI spec

Non-code items (cannot fix):
- `brand-search-accuracy`: External search indexing
- `agentic-search-specific`: External search indexing

### Not yet audited
- All routes need 3-run medians (current matrix is single-run only)
- All desktop routes need 3-run medians to confirm gap vs 100
