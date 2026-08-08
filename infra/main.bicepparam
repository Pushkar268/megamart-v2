using './main.bicep'

param environment = 'dev'
param appName = 'megamart'
param dbAdminUser = 'megamartadmin'
param dbAdminPassword = readEnvironmentVariable('DB_ADMIN_PASSWORD')
param keyVaultName = 'kv-megamart-dev'   // Change to your Key Vault name
