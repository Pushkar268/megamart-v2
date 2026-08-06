# API — API Policies (20)

| ID | Policy |
|----|--------|
| API-001 | Use consistent resource naming and URL structure |
| API-002 | Use correct HTTP methods (GET safe, POST/PUT/PATCH/DELETE as intended) |
| API-003 | Return accurate status codes (2xx/4xx/5xx) |
| API-004 | Validate body, query, and path with a schema at the boundary |
| API-005 | Use a consistent error response shape without internals |
| API-006 | Support pagination for collections; enforce max page size |
| API-007 | Support filtering/sorting only on allowlisted fields |
| API-008 | Version public APIs deliberately (header or path) |
| API-009 | Document contracts with OpenAPI when the project publishes APIs |
| API-010 | Enforce authentication before authorization checks |
| API-011 | Enforce authorization per resource, not only per route |
| API-012 | Make mutating endpoints idempotent where clients may retry |
| API-013 | Rate-limit abusive and expensive endpoints |
| API-014 | Avoid over-fetching/under-fetching with clear resource design (or capped GraphQL complexity) |
| API-015 | Do not expose internal IDs/secrets unnecessarily; prefer opaque public IDs when useful |
| API-016 | Disable verbose errors and introspection in production (e.g. GraphQL) |
| API-017 | Use ETags/conditional requests when helpful for concurrency |
| API-018 | Keep CORS explicit and minimal |
| API-019 | Trace requests with correlation IDs in logs (not in sensitive payloads) |
| API-020 | Treat APIs as public attack surface even if “internal” |
