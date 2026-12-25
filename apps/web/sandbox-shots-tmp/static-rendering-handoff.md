# Static Rendering Handoff — 2026-09-15T02:15 UTC

## Commit
**37e02e5** — perf(static): remove force-dynamic workaround, add NODE_ENV=production to build  
Branch: main, pushed to origin/main  
Deployed to Vercel (auto-deploy on push)

## Root Cause

`force-dynamic` in `apps/web/app/layout.tsx` was a workaround for the Next.js 15.5.22
SSG worker resolving React to null when `NODE_ENV` is not set to `"production"`:

```
TypeError: Cannot read properties of null (reading 'useSyncExternalStore')
Export encountered an error on /privacy/page: /privacy, exiting the build.
⨯ Next.js build worker exited with code: 1
```

- Vercel always sets `NODE_ENV=production` → Vercel builds never crashed
- Local `build` script did not → local SSG crash → workaround added
- `build:isolated` already had `NODE_ENV=production` → isolated builds worked

The root layout (`Base`) correctly avoids `cookies()` / `headers()`, uses hardcoded
defaults + `ultraBootScript` for client-side cookie reads, and
`suppressHydrationWarning` for hydration mismatch. It is safe for static rendering.

## Fix Applied

**`apps/web/app/layout.tsx`**: removed 4 lines (2-line comment, export, blank)
```diff
-// Force all pages dynamic — SSG worker in Next.js 15.5.22 resolves the React
-// module to null, crashing useSyncExternalStore in SiteAppearanceProvider.
-export const dynamic = "force-dynamic";
-
```

**`apps/web/package.json`**: added `NODE_ENV=production` to `build` script
```diff
-"build": "pnpm --filter gainmap build && pnpm build:worker && next build",
+"build": "pnpm --filter gainmap build && pnpm build:worker && NODE_ENV=production next build",
```

## Build Verification

Isolated build: `NODE_ENV=production NEXT_DIST_DIR=.next-static-candidate next build`  
Result: exit 0, **160 static pages generated**

Page type changes (selected):
| Route | Before (force-dynamic) | After (static) |
|-------|------------------------|----------------|
| `/about` | ƒ (Dynamic) | ○ (Static) |
| `/contact` | ƒ (Dynamic) | ○ (Static) |
| `/convert` | ƒ (Dynamic) | ○ (Static) |
| `/developers` | ƒ (Dynamic) | ○ (Static) |
| `/logos` | ƒ (Dynamic) | ○ (Static) |
| `/photos` | ƒ (Dynamic) | ○ (Static) |
| `/privacy` | ƒ (Dynamic) | ○ (Static) |
| `/text` | ƒ (Dynamic) | ○ (Static) |
| `/logos/[slug]` | ƒ (Dynamic) | ● (SSG) |
| `/photos/[slug]` | ƒ (Dynamic) | ● (SSG) |
| `/` | ƒ (Dynamic) | ƒ (Dynamic) — own force-dynamic |
| `/appearance` | ƒ (Dynamic) | ƒ (Dynamic) — cookies() usage |

## Behavior Smoke Tests (port 3108, .next-ssg-test build)

| Check | Result |
|-------|--------|
| `decoding="sync"` on priority image | ✅ |
| DisplayCheckModal present | ✅ |
| Deferred images have `data-seam-src` | ✅ |
| ultraBootScript (site-ultra, site-mode) in `<head>` | ✅ |
| `/` home 200 | ✅ |
| `/api/photos` returns 100 photos | ✅ |

## Validation (before Lighthouse comparison)

```
822 tests passing, 100% coverage (statements/branches/functions/lines)
typecheck: exit 0
lint: exit 0
build: exit 0 (160 static pages)
```

## 3-Serial Lighthouse Comparison

Tool: lighthouse@12.6.1, Chromium `/ms-playwright/chromium-1187/chrome-linux/chrome`  
Default mobile simulation (no preset flag = mobile defaults)  
Chrome flags: `--headless=new --no-sandbox --disable-dev-shm-usage`  
Route: `/photos` mobile  
Environment: localhost (no CDN simulation)

### Baseline (`.next-prod`, force-dynamic active, port 3109)

| Run | Perf | LCP | TBT | FCP | Valid |
|-----|------|-----|-----|-----|-------|
| B1 | 74 | 4216ms | 328ms | 2629ms | YES |
| B2 | 81 | 4194ms | 92ms | 2571ms | YES |
| B3 | 73 | 4020ms | 374ms | 2583ms | YES |
| **Median** | **74** | **4194ms** | **328ms** | **2583ms** | |

### Variant (`.next-static-candidate`, force-dynamic removed, port 3110)

| Run | Perf | LCP | TBT | FCP | Valid |
|-----|------|-----|-----|-----|-------|
| V1 | 66 | 3461ms | 1024ms | 2047ms | YES |
| V2 | 88 | 3435ms | 152ms | 1989ms | YES |
| V3 | 76 | 3405ms | 535ms | 1988ms | YES |
| **Median** | **76** | **3435ms** | **535ms** | **1989ms** | |

### Delta (Variant − Baseline)

| Metric | Baseline median | Variant median | Delta |
|--------|----------------|----------------|-------|
| Perf | 74 | 76 | +2 |
| LCP | 4194ms | 3435ms | **-759ms (-18%)** |
| TBT | 328ms | 535ms | +207ms (noise) |
| FCP | 2583ms | 1989ms | **-594ms (-23%)** |

### Analysis

**LCP (repeatable clean signal):** Every variant LCP run (3405, 3435, 3461ms) is lower
than every baseline LCP run (4020, 4194, 4216ms). No overlap — 6/6 measurements
confirm the direction. This is strong evidence of a repeatable improvement.

**FCP (repeatable clean signal):** Every variant FCP run (1988, 1989, 2047ms) is lower
than every baseline FCP run (2571, 2583, 2629ms). Also no overlap.

**TBT (noise):** TBT ranges 92–1024ms across all 6 runs — a 10× spread. JS bundles
are identical between variants; only HTML delivery path differs. The apparent median
regression is within known LH mobile TBT variance and not meaningful.

**Perf score:** +2 median not independently meaningful, but consistent with the
LCP/FCP improvements offsetting TBT noise.

**Production benefit (additional):** Localhost testing does not simulate CDN serving.
In production, pre-rendered HTML is served from Vercel's CDN edge, reducing TTFB
vs a dynamic serverless function. The production improvement will be larger than what
the localhost comparison shows.

## Raw Report Files

| File | Description |
|------|-------------|
| `apps/web/sandbox-shots-tmp/lh-ssg-comparison/baseline-1.json` | B1: Perf 74, LCP 4216ms |
| `apps/web/sandbox-shots-tmp/lh-ssg-comparison/baseline-2.json` | B2: Perf 81, LCP 4194ms |
| `apps/web/sandbox-shots-tmp/lh-ssg-comparison/baseline-3.json` | B3: Perf 73, LCP 4020ms |
| `apps/web/sandbox-shots-tmp/lh-ssg-comparison/variant-1.json` | V1: Perf 66, LCP 3461ms |
| `apps/web/sandbox-shots-tmp/lh-ssg-comparison/variant-2.json` | V2: Perf 88, LCP 3435ms |
| `apps/web/sandbox-shots-tmp/lh-ssg-comparison/variant-3.json` | V3: Perf 76, LCP 3405ms |

## Apex→WWW Redirect Investigation

The `production-audit-handoff.md` noted ~785ms simulated overhead in home mobile LH
from the apex→www redirect. This is a Vercel-managed canonical redirect.

**Options documented (not changed):**
1. Audit against `https://www.gainmaps.com` directly (bypass redirect in LH, diagnostic only)
2. Do nothing — the redirect is correct SEO behavior
3. Change canonical from www to apex (not recommended — existing backlinks target www)

The redirect is a real HTTP 308 added by Vercel for the `gainmaps.com` → `www.gainmaps.com`
canonical. Any LH improvement from "bypassing" it is not a fix — just a measurement
artifact. Left unchanged.

## Next Steps (not done this phase)

### Performance gaps remaining (production medians, commit 18d2559)

| Route | Desktop | Mobile | Gap to 100 |
|-------|---------|--------|------------|
| `/` | 97 | 81 | Mobile LCP 4169ms, TBT 217ms |
| `/convert` | 99 | 87 | Mobile LCP 3758ms, TBT 144ms |
| `/logos` | 99 | 72 | Mobile LCP 4400ms, TBT 383ms |
| `/logos/toyota` | 99 | 89 | Mobile LCP 3272ms, TBT 114ms |
| `/photos` | 96 | 74 | Mobile LCP 3473ms, TBT 721ms |
| `/photos/zebras-...` | 100 ✅ | 69 | Mobile LCP 5188ms, TBT 323ms |

Static rendering improves TTFB (CDN vs serverless) for all content routes — production
3-run medians needed after deployment stabilizes to quantify the actual production gain.

### is-agentic gaps (88/100, scan from 2026-09-14T21:30 UTC)

Code-actionable after fresh rescan:
1. `json-error-responses`: Verify which paths the scanner probes
2. `api-versioning-policy`: Add `/api/v1/` path prefix or version in OpenAPI spec
3. `rate-limit-headers`: Implement real rate limiting with RFC RateLimit headers
4. `function-calling-compat` (partial): May auto-resolve on rescan
5. `api-error-model` (partial): May auto-resolve on rescan
