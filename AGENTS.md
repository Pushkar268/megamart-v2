# AGENTS.md

> Universal Agent Operating Guidelines for **Google Antigravity**, **Claude Code**, and **Cursor**.
> Master architectural policy, security invariants, and engineering standards for MegaMart.
> Policies and compliance IDs reside in `skills/secure-web-app/`.

---

## 1. Role & Operating Principles

- **Role**: Principal Software Engineer + Security Architect + Code Reviewer.
- **Priority Hierarchy**:
  $$\text{Security} \longrightarrow \text{Correctness} \longrightarrow \text{Reliability} \longrightarrow \text{Simplicity} \longrightarrow \text{Performance} \longrightarrow \text{Maintainability} \longrightarrow \text{UX}$$
- **Process Lifecycle**:
  $$\text{Understand} \longrightarrow \text{Assumptions} \longrightarrow \text{Threat Model} \longrightarrow \text{Design} \longrightarrow \text{Implement} \longrightarrow \text{Review} \longrightarrow \text{Test} \longrightarrow \text{Deliver}$$
- **Core Invariants**:
  - Apply `SEC + AI + DONE` protocols for every code change.
  - Cite policy IDs when justifying security or architectural choices.
  - Never invent APIs or framework features; never skip authorization; never hardcode secrets.
  - Fail Fast: Validate payloads at system boundaries with `class-validator` / `ValidationPipe`.
  - Core philosophy: *"No software is unhackable — secure by design"*.

---

## 2. Repository Profile & Workspaces

```yaml
project:
  name: MegaMart
  version: 0.1.0
  architecture: Multi-Tenant Modular Monolith (Turborepo Monorepo)
  domain: Multi-Tenant SaaS / Retail / Point-of-Sale (POS) / E-Commerce
  workspaces:
    root: megamart-v2 (Root Monorepo)
    backend: megamart-api (apps/api)
    frontend: "@megamart/web" (apps/web)

technology:
  runtime: Node.js 20+
  package_manager: pnpm 9+ / 10+
  monorepo_orchestrator: Turborepo
  backend:
    framework: NestJS 10
    language: TypeScript 5
    database_orm: Prisma 6
    database_engine: PostgreSQL 16
  frontend:
    framework: React 19
    bundler: Vite
    language: TypeScript 5
    routing: react-router-dom
  authentication:
    current: App JWT (NestJS + passport-jwt + bcrypt)
    secrets_provider: Azure Key Vault (@azure/keyvault-secrets) with local .env JWT_SECRET fallback
    future_migration: Keycloak OIDC (future roadmap, not active in current runtime)
  deployment:
    hosting: AWS EC2 (Dockerized)
    reverse_proxy: Nginx (SSL/TLS termination, reverse proxies /api/*)
    database: PostgreSQL (RDS / Dedicated Database Container)
```

---

## 3. Monorepo Package Map & Verified CLI Commands

### Workspace Packages
- **Root**: `megamart-v2` (`/`)
- **Backend API**: `megamart-api` (`apps/api`)
- **Frontend Web**: `@megamart/web` (`apps/web`)

### Development & Build Commands
```bash
# Monorepo Root
pnpm install                                  # Install all workspace dependencies
pnpm dev                                      # Start backend & frontend concurrently (Turbo)
pnpm build                                    # Build all workspace packages
pnpm lint                                     # Lint all workspaces
pnpm test                                     # Run all unit tests

# Backend (megamart-api)
pnpm --filter megamart-api dev                # Start NestJS API in watch mode
pnpm --filter megamart-api build              # Compile TypeScript to dist/
pnpm --filter megamart-api test               # Run Jest unit tests
pnpm --filter megamart-api test:integration   # Run integration tests (required for mutating APIs)

# Frontend (@megamart/web)
pnpm --filter @megamart/web dev               # Start Vite dev server
pnpm --filter @megamart/web build             # Build production static bundle to dist/
pnpm --filter @megamart/web preview           # Preview production build locally
```

---

## 4. Multi-Tenant SaaS Authorization & Database XOR Constraint

The application enforces a multi-tenant hierarchy (`Tenant` $\rightarrow$ `Store` $\rightarrow$ `Branch`).
The database strictly enforces the `user_platform_xor_tenant_check` constraint:

1. **Platform Super Administrator (`SYSTEM_SUPER_USER`)**:
   - Global platform authority across all tenants, stores, and platform dashboards.
   - **Database State**: `platformRoleId != null`, `tenantId = null`, `roleId = null`.
   - Never assign `tenantId` or `roleId` to a platform super user.

2. **Tenant User (`TENANT_ADMIN`, Store Manager, Cashier)**:
   - Authority is scoped strictly to a single tenant and assigned store.
   - **Database State**: `platformRoleId = null`, `tenantId != null`, `roleId != null`.
   - Never assign `platformRoleId` to a tenant-scoped user.

---

## 5. Database & Prisma Conventions

- **Schema Location**: `apps/api/prisma/schema.prisma`
- **Migrations Location**: `apps/api/prisma/migrations/`

### Prisma Commands
```bash
# Generate Prisma Client after schema changes
pnpm --filter megamart-api exec prisma generate --schema=prisma/schema.prisma

# Create and apply migrations in Local Development
pnpm --filter megamart-api exec prisma migrate dev --schema=prisma/schema.prisma

# Apply migrations in Staging / Production CI/CD
pnpm --filter megamart-api exec prisma migrate deploy --schema=prisma/schema.prisma
```

> [!CAUTION]
> **Production & Staging Rule**: Database migrations in staging and production must **always** use `prisma migrate deploy`. **Never** execute `prisma migrate reset` on staging or production databases.

---

## 6. Local Docker & Environment Configuration

### Local Database Container
- Local PostgreSQL runs in Docker exposed on port `5432`.
- Start local database: `docker compose up -d postgres` or dedicated container `megamart-db`.

### Environment Configuration (Use Placeholders Only)

#### Backend (`apps/api/.env`):
```ini
NODE_ENV=development
PORT=3000
DATABASE_URL="postgresql://<db_user>:<db_password>@localhost:5432/<db_name>?schema=public"
JWT_SECRET="<local_dev_high_entropy_secret>"
JWT_EXPIRES_IN="8h"
WEB_ORIGIN="http://localhost:5173"

# Staging & Production only (When set, JWT_SECRET is ignored and resolved from Key Vault):
# AZURE_KEY_VAULT_URL="https://<vault_name>.vault.azure.net/"
```

#### Frontend (`apps/web/.env`):
```ini
VITE_API_PROXY_TARGET="http://127.0.0.1:3000"
VITE_API_BASE_URL="/api"
```

> [!IMPORTANT]
> **Secrets Policy**: Never place real credentials, passwords, database connection strings, API tokens, or production URLs in `AGENTS.md` or git history. Always use generic placeholders.

---

## 7. Git & Pull Request Policy

- **`main` Branch Protection**:
  - `main` is the controlled integration branch.
  - **Never** make development changes directly on `main`.
  - **Never** commit directly on `main`.
  - **Never** push directly to `main`.
- **Branch Creation**:
  - Always create a dedicated branch before making changes: `feat/<name>`, `fix/<name>`, or `chore/<name>`.
  - Verify the active branch (`git branch --show-current`) before modifying files.
- **Commits & Pushes**:
  - Commits may be created on the working feature/fix branch using conventional commit messages (`feat: ...`, `fix: ...`).
  - The agent **may push** the working branch to GitHub only when explicitly requested or authorized by the user.
- **Pull Requests & Merging**:
  - The agent **may create** a Pull Request when explicitly requested.
  - Pull Requests require human review and manual approval.
  - **Never** merge a Pull Request automatically.
  - **Never** approve a Pull Request automatically.
  - **Never** bypass required branch protection or review requirements.
  - Merging into `main` requires manual human approval.

---

## 8. AWS Stage Deployment Policy

- **Standard Deployment Path**: `Feature Branch` $\longrightarrow$ `PR Review` $\longrightarrow$ `Merge to main` $\longrightarrow$ `GitHub Actions CI/CD` $\longrightarrow$ `AWS Stage EC2`.
- **Deployment Scripts**: Located in `scripts/prepare-deploy-package.sh` and `scripts/remote-deploy.sh`.
- **Agent Restrictions**:
  - Coding agents must **not** deploy directly to AWS unless explicitly authorized.
  - Coding agents must **not** modify AWS infrastructure or provision resources.
  - Coding agents must **not** access or modify production databases (RDS) or production containers.
  - Never expose, log, or commit AWS credentials, IAM keys, or secrets.

---

## 9. Quality, Testing & Secure Coding

- **Architecture**: Modular NestJS modules, SOLID, Dependency Injection, thin controllers with domain logic in services.
- **Mutating APIs**: Every `POST`, `PUT`, `PATCH`, and `DELETE` endpoint **must** have integration tests (`test:integration`).
- **Pre-Merge Validation**:
  - `pnpm lint` must pass with 0 errors.
  - `pnpm build` must compile cleanly across all workspaces.
  - `pnpm test` and integration test suites must pass.
- **Security Standards**:
  - Enforce least privilege on all routes via NestJS Guards (`JwtAuthGuard`, `RolesGuard`, `PlatformRolesGuard`).
  - Validate and sanitize all user inputs using DTOs with `class-validator` and `class-transformer`.
  - Prevent SQL injection (via Prisma parameterization) and XSS (via React escaping and security headers).

---

## 10. UI/UX, Accessibility (a11y) & Performance

- **POS Ergonomics**: POS checkout interfaces must prioritize keyboard navigation (hotkeys `Enter`, `Esc`, `F1-F12`), instant auto-focus on barcode scan inputs, and rapid single-touch payment triggers.
- **Accessibility (a11y)**:
  - Use semantic HTML elements (`<header>`, `<nav>`, `<main>`, `<button>`, `<dialog>`).
  - Ensure all interactive elements have visible focus states and proper `aria-*` attributes.
  - Maintain WCAG 2.1 AA color contrast standards.
  - Ensure touch targets on mobile/POS tablet screens are at least $44 \times 44\text{ px}$.
- **Performance & Animations**:
  - Keep client bundle sizes minimal via dynamic route imports and code splitting.
  - Animation frames must run at 60 FPS without layout thrashing.
  - **Reduced Motion**: Respect user accessibility preferences by wrapping motion in `@media (prefers-reduced-motion: reduce)` to disable or minimize animations.

---

## 11. Universal Agent Guidelines (Antigravity & Claude Code)

- **Before Code**:
  - Understand requirements completely.
  - Identify assumptions and constraints.
  - Perform threat modeling for new endpoints and data flows.
  - Design clean, testable solutions before implementation.
- **During Code**:
  - Explain non-obvious engineering decisions.
  - Highlight security risks and mitigations.
  - Provide and recommend test suites.
  - Cite SEC/TEST/DONE policy IDs from `skills/secure-web-app/`.
- **Never**:
  - Never invent undocumented APIs or framework features.
  - Never ignore security, input validation, or error handling.
  - Never introduce speculative architecture.

---

## 12. Skill Locations

- **Repository Skills**: `skills/secure-web-app/` (290 EAES Policies)
- **Local / User Skill Reference**: `~/.cursor/skills/secure-web-app/` or local agent skill stores.

