using './main.bicep'

// ── Override these for staging/prod ──────────────────────────────────────────
param environment = 'dev'
param appName = 'megamart'
param location = 'eastus'         // change to your preferred region

// ── Database ─────────────────────────────────────────────────────────────────
param dbAdminUser = 'megamartadmin'
// dbAdminPassword is @secure() — pass via CLI flag, never commit here:
//   az deployment group create ... --parameters dbAdminPassword=$DB_PASS

// ── Key Vault ─────────────────────────────────────────────────────────────────
// Must already exist before deploying (create manually or via az keyvault create)
param keyVaultName = 'megamart-kv-dev'
