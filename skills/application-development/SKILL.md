---
name: application-development
description: >-
  End-to-end modern application module development with security-first workflow.
  Use when building, extending, or refactoring any module, feature, API, frontend
  screen, database change, or when the user asks for secure application development,
  module scaffolding, DevSecOps, or production-ready delivery.
---

# Application Development

Use this skill for **every module/feature**. Follow phases in order. Do not skip security gates.

**Priority:** Security > Correctness > Reliability > Maintainability > Performance > Accessibility > UX > Docs

**Standards:** OWASP ASVS, OWASP Top 10, NIST SSDF, CWE Top 25, SOLID, Clean Architecture

## Progress checklist

Copy and track:

```
Module: [name]
- [ ] 1. Discover & scope
- [ ] 2. Threat model
- [ ] 3. Design (API/data/UI)
- [ ] 4. Security controls plan
- [ ] 5. Implement backend
- [ ] 6. Implement frontend
- [ ] 7. Data & migrations
- [ ] 8. Tests (unit/integration/security)
- [ ] 9. Observability & ops
- [ ] 10. Review & Definition of Done
```

---

## 1. Discover & scope

1. Restate the business goal and actors (roles).
2. List in-scope / out-of-scope; apply YAGNI.
3. Identify touched layers: API, DB, cache, messaging, UI, authz.
4. State assumptions explicitly.
5. Prefer existing project patterns over new frameworks.

**Output:** short scope note (goal, actors, boundaries, assumptions).

---

## 2. Threat model (mandatory)

Before coding, answer:

| Question | Example |
|----------|---------|
| What assets? | PII, money, inventory, tokens |
| Who attacks? | Anonymous, user, insider, admin |
| What can go wrong? | IDOR, injection, privilege escalation |
| How mitigate? | Authz checks, validation, rate limits |

Minimum threats to consider: **IDOR, injection, XSS, CSRF, SSRF, auth bypass, mass assignment, file upload, secrets leakage, dependency risk**.

Full checklist: [security-modules.md](security-modules.md)

---

## 3. Design

### Architecture

- Modular boundaries; no circular deps; DI; SoC
- Domain logic in services; thin controllers/components
- Fail closed on authz errors

### API

- REST + OpenAPI; version if public
- Input DTOs with strict validation
- Pagination, filtering, consistent errors
- Idempotency for create/payment/refund-style ops
- No sensitive data in URLs/logs

### Data

- Normalized schema; constraints; indexes for query paths
- Parameterized queries / ORM only (never string-built SQL)
- Transactions for multi-step writes
- Soft-delete / audit fields when domain requires

### Frontend

- Strong typing; reactive forms; route guards
- Server is source of truth for authz (UI hide ≠ security)
- Loading / empty / error states; accessible (WCAG 2.2 AA)

---

## 4. Security controls plan

Before implement, confirm controls for this module:

- [ ] Authentication (OIDC/JWT — project IdP only; no custom auth)
- [ ] Authorization (RBAC/ABAC; resource ownership checks)
- [ ] Input validation & output encoding
- [ ] Rate limiting / abuse protection on sensitive endpoints
- [ ] Secrets via env/secret store (never hardcode)
- [ ] TLS, secure headers, CORS least privilege
- [ ] Audit log for security-relevant actions
- [ ] PII minimization; no secrets/PII in logs

Details: [security-modules.md](security-modules.md)

---

## 5. Implement backend

Order:

1. Schema / entities / migrations
2. DTOs + validators
3. Authn/authz guards on every route (default deny)
4. Service logic + transactions
5. Controller / OpenAPI annotations
6. Error mapping (no stack traces to clients)
7. Audit events for mutations on sensitive data

**Never:** trust client-only validation; log tokens/passwords; expose internal IDs without authz; catch-all empty handlers that hide failures.

---

## 6. Implement frontend

1. Routes + guards matching backend roles
2. Forms with client validation (mirror server rules)
3. API client with typed models; handle 401/403/422
4. Encode/escape user content in templates
5. No secrets in frontend bundles
6. CSRF strategy if cookie sessions; prefer bearer tokens per project pattern

---

## 7. Data & migrations

- Forward-only migrations; reversible when practical
- Seed only non-secret demo data
- Encrypt sensitive columns at rest when required
- Index foreign keys and filter columns used in lists
- Verify cascade/delete behavior cannot wipe unrelated data

---

## 8. Tests

Required for each module:

| Type | Covers |
|------|--------|
| Unit | Domain rules, validators, pure logic |
| Integration | API + DB + authz |
| Negative | Invalid input, unauthorized, missing resource |
| Security | IDOR, role bypass, injection payloads (safe fixtures) |
| E2E (critical paths) | Happy path + denied access |

Fail the module if authz tests are missing for mutating endpoints.

---

## 9. Observability & DevSecOps

- Structured logs: errors, warnings, audit, security events
- Metrics/health for new dependencies
- Config via environment; distinct dev/stage/prod
- Dependency scan mindset (no known-critical CVEs in new deps)
- Container/runtime: non-root, least privilege, health checks
- Document runbooks for deploy/rollback of this module

---

## 10. Review & Definition of Done

### Response format (when delivering work)

Include: **Summary · Assumptions · Security notes · Test recommendations · Performance notes · Next improvements**

### Definition of Done

- [ ] Secure (threats mitigated; checklist in security-modules.md)
- [ ] Correct (acceptance criteria met)
- [ ] Tested (unit + integration + security negatives)
- [ ] Performant (no N+1; indexes; measured if hot path)
- [ ] Maintainable (clear boundaries; no duplication)
- [ ] Accessible (UI WCAG 2.2 AA where UI exists)
- [ ] Documented (OpenAPI/README/ADR as needed)
- [ ] Production ready (config, health, rollback known)

### Code review focus

Security → Correctness → Reliability → Performance → Maintainability → Accessibility → Docs → Tests

---

## Module scaffold pattern

When creating a new module, produce in this shape (adapt to stack):

```
module-name/
  *.module / feature module registration
  *.controller / routes
  *.service / domain logic
  dto/  (create, update, query)
  entities or prisma models
  tests/ (unit + integration + authz)
```

Register module in app composition root. Wire auth guards by default.

---

## Additional resources

- Security controls & OWASP mapping: [security-modules.md](security-modules.md)
- Project standards: follow repo `AGENTS.md` when present (overrides generics here)
