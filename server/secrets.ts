import { SecretsManagerClient, GetSecretValueCommand } from "@aws-sdk/client-secrets-manager";
 
const client = new SecretsManagerClient({ region: process.env.AWS_REGION || "ap-south-1" });
let secrets: any = null;
 
export async function initializeSecrets(): Promise<void> {
  try {
    const secretName = process.env.SECRETS_NAME || "visitor-management-secrets";
    console.log(`[Secrets] Loading: ${secretName}`);
   
    const response = await client.send(new GetSecretValueCommand({ SecretId: secretName }));
    secrets = JSON.parse(response.SecretString!);
    console.log("[Secrets] Loaded successfully");
  } catch (error: any) {
    console.error("[Secrets] Failed to load:", {
      message: error.message,
      code: error.name,
      region: process.env.AWS_REGION,
      secretName: process.env.SECRETS_NAME
    });
   
    // Don't throw - use fallback for local development
    if (process.env.NODE_ENV === 'development') {
      console.log('[Secrets] Using fallback for development');
      secrets = {};
      return;
    }
    throw error;
  }
}
 
export function getSecret(key: string): string {
  if (!secrets) throw new Error("Secrets not initialized");
  if (!secrets[key]) {
    console.error(`[Secrets] Missing key: ${key}. Available keys:`, Object.keys(secrets));
    throw new Error(`Secret '${key}' not found`);
  }
  return secrets[key];
}