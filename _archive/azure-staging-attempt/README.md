# Archived: Azure staging deployment attempt

This directory holds the Azure App Service / Static Web Apps deployment
workflows (`deploy-api.yml`, `deploy-web.yml`) and the Bicep infrastructure
(`infra/`) from the earlier Azure-targeted staging plan.

Moved here (not deleted) because the project switched to AWS for staging —
the account owner was having access issues with the Azure subscription and
already had a working AWS account. AWS staging now runs on a single EC2
instance (Nginx + PM2 + NestJS) with RDS PostgreSQL, using the
`.github/workflows/deploy.yml` pipeline instead.

The Bicep templates were reasonably well-built (correct services, sensible
staging-tier SKUs) — if Azure is ever revisited, this is a real starting
point, not a throwaway.
