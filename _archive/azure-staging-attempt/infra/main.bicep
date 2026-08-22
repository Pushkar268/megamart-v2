// =============================================================================
// Megamart v2 — Azure Infrastructure
// Stack: NestJS API (App Service B1) + Vite/React (Static Web Apps) + PostgreSQL
// =============================================================================

@description('Environment suffix: dev | staging | prod')
param environment string = 'dev'

@description('Short app name used in all resource names')
param appName string = 'megamart'

@description('Azure region for all resources')
param location string = resourceGroup().location

@description('PostgreSQL administrator username')
param dbAdminUser string = 'megamartadmin'

@description('PostgreSQL administrator password — store in Key Vault, pass via pipeline')
@secure()
param dbAdminPassword string

@description('Name of the Key Vault that holds JWT_SECRET and DB credentials')
param keyVaultName string

// =============================================================================
// Derived names
// =============================================================================
var prefix = '${appName}-${environment}'
var apiAppName = '${prefix}-api'
var staticWebAppName = '${prefix}-web'
var planName = '${prefix}-plan'
var pgServerName = '${prefix}-pg'
var pgDbName = 'megamart'
var logWorkspaceName = '${prefix}-logs'

// =============================================================================
// Log Analytics workspace (used by App Service diagnostics)
// =============================================================================
resource logWorkspace 'Microsoft.OperationalInsights/workspaces@2023-09-01' = {
  name: logWorkspaceName
  location: location
  properties: {
    sku: { name: 'PerGB2018' }
    retentionInDays: 30
  }
}

// =============================================================================
// App Service Plan — B1 Linux (~$13/month)
// =============================================================================
resource appServicePlan 'Microsoft.Web/serverfarms@2023-12-01' = {
  name: planName
  location: location
  kind: 'linux'
  sku: {
    name: 'B1'
    tier: 'Basic'
  }
  properties: {
    reserved: true // required for Linux
  }
}

// =============================================================================
// NestJS API — App Service
// =============================================================================
resource apiApp 'Microsoft.Web/sites@2023-12-01' = {
  name: apiAppName
  location: location
  identity: {
    type: 'SystemAssigned' // used to access Key Vault without credentials
  }
  properties: {
    serverFarmId: appServicePlan.id
    httpsOnly: true
    siteConfig: {
      linuxFxVersion: 'NODE|20-lts'
      appCommandLine: 'node dist/main.js'
      alwaysOn: true
      ftpsState: 'Disabled'
      minTlsVersion: '1.2'
      appSettings: [
        {
          name: 'NODE_ENV'
          value: environment == 'prod' ? 'production' : 'development'
        }
        {
          name: 'PORT'
          value: '8080'
        }
        {
          name: 'WEBSITE_RUN_FROM_PACKAGE'
          value: '1'
        }
        {
          name: 'AZURE_KEY_VAULT_URL'
          value: 'https://${keyVaultName}.vault.azure.net/'
        }
        {
          name: 'DATABASE_URL'
          // Uses Key Vault reference — App Service resolves this automatically
          value: '@Microsoft.KeyVault(VaultName=${keyVaultName};SecretName=database-url)'
        }
        {
          name: 'APPLICATIONINSIGHTS_CONNECTION_STRING'
          value: appInsights.properties.ConnectionString
        }
        {
          name: 'WEB_ORIGIN'
          // Updated via deploy workflow with actual Static Web App URL
          value: 'https://${staticWebApp.properties.defaultHostname}'
        }
      ]
    }
  }
}

// =============================================================================
// Application Insights (free tier, 5 GB/month)
// =============================================================================
resource appInsights 'Microsoft.Insights/components@2020-02-02' = {
  name: '${prefix}-insights'
  location: location
  kind: 'web'
  properties: {
    Application_Type: 'web'
    WorkspaceResourceId: logWorkspace.id
  }
}

// =============================================================================
// Key Vault access policy — grant API Managed Identity GET on secrets
// =============================================================================
resource kvAccessPolicy 'Microsoft.KeyVault/vaults/accessPolicies@2023-07-01' = {
  name: '${keyVaultName}/add'
  properties: {
    accessPolicies: [
      {
        tenantId: subscription().tenantId
        objectId: apiApp.identity.principalId
        permissions: {
          secrets: [ 'get', 'list' ]
        }
      }
    ]
  }
}

// =============================================================================
// Azure Static Web Apps — Vite/React frontend (FREE tier)
// =============================================================================
resource staticWebApp 'Microsoft.Web/staticSites@2023-12-01' = {
  name: staticWebAppName
  location: location // Static Web Apps have limited region availability; bicep uses closest
  sku: {
    name: 'Free'
    tier: 'Free'
  }
  properties: {
    stagingEnvironmentPolicy: 'Enabled'
    allowConfigFileUpdates: true
    buildProperties: {
      appLocation: 'apps/web'
      outputLocation: 'dist'
      appBuildCommand: 'pnpm build'
    }
  }
}

// Static Web App app settings (environment variables available to build + runtime)
resource staticWebAppSettings 'Microsoft.Web/staticSites/config@2023-12-01' = {
  parent: staticWebApp
  name: 'appsettings'
  properties: {
    VITE_API_URL: 'https://${apiApp.properties.defaultHostName}'
  }
}

// =============================================================================
// PostgreSQL Flexible Server — Burstable B1ms (~$15/month)
// =============================================================================
resource pgServer 'Microsoft.DBforPostgreSQL/flexibleServers@2023-12-01-preview' = {
  name: pgServerName
  location: location
  sku: {
    name: 'Standard_B1ms'
    tier: 'Burstable'
  }
  properties: {
    administratorLogin: dbAdminUser
    administratorLoginPassword: dbAdminPassword
    version: '16'
    storage: {
      storageSizeGB: 32
    }
    backup: {
      backupRetentionDays: 7
      geoRedundantBackup: 'Disabled'
    }
    highAvailability: {
      mode: 'Disabled'
    }
  }
}

resource pgDatabase 'Microsoft.DBforPostgreSQL/flexibleServers/databases@2023-12-01-preview' = {
  parent: pgServer
  name: pgDbName
  properties: {
    charset: 'UTF8'
    collation: 'en_US.utf8'
  }
}

// Allow Azure services to connect (App Service → Postgres)
resource pgFirewallAzure 'Microsoft.DBforPostgreSQL/flexibleServers/firewallRules@2023-12-01-preview' = {
  parent: pgServer
  name: 'AllowAzureServices'
  properties: {
    startIpAddress: '0.0.0.0'
    endIpAddress: '0.0.0.0'
  }
}

// =============================================================================
// Outputs
// =============================================================================
output apiAppUrl string = 'https://${apiApp.properties.defaultHostName}'
output staticWebAppUrl string = 'https://${staticWebApp.properties.defaultHostname}'
output staticWebAppDeploymentToken string = staticWebApp.listSecrets().properties.apiKey
output pgServerFqdn string = pgServer.properties.fullyQualifiedDomainName
output apiAppPrincipalId string = apiApp.identity.principalId
