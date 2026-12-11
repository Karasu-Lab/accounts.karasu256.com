import { z } from 'zod';

const jsonList = z
  .string()
  .optional()
  .transform((raw) => (raw ? (JSON.parse(raw) as unknown) : []))
  .pipe(z.array(z.url()));

export const authEnvSchema = z.object({
  AUTH_URL: z.url(),
  AUTH_API_URL: z.url(),
  APP_ENV: z.string().min(1),
});

export const apiEnvSchema = z.object({
  API_URL: z.url(),
});

export const appKeyEnvSchema = z.object({
  APP_ID: z.string().min(1),
  APP_PRIVATE_KEY: z.string().min(1),
});

export const internalEnvSchema = z.object({
  INTERNAL_API_SECRET: z.string().min(1),
});

export const cdnEnvSchema = z.object({
  CDN_URL: z.url(),
});

export const minecraftEnvSchema = z.object({
  MC_AUTH_ADDRESS: z.string().min(1).optional().catch(undefined),
});

export const webauthnEnvSchema = z.object({
  WEBAUTHN_RP_ID: z.string().min(1),
  WEBAUTHN_RP_NAME: z.string().min(1),
  WEBAUTHN_EXPECTED_ORIGINS: jsonList.pipe(z.array(z.url()).min(1)),
});

export const trustedOriginsEnvSchema = z.object({
  TRUSTED_ORIGINS: jsonList,
});
