# Azure Deployment Guide — Megamart v2

## Architecture

| Component | Azure Service | Cost (est.) |
|-----------|--------------|-------------|
| NestJS API | App Service B1 Linux | ~$13/month |
| Vite/React frontend | Static Web Apps (Free) | $0/month |
| Database | PostgreSQL Flexible Server B1ms | ~$15/month |
| Secrets | Key Vault (Standard) | ~$0.03/10k ops |
| Monitoring | Application Insights | Free up to 5 GB/month |
| **Total** | | **~$28/month** |

---

## Prerequisites

- Azure CLI: `az --version` (≥ 2.60)
- Bicep: `az bicep install`
- GitHub repo: `https://github.com/Pushkar268/megamart-v2`
- pnpm ≥ 9, Node.js ≥ 20 (local builds)

---

## Step 1 — Create Resource Group and Key Vault

```bash
# Set variables
RG="megamart-rg-dev"
LOCATION="eastus"
KV="megamart-kv-dev"

# Create resource group
az group create --name $RG --location $LOCATION

# Create Key Vault
az keyvault create \
  --name $KV \
  --resource-group $RG \
  --location $LOCATION \
  --sku standard
```

---

## Step 2 — Add secrets to Key Vault

```bash
# JWT signing secret (generate a strong random string)
JWT_SECRET=$(openssl rand -base64 48)
az keyvault secret set \
  --vault-name $KV \
  --name "jwt-secret" \
  --value "$JWT_SECRET"

# Database URL (fill in after Step 3 once you have the server FQDN)
# Format: postgresql://USER:PASS@HOST:5432/megamart?sslmode=require
az keyvault secret set \
  --vault-name $KV \
  --name "database-url" \
  --value "postgresql://megamartadmin:YOUR_PASS@megamart-dev-pg.postgres.database.azure.com:5432/megamart?sslmode=require"
```

---

## Step 3 — Deploy Azure infrastructure

```bash
# Generate a strong DB password
DB_PASS=$(openssl rand -base64 32)

# Deploy everything (App Service + Static Web App + PostgreSQL + KV access policy)
az deployment group create \
  --resource-group $RG \
  --template-file infra/main.bicep \
  --parameters infra/main.bicepparam \
  --parameters dbAdminPassword="$DB_PASS" \
  --query "properties.outputs"

# Save the outputs — you'll need them:
# - apiAppUrl
# - staticWebAppUrl
# - staticWebAppDeploymentToken  ← add to GitHub secrets
# - pgServerFqdn                 ← use in DATABASE_URL above
```

> After getting `pgServerFqdn`, go back and update the `database-url` secret in Key Vault (Step 2).

---

## Step 4 — Run database migrations

```bash
# From repo root, with DATABASE_URL set locally:
export DATABASE_URL="postgresql://megamartadmin:YOUR_PASS@<pgServerFqdn>:5432/megamart?sslmode=require"

pnpm --filter @megamart/db prisma migrate deploy
pnpm --filter @megamart/db db:seed
```

---

## Step 5 — Add GitHub Actions secrets

In your GitHub repo → Settings → Secrets and variables → Actions, add:

| Secret name | Value |
|-------------|-------|
| `AZURE_CREDENTIALS` | Output of `az ad sp create-for-rbac` (see below) |
| `AZURE_RESOURCE_GROUP` | `megamart-rg-dev` |
| `API_APP_NAME` | `megamart-dev-api` |
| `STATIC_WEB_APP_TOKEN` | Value of `staticWebAppDeploymentToken` from Step 3 |
| `DATABASE_URL` | Full PostgreSQL connection string (for migrate step) |

```bash
# Create service principal for GitHub Actions
az ad sp create-for-rbac \
  --name "megamart-github-actions" \
  --role contributor \
  --scopes /subscriptions/$(az account show --query id -o tsv)/resourceGroups/$RG \
  --sdk-auth
# Copy the full JSON output as AZURE_CREDENTIALS
```

---

## Step 6 — Push to main to trigger deployments

```bash
git push origin main
```

GitHub Actions will:
1. Build and deploy the NestJS API to App Service
2. Build and deploy the Vite frontend to Static Web Apps

Both workflows are path-filtered — only triggers on changes in the relevant `apps/` directory.

---

## Updating secrets (Key Vault rotation)

```bash
az keyvault secret set \
  --vault-name $KV \
  --name "jwt-secret" \
  --value "$(openssl rand -base64 48)"

# Restart the API to pick up the new secret immediately
az webapp restart --name megamart-dev-api --resource-group $RG
```

The API uses `packages/auth`'s in-process secret cache which flushes on startup, so a restart is sufficient.
