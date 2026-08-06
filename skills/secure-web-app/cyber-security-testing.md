# Cyber Security Testing

Treat every release as attackable. Combine automated scans, abuse-case tests, and manual verification. Never run invasive scans against production without explicit authorization.

## Rules of engagement

- Test only environments you own or are authorized to test (local, CI, staging)
- Prefer staging clones with synthetic data—no real PII in attack payloads when avoidable
- Document findings: severity, repro steps, impact, fix, retest status
- Do not write exploit PoCs for third-party systems; fix your app and add regression tests

## Testing layers

| Layer | What | When |
|-------|------|------|
| SAST | Static analysis / secret scanning in CI | Every PR |
| SCA | Dependency CVE audit | Every PR + scheduled |
| DAST | Dynamic scan of running app | Staging / nightly |
| Abuse-case tests | Authz, injection, CSRF, upload, SSRF in test suite | Every feature |
| Manual / exploratory | Business-logic flaws, IDOR chains, race conditions | Before major release |
| Config review | Headers, CORS, cookies, TLS, cloud IAM | Before prod + after infra change |

## OWASP-aligned attack catalog

For each applicable item, add an automated test or a checked manual case.

### A01 Broken access control

- [ ] Horizontal IDOR: user A token + user B resource id → deny
- [ ] Vertical privilege: user role hits admin route → 401/403
- [ ] Forced browsing to hidden URLs / debug endpoints → deny
- [ ] Mass assignment: inject `role`, `isAdmin`, `balance` → ignored
- [ ] Tenant isolation: cross-tenant list/get/update/delete → deny

### A02 Cryptographic failures

- [ ] No secrets in repo, client bundles, or source maps
- [ ] Passwords/tokens not stored reversible; reset tokens hashed
- [ ] Sensitive cookies `Secure` + `HttpOnly`; no JWT in `localStorage` (default)
- [ ] TLS only in deployed environments; no mixed content

### A03 Injection

- [ ] SQL/NoSQL payloads in all string inputs (`' OR 1=1--`, `{"$gt":""}`, etc.) → safe reject/ignore
- [ ] Command injection in any shell/filesystem features → blocked
- [ ] Template/SSTI probes where server renders templates → escaped
- [ ] LDAP/header injection if those sinks exist → blocked

### A04 Insecure design

- [ ] Rate limits on login, reset, OTP, export, expensive jobs
- [ ] Business rules enforced server-side (price, quantity, coupon, workflow state)
- [ ] Idempotency / replay resistance on payments and one-time actions

### A05 Security misconfiguration

- [ ] Directory listing / default pages / stack traces off in prod-like env
- [ ] Security headers present (CSP, HSTS, nosniff, Referrer-Policy, Permissions-Policy, frame-ancestors)
- [ ] CORS allowlist; no `*` with credentials
- [ ] Verbose error bodies disabled outside development

### A06 Vulnerable components

- [ ] `npm audit` / `pip-audit` / `govulncheck` / equivalent in CI
- [ ] Lockfile committed; critical/high CVEs fixed or waived with rationale
- [ ] No known-malicious or abandoned critical packages without justification

### A07 Auth failures

- [ ] Brute force: burst logins → rate limit / lockout
- [ ] Session fixation / logout invalidates session
- [ ] Password reset token single-use and expired rejected
- [ ] MFA bypass paths closed (if MFA enabled)
- [ ] Uniform responses for login/signup/reset where practical (no user enum)

### A08 Software & data integrity

- [ ] CI/CD cannot deploy unreviewed secrets
- [ ] Webhook signatures verified (Stripe, GitHub, etc.)
- [ ] Unsigned/untrusted serialized objects not deserialized unsafely

### A09 Logging & monitoring failures

- [ ] Auth failures and privilege denials logged without secrets
- [ ] Alerts exist for auth spikes / 5xx bursts (or documented backlog)
- [ ] Logs exclude passwords, tokens, full card numbers

### A10 SSRF

- [ ] User-supplied URLs for fetch/preview/webhook → allowlist or block private ranges
- [ ] Cloud metadata IPs (`169.254.169.254`) unreachable from app fetchers

## XSS / client security

- [ ] Stored/reflected XSS payloads rendered safely (`<script>`, `javascript:`, event handlers)
- [ ] CSP blocks inline script when policy is enforced (report-only → enforce path)
- [ ] `postMessage` origin checked if used
- [ ] Open redirect parameters validated against allowlist

## CSRF / session

- [ ] Cookie-session state changes require CSRF token or equivalent
- [ ] `SameSite` set appropriately; cross-site POSTs rejected without token
- [ ] CORS preflight does not widen methods/headers unintentionally

## File upload / path

- [ ] Disallowed MIME/extensions rejected; size capped
- [ ] Uploaded content not served as executable from app origin (or sandboxed)
- [ ] Path traversal (`../`, encoded variants) cannot escape storage root

## API / GraphQL specifics

- [ ] Introspection disabled or protected in production (GraphQL)
- [ ] Query depth/complexity limits (GraphQL)
- [ ] Batch/enumerate endpoints rate-limited
- [ ] Pagination caps; no unbounded exports without authz

## Automated tooling (defaults)

Wire into CI when the stack allows:

| Purpose | Examples |
|---------|----------|
| Secrets | gitleaks, trufflehog |
| Dependencies | npm audit, pip-audit, osv-scanner |
| SAST | Semgrep, CodeQL, Bandit (Python), ESLint security plugins |
| DAST | OWASP ZAP baseline against staging |
| Containers | Trivy / Grype on images |

Fail the build on high/critical findings unless explicitly waived.

## Manual exploratory session (pre-release)

Timebox 30–90 minutes on staging:

1. Map roles and pick two users; swap IDs on every object endpoint
2. Replay captured requests without cookies / with expired tokens
3. Tamper prices, quantities, roles, and hidden fields
4. Try password-reset and invite flows twice (replay)
5. Probe file upload and URL-fetch features for SSRF/traversal
6. Check browser storage and responses for leaked tokens/PII

Log each finding; convert reproducible issues into automated regression tests.

## Finding severity (use consistently)

| Severity | Meaning |
|----------|---------|
| Critical | Auth bypass, RCE, mass data breach, payment fraud |
| High | IDOR on sensitive data, stored XSS, privilege escalation |
| Medium | CSRF on important actions, weak rate limit, misconfigured CORS |
| Low | Verbose errors, missing headers without clear exploit path |
| Info | Hardening suggestions |

## Definition of done (cyber security testing)

A feature/release is not done until:

- [ ] Abuse-case tests for new trust boundaries (authz/IDOR/injection as applicable)
- [ ] Dependency + secret scan clean or waived
- [ ] Staging DAST/baseline run for major releases (or documented exception)
- [ ] High/critical findings fixed and retested
- [ ] Regression tests added for each fixed vulnerability

## Anti-patterns

- Scanning production without written approval
- “Pentest” that only runs a tool with no authz/business-logic checks
- Fixing a vuln without a regression test
- Disabling security controls to make scans pass
- Storing exploit scripts that target systems you do not own
