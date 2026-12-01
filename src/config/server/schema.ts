import { z } from 'zod';

/** Splits a comma-separated environment variable into its trimmed, non-empty entries. */
function parseList(raw: string | undefined): string[] {
  return (raw ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter((value) => value.length > 0);
}

const commaList = z
  .string()
  .optional()
  .transform(parseList)
  .pipe(z.array(z.url()));

/** Origin and cookie settings shared with api-auth.karasu256.com. */
export const authEnvSchema = z.object({
  AUTH_URL: z.url(),
  AUTH_API_URL: z.url(),
  /** Must match the session cookie prefix api-auth.karasu256.com names its cookies with. */
  APP_ENV: z.string().min(1),
});

export const apiEnvSchema = z.object({
  API_URL: z.url(),
});

/** The app's registered identity, used to sign requests to api.karasu256.com. */
export const appKeyEnvSchema = z.object({
  APP_ID: z.string().min(1),
  /** A base64-encoded PKCS#8 Ed25519 private key. */
  APP_PRIVATE_KEY: z.string().min(1),
});

export const internalEnvSchema = z.object({
  INTERNAL_API_SECRET: z.string().min(1),
});

export const cdnEnvSchema = z.object({
  CDN_URL: z.url(),
});

/** Only the Minecraft linking feature reads this; without it the address is simply not shown. */
export const minecraftEnvSchema = z.object({
  MC_AUTH_ADDRESS: z.string().min(1).optional().catch(undefined),
});

/** Only `/.well-known/webauthn` reads these; the feature is on when all three are set. */
export const webauthnEnvSchema = z.object({
  WEBAUTHN_RP_ID: z.string().min(1),
  WEBAUTHN_RP_NAME: z.string().min(1),
  WEBAUTHN_EXPECTED_ORIGINS: commaList.pipe(z.array(z.url()).min(1)),
});

/** Unset means no cross-origin caller is trusted. */
export const trustedOriginsEnvSchema = z.object({
  TRUSTED_ORIGINS: commaList,
});
