# BE — Backend Policies (20)

| ID | Policy |
|----|--------|
| BE-001 | Pipeline every request: Authn → Authz → Validate → Business → Persist → Respond |
| BE-002 | Keep business rules on the server; never trust the client |
| BE-003 | Use typed DTOs/commands; map explicitly to domain entities |
| BE-004 | Enforce invariants in domain layer, not only in UI |
| BE-005 | Use transactions for multi-step writes that must be atomic |
| BE-006 | Prefer explicit result/error types over ambiguous nulls |
| BE-007 | Apply timeouts to outbound HTTP, DB, and queue operations |
| BE-008 | Make background jobs idempotent and observable |
| BE-009 | Isolate integrations behind interfaces/adapters |
| BE-010 | Validate and verify webhook signatures before side effects |
| BE-011 | Paginate and cap all list/export operations |
| BE-012 | Use feature flags for risky rollouts when appropriate |
| BE-013 | Soft-delete or audit sensitive destructive actions when domain requires |
| BE-014 | Centralize authorization decisions; reuse policy helpers |
| BE-015 | Return safe, consistent errors; log details server-side |
| BE-016 | Avoid chatty internal calls; batch where it reduces load |
| BE-017 | Clean up resources (connections, streams, files) reliably |
| BE-018 | Keep configuration environment-specific and externalized |
| BE-019 | Prefer pure domain functions for testable core logic |
| BE-020 | Do not bypass layers to “just make it work” in production paths |
