import { z } from 'zod';
import { buildUriWithNext } from '@karasu-lab/utils/uri';

/**
 * The configuration `GET /api/config/client` hands to the browser.
 *
 * Optional entries belong to features that only some environments use
 * (Minecraft linking, feature flags); a missing value disables the
 * feature instead of failing the whole app.
 */
export const clientConfigSchema = z.object({
  authApiUrl: z.url(),
  authUrl: z.url(),
  signOutUrl: z.url(),
  rootAppUrl: z.url(),
  cdnUrl: z.url(),
  mcAuthUrl: z.url().optional(),
  featureFlagsApiUrl: z.url().optional(),
  featureFlagsOrigin: z.url().optional(),
});

export type ClientConfig = z.infer<typeof clientConfigSchema>;

/** Builds the sign-in page URL that returns to `next` after signing in. */
export function buildSignInUrl(authUrl: string, next: string): string {
  return buildUriWithNext(new URL('/sign-in', authUrl).toString(), next);
}
