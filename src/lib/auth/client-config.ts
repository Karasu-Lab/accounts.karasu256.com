import { z } from 'zod';
import { buildUriWithNext } from '@karasu-lab/utils/uri';

const clientConfigEnvSchema = z.object({
  AUTH_API_URL: z.url(),
  MC_AUTH_URL: z.url(),
  AUTH_URL: z.url(),
  SIGN_OUT_URL: z.url().default('https://auth.karasu256.com/sign-out'),
  ROOT_APP_URL: z.url(),
  CDN_URL: z.url(),
  FEATURE_FLAGS_API_URL: z.url(),
  FEATURE_FLAGS_ORIGIN: z.url(),
});

export interface ClientConfig {
  authApiUrl: string;
  mcAuthUrl: string;
  authUrl: string;
  signOutUrl: string;
  rootAppUrl: string;
  cdnUrl: string;
  featureFlagsApiUrl: string;
  featureFlagsOrigin: string;
}

export function getClientConfig(): ClientConfig {
  const env = clientConfigEnvSchema.parse(process.env);
  return {
    authApiUrl: env.AUTH_API_URL,
    mcAuthUrl: env.MC_AUTH_URL,
    authUrl: env.AUTH_URL,
    signOutUrl: env.SIGN_OUT_URL,
    rootAppUrl: env.ROOT_APP_URL,
    cdnUrl: env.CDN_URL,
    featureFlagsApiUrl: env.FEATURE_FLAGS_API_URL,
    featureFlagsOrigin: env.FEATURE_FLAGS_ORIGIN,
  };
}

export function buildSignInUrl(authUrl: string, next: string): string {
  return buildUriWithNext(new URL('/sign-in', authUrl).toString(), next);
}
