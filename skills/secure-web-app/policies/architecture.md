# ARC — Architecture Policies (15)

| ID | Policy |
|----|--------|
| ARC-001 | Define clear bounded contexts and module boundaries |
| ARC-002 | Depend inward (domain independent of frameworks) |
| ARC-003 | Keep controllers/handlers thin; business logic in domain/services |
| ARC-004 | Prefer modular monolith unless scale demands services |
| ARC-005 | Use DI; avoid service locators and hidden globals |
| ARC-006 | Separate read/write models when CQRS clearly helps |
| ARC-007 | Explicit trust boundaries between client, API, workers, DB, third parties |
| ARC-008 | Minimize attack surface; disable unused endpoints/features |
| ARC-009 | Design for failure: timeouts, retries with backoff, circuit breakers where needed |
| ARC-010 | Make workflows idempotent at payment and one-time action boundaries |
| ARC-011 | Prefer synchronous simplicity; add messaging only with clear ownership |
| ARC-012 | Version public contracts; avoid breaking changes without migration path |
| ARC-013 | Centralize cross-cutting concerns (auth, logging, validation) carefully |
| ARC-014 | Document architectural decisions that affect security or scale |
| ARC-015 | Do not invent layers, services, or patterns the problem does not need |
