# FE — Frontend Policies (15)

| ID | Policy |
|----|--------|
| FE-001 | Treat the server as source of truth for authz and business rules |
| FE-002 | Client validation is UX only; never the security boundary |
| FE-003 | Keep components small; separate presentational vs container logic |
| FE-004 | Manage state deliberately; avoid duplicated sources of truth |
| FE-005 | Do not store secrets or long-lived tokens in localStorage by default |
| FE-006 | Sanitize any HTML rendering; avoid unsafe `innerHTML` / equivalents |
| FE-007 | Use stable keys/lists carefully; prevent accidental data leakage in UI state |
| FE-008 | Handle loading, error, and empty states at route/feature level |
| FE-009 | Cancel or ignore stale async responses when navigating away |
| FE-010 | Code-split large routes; lazy-load non-critical UI |
| FE-011 | Keep environment config out of hardcoding; never ship private keys |
| FE-012 | Prefer typed API clients/contracts matching backend schemas |
| FE-013 | Avoid shipping debug tools or verbose logs in production builds |
| FE-014 | Match existing design system/patterns before inventing new ones |
| FE-015 | Ensure critical actions work without relying on hover-only UI |
