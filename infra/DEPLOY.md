# Megamart POS — Azure Deployment Guide

## Prerequisites

- Azure CLI: `az --version` (≥ 2.60)
- Azure subscription with Contributor access
- GitHub repo: https://github.com/Pushkar268/megamart-v2

---

## Step 1 — Create Resource Group & Key Vault

```bash
RESOURCE_GROUP="rg-megamart-dev"
LOCATION="eastus"        # or centralindia, southeastasia — pick closest
KEY_VAULT="kv-megamart-dev"

az group create --name $RESOURCE_GROUP --location $LOCATION

az keyvault create \
  --name $KEY_VAULT \
  --resource-group $RESOURCE_GROUP \
  --location $LOCATION \
  --sku standard
```

---

## Step 2 — Add secrets to Key Vault

```bash
# JWT signing key (generate a strong random string)
JWT_SECRET=$(openssl rand -hex 32)
az keyvault secret set \
  --vault-name $KEY_VAULT \
  --name megamart-jwt-secret \
  --value "$JWT_SECRET"

# Database URL (fill in after Step 3)
# az keyvault secret set \
#   --vault-name $KEY_VAULT \
#   --name megamart-db-url \
#   --value "postgresql://megamartadmin:<password>@psql-megamart-dev.postgres.database.azure.com/megamartdb?sslmode=require"
```

---

## Step 3 — Provision infrastructure (Bicep)

```bash
# Set a strong DB password
export DB_ADMIN_PASSWORD="<YourStr0ngP@ssword>"

az deployment group create \
  --resource-group $RESOURCE_GROUP \
  --template-file infra/main.bicep \
  --parameters infra/main.bicepparam \
  --parameters dbAdminPassword=$DB_ADMIN_PASSWORD
```

This creates:
- App Service Plan (B1 Linux)
- `app-web-megamart-dev` — Next.js
- `app-api-megamart-dev` — Fastify (with System-Assigned Managed Identity)
- `psql-megamart-dev` — PostgreSQL Flexible Server

After it completes, note the `dbHost` output and add the DB URL secret from Step 2.

---

## Step 4 — Run database migrations

```bash
# From your local machine with DATABASE_URL set
DATABASE_URL="postgresql://megamartadmin:$DB_ADMIN_PASSWORD@<dbHost>/megamartdb?sslmode=require"
pnpm db:migrate
pnpm db:seed   # optional: loads sample products
```

---

## Step 5 — Add GitHub Secrets

Go to: **GitHub → Settings → Secrets and variables → Actions**

| Secret name | Where to get it |
|---|---|
| `AZURE_WEBAPP_PUBLISH_PROFILE_WEB` | Azure Portal → `app-web-megamart-dev` → Get publish profile |
| `AZURE_WEBAPP_PUBLISH_PROFILE_API` | Azure Portal → `app-api-megamart-dev` → Get publish profile |
| `NEXT_PUBLIC_API_URL` | `https://app-api-megamart-dev.azurewebsites.net` |

---

## Step 6 — Push to main

```bash
git add .
git commit -m "chore: add monorepo scaffold + CI/CD"
git push origin main
```

Both GitHub Actions workflows trigger automatically. Monitor at:
**GitHub → Actions tab**

---

## Useful commands

```bash
# Stream live logs from API
az webapp log tail --name app-api-megamart-dev --resource-group $RESOURCE_GROUP

# Restart an app
az webapp restart --name app-api-megamart-dev --resource-group $RESOURCE_GROUP

# Scale up when traffic grows (no redeployment needed)
az appservice plan update --name plan-megamart-dev --resource-group $RESOURCE_GROUP --sku B2
```

---

## Cost estimate (dev)

| Resource | SKU | ~$/month |
|---|---|---|
| App Service Plan | B1 (covers both apps) | $13 |
| PostgreSQL | Burstable B1ms | $15 |
| Key Vault | Standard | ~$1 |
| **Total** | | **~$29** |
