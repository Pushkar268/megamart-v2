# Security Modules Reference

Read this during Phase 2 (threat model) and Phase 4 (controls). Apply every relevant control to the module under development.

## A. Identity & access

| Control | Requirement |
|---------|-------------|
| Authentication | Use project IdP only (e.g. Keycloak OIDC/JWT). Never custom password stores or home-grown JWT signing unless project already does. |
| Session/token | Validate issuer, audience, expiry, signature. Reject alg=none. Short-lived access tokens. |
| Authorization | Enforce on server for every resource. Check role **and** ownership/tenant. Default deny. |
| Privilege | Least privilege roles. No “admin for convenience” in feature code. |
| IDOR | Resolve resource by ID **after** authz proves caller may access that ID. |

## B. Input / output

| Control | Requirement |
|---------|-------------|
| Validation | Whitelist types, length, range, format at boundary (DTO). Reject unknown fields when possible (anti mass-assignment). |
| Encoding | Context-appropriate output encoding (HTML/JS/URL/SQL). |
| Injection | Parameterized queries / ORM. No shell with user input. Safe deserialization. |
| File upload | Type allowlist, size limit, random storage name, no executable in web root, virus scan if available. |
| SSRF | Block internal IP ranges; allowlist outbound URLs. |

## C. Web & API hardening

| Control | Requirement |
|---------|-------------|
| Transport | HTTPS only in non-local envs. |
| Headers | CSP, HSTS, X-Content-Type-Options, Referrer-Policy, Frame-Options/CSP frame-ancestors. |
| CORS | Explicit origins; no `*` with credentials. |
| CSRF | Required for cookie-based session mutating routes. |
| Rate limit | Auth, password reset, search, export, payment-like endpoints. |
| Errors | Generic client messages; detailed errors only in logs. |
| Idempotency | Keys for unsafe retries on financial/inventory mutations. |

## D. Data protection

| Control | Requirement |
|---------|-------------|
| Secrets | Env / secret manager only. Never commit `.env`, keys, connection strings with passwords. |
| PII | Collect minimum; mask in UI/logs; retention policy when required. |
| Encryption | TLS in transit; encrypt sensitive columns at rest when policy requires. |
| Backup | Access-controlled backups; no secrets in backup logs. |

## E. Logging & audit

| Event | Log? | Notes |
|-------|------|-------|
| Login success/fail | Yes | No password/token values |
| Authz deny | Yes | Actor, resource, action |
| Create/update/delete sensitive | Yes | Actor, entity id, before/after if safe |
| Admin/config change | Yes | Full audit trail |
| Tokens, passwords, card data | **Never** | Redact |

## F. Supply chain & runtime

| Control | Requirement |
|---------|-------------|
| Dependencies | Prefer existing deps; check advisories before adding. Lockfile committed. |
| Container | Non-root user; minimal base image; no secrets in image layers. |
| Config | Separate secrets per environment; feature flags fail closed for risky features. |
| Health | Liveness/readiness without leaking versions/secrets. |

## G. OWASP Top 10 quick map

| Risk | Module check |
|------|----------------|
| A01 Broken Access Control | Authz + IDOR tests |
| A02 Cryptographic Failures | TLS, hashing, no plaintext secrets |
| A03 Injection | Parameterized I/O, validation |
| A04 Insecure Design | Threat model before code |
| A05 Security Misconfiguration | Headers, CORS, default deny, secure cookies |
| A06 Vulnerable Components | Dep scan / avoid abandoned libs |
| A07 Auth Failures | IdP, lockout/rate limit, secure reset |
| A08 Integrity Failures | Signed artifacts, verify webhooks |
| A09 Logging Failures | Audit + alerts on security events |
| A10 SSRF | URL allowlist / block metadata IPs |

## H. Security test mini-suite

For every mutating API in the module:

1. Unauthenticated → 401
2. Authenticated wrong role → 403
3. Authenticated other user’s resource id → 403/404 (no leak)
4. Oversized / malformed / extra fields → 400/422
5. Replay/duplicate submit (if money/stock) → idempotent or rejected

## I. Pre-merge security gate

- [ ] Threat model notes captured
- [ ] All routes authenticated unless explicitly public
- [ ] Authz tests for create/update/delete/read-by-id
- [ ] No secrets in code or client bundle
- [ ] Validation on all inputs
- [ ] Audit logging for sensitive mutations
- [ ] Dependencies reviewed
- [ ] Error responses do not leak internals
