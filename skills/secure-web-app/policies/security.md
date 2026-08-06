# SEC — Security Policies (35)

Assume attacker controls browser, network, client, request, uploads, and input.

| ID | Policy |
|----|--------|
| SEC-001 | Validate all external input server-side (type, length, range, format) |
| SEC-002 | Prefer allowlists over denylists |
| SEC-003 | Normalize then validate; reject malformed |
| SEC-004 | Use parameterized queries / ORM only — no string-built SQL |
| SEC-005 | Prevent NoSQL, LDAP, XPath, and template injection |
| SEC-006 | Never pass user input into OS/shell commands |
| SEC-007 | Context-encode output (HTML, JS, URL, CSS, JSON) |
| SEC-008 | Sanitize rich text with a vetted allowlist library |
| SEC-009 | Enforce authentication on every protected route |
| SEC-010 | Enforce authorization + ownership on every resource |
| SEC-011 | Prevent IDOR and horizontal/vertical privilege escalation |
| SEC-012 | Enforce multi-tenant isolation in every query |
| SEC-013 | Never rely on hidden UI for security |
| SEC-014 | Hash passwords with Argon2id or bcrypt |
| SEC-015 | Prefer MFA / passkeys for privileged access |
| SEC-016 | Rotate refresh tokens; expire sessions; invalidate on logout/password change |
| SEC-017 | Protect password reset: single-use, short-lived, hashed tokens |
| SEC-018 | Rate-limit login, reset, OTP, and sensitive actions |
| SEC-019 | Mitigate user enumeration where practical |
| SEC-020 | CSRF protect cookie-based state changes |
| SEC-021 | Cookies: HttpOnly, Secure, SameSite; prefer over localStorage tokens |
| SEC-022 | CORS allowlist only; never `*` with credentials |
| SEC-023 | Set CSP, HSTS, nosniff, Referrer-Policy, Permissions-Policy, frame-ancestors |
| SEC-024 | Block open redirects with allowlisted targets |
| SEC-025 | Prevent SSRF; block private/metadata IP ranges |
| SEC-026 | Prevent path traversal on file/path operations |
| SEC-027 | Secure uploads: type, size, magic bytes, random names, non-executable storage |
| SEC-028 | Mass-assignment allowlist; ignore client `role`/`isAdmin`/`price` |
| SEC-029 | Secrets only in env/secret manager; never in source or client bundles |
| SEC-030 | Never log passwords, tokens, cookies, keys, or full PII |
| SEC-031 | Encrypt sensitive data in transit (TLS) and at rest as required |
| SEC-032 | Use secure defaults; disable debug/stack traces in production |
| SEC-033 | Audit dependencies; address critical/high CVEs or document waiver |
| SEC-034 | Apply OWASP Top 10 / ASVS controls relevant to the feature |
| SEC-035 | Threat-model new trust boundaries before implementation |
