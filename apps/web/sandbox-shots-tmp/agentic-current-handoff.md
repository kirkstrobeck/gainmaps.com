# is-agentic API Phase Handoff

**Score at last scan:** 88/100 (cached 2026-09-14T21:30:16Z — will update on next rescan after deploy)

**Commit pushed:** `13fde5d` — 2026-09-15

---

## Implemented Changes (all verified on prod)

### New routes
- `GET /api` — JSON index listing 5 endpoints, `spec:/openapi.json`, `versioned:/api/v1`
- `GET /api/v1` — versioned JSON index listing 5 /api/v1/* paths
- `GET /api/v1/photos`, `/api/v1/photos/{slug}`, `/api/v1/logos`, `/api/v1/logos/{slug}`, `/api/v1/version` — re-exports from parent routes

### 405 JSON error responses (all 7 catalog routes)
Every POST/PUT/PATCH/DELETE on `/api/photos`, `/api/photos/{slug}`, `/api/logos`, `/api/logos/{slug}`, `/api/version`, `/api`, `/api/v1` returns `{"error":{"code":"METHOD_NOT_ALLOWED","message":"method not allowed","hint":"allowed: GET, HEAD, OPTIONS"}}` with `Allow: GET, HEAD, OPTIONS` header.

### Explicit OPTIONS handlers
All 7 routes export `OPTIONS()` returning 204 with `Allow: GET, HEAD, OPTIONS` — no unsupported verbs advertised.

### OpenAPI spec (`lib/openapi-spec.ts`)
- `Error` schema as `$ref` in all 4xx responses (not inline)
- Named component schemas: `Photo`, `PhotoList`, `LogoList`, `VersionInfo`
- All 200 responses use `$ref` to named schemas (function-calling-compat)
- v1 paths added with `V1` operationId suffix — all 10 operationIds unique
- `X-Api-Version` response header ref on all operations

### API response helpers (`lib/api-response.ts`)
- `methodNotAllowed(allowed?)` — default `"GET, HEAD, OPTIONS"`
- `x-api-version: 1.1.0` on all responses via `CORS_HEADERS`

### Catch-all route (`app/api/[...path]/route.ts`)
- All methods (GET/POST/PUT/PATCH/DELETE) return 404 JSON with hint `"GET /api for the endpoint list"` (correct resolvable URL — was incorrectly generating `/api/endpoints`)
- OPTIONS returns 204 with `Allow: GET, HEAD, OPTIONS`

---

## Prod Verification (2026-09-15)

| Endpoint | Result |
|---|---|
| `GET /api` | 200 JSON, 5 endpoints, `versioned:/api/v1` |
| `GET /api/v1` | 200 JSON, 5 v1/* paths |
| `GET /api/v1/photos` | 200 JSON, 100 photos |
| `GET /api/v1/logos` | 200 JSON, 35 logos |
| `GET /api/v1/version` | 200 JSON, `name:gainmap version:1.1.0` |
| `DELETE /api/photos` | 405, `Allow: GET, HEAD, OPTIONS`, `content-type: application/json` |
| `OPTIONS /api/photos` | 204, `Allow: GET, HEAD, OPTIONS` |
| `HEAD /api/photos` | 200, `x-api-version: 1.1.0` |
| `GET /api/unknown-path` | 404 JSON, hint `GET /api for the endpoint list` |

---

## Test Coverage
- 864 tests, 100% statements/branches/functions/lines
- New test files: `api-method-not-allowed.test.ts`, `api-v1.test.ts`, `api-openapi.test.ts`

---

## Real Remaining Gaps (not this phase)

### is-agentic score
Score 88 was cached 2026-09-14T21:30:16Z. Post-deploy rescan will reflect fixes for:
- `json-error-responses` (405 routes had empty body)
- `api-error-model` (404 used inline schema instead of `$ref:Error`)
- `api-versioning-policy` (no /v1 routes existed)
- `function-calling-compat` (list/version endpoints used inline schemas)
- Unknown endpoint hint pointed to non-existent `/api/endpoints`
- OPTIONS missing from routes → Next.js would advertise incorrect Allow

Remaining 12 checks that may still fail require fresh scan to assess.

### Lighthouse (future perf — not this phase)
- Home desktop: 99 → 100 (not investigated)
- Photos desktop: 98 → 100 (not investigated)
- All mobile routes: below 100 (not investigated)

### force-dynamic on logos (confirmed safe to remove)
- `apps/web/app/logos/[slug]/page.tsx` line 3 still has `force-dynamic`
- Outer confirmed it can be removed; deferred to future phase
