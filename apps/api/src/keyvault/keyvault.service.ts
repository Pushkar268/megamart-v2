import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { DefaultAzureCredential } from '@azure/identity';
import { SecretClient } from '@azure/keyvault-secrets';

/**
 * KeyVaultService
 *
 * Provides lazily-initialised access to Azure Key Vault secrets.
 * - Production: uses DefaultAzureCredential (Managed Identity on App Service)
 * - Development: falls back to environment variables when AZURE_KEY_VAULT_URL is not set
 *
 * Secrets are cached in-process for the lifetime of the request cycle.
 * Call flushCache() to force a re-fetch (e.g. after rotation).
 */
@Injectable()
export class KeyVaultService implements OnModuleInit {
  private readonly logger = new Logger(KeyVaultService.name);
  private client: SecretClient | null = null;
  private readonly cache = new Map<string, string>();

  onModuleInit() {
    const vaultUrl = process.env.AZURE_KEY_VAULT_URL;
    if (vaultUrl) {
      this.client = new SecretClient(vaultUrl, new DefaultAzureCredential());
      this.logger.log(`Key Vault client initialised → ${vaultUrl}`);
    } else {
      this.logger.warn(
        'AZURE_KEY_VAULT_URL not set — Key Vault disabled, using env var fallbacks',
      );
    }
  }

  /**
   * Get a secret by name.
   *
   * Resolution order:
   *  1. In-process cache
   *  2. Azure Key Vault (if AZURE_KEY_VAULT_URL is set)
   *  3. Environment variable matching the secret name uppercased with hyphens → underscores
   *     e.g. "jwt-secret" → process.env.JWT_SECRET
   */
  async getSecret(name: string): Promise<string> {
    if (this.cache.has(name)) {
      return this.cache.get(name)!;
    }

    if (this.client) {
      try {
        const secret = await this.client.getSecret(name);
        const value = secret.value ?? '';
        this.cache.set(name, value);
        return value;
      } catch (err) {
        this.logger.error(`Failed to fetch secret "${name}" from Key Vault: ${err}`);
        // Fall through to env var fallback
      }
    }

    // Env var fallback: "jwt-secret" → JWT_SECRET
    const envKey = name.toUpperCase().replace(/-/g, '_');
    const envVal = process.env[envKey];
    if (envVal) {
      this.logger.warn(`Using env var fallback for "${name}" (${envKey})`);
      this.cache.set(name, envVal);
      return envVal;
    }

    throw new Error(
      `Secret "${name}" not found in Key Vault or environment. ` +
        `Set AZURE_KEY_VAULT_URL for production or ${envKey} for local dev.`,
    );
  }

  /** Flush the cache — useful after secret rotation without restart */
  flushCache(name?: string) {
    if (name) {
      this.cache.delete(name);
    } else {
      this.cache.clear();
    }
  }
}
