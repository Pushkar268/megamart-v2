/**
 * keyvault.ts
 * Lazy-loading singleton for Azure Key Vault secrets.
 * Secrets are fetched once and cached in memory for the process lifetime.
 * In production the app identity (Managed Identity) is used automatically;
 * locally, set AZURE_CLIENT_ID / AZURE_CLIENT_SECRET / AZURE_TENANT_ID.
 */

import { DefaultAzureCredential } from "@azure/identity";
import { SecretClient } from "@azure/keyvault-secrets";

let client: SecretClient | null = null;
const cache = new Map<string, string>();

function getClient(): SecretClient {
  if (client) return client;

  const vaultUrl = process.env.AZURE_KEY_VAULT_URL;
  if (!vaultUrl) {
    throw new Error(
      "AZURE_KEY_VAULT_URL is not set. Configure it in your .env file."
    );
  }

  client = new SecretClient(vaultUrl, new DefaultAzureCredential());
  return client;
}

/**
 * Retrieve a secret from Azure Key Vault.
 * Results are cached per process — suitable for secrets that rotate only on
 * deploy (JWT signing keys, DB passwords, etc.).
 */
export async function getSecret(name: string): Promise<string> {
  if (cache.has(name)) return cache.get(name)!;

  const kv = getClient();
  const secret = await kv.getSecret(name);

  if (!secret.value) {
    throw new Error(`Key Vault secret "${name}" is empty or disabled.`);
  }

  cache.set(name, secret.value);
  return secret.value;
}

/** Flush the in-process secret cache (useful for rotation without restart). */
export function flushSecretCache() {
  cache.clear();
}
