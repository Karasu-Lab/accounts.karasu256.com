import { z } from 'zod';
import { clientConfigSchema, type ClientConfig } from '@/config/client';

export const dynamic = 'force-dynamic';

/** The environment variables that are safe to expose to the browser. Nothing else is read here. */
const publicEnvSchema = z.object({
  AUTH_API_URL: z.url(),
  AUTH_URL: z.url(),
  SIGN_OUT_URL: z.url().optional(),
  ROOT_APP_URL: z.url(),
  CDN_URL: z.url(),
  MC_AUTH_URL: z.url().optional(),
  FEATURE_FLAGS_API_URL: z.url().optional(),
  FEATURE_FLAGS_ORIGIN: z.url().optional(),
});

/** GET /api/config/client — the only public API through which the browser receives configuration. */
export function GET(): Response {
  const parsed = publicEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const names = [...new Set(parsed.error.issues.map((issue) => String(issue.path[0])))];
    return Response.json({ error: 'client_config_invalid', variables: names }, { status: 500 });
  }
  const env = parsed.data;
  const config: ClientConfig = clientConfigSchema.parse({
    authApiUrl: env.AUTH_API_URL,
    authUrl: env.AUTH_URL,
    signOutUrl: env.SIGN_OUT_URL ?? new URL('/sign-out', env.AUTH_URL).toString(),
    rootAppUrl: env.ROOT_APP_URL,
    cdnUrl: env.CDN_URL,
    mcAuthUrl: env.MC_AUTH_URL,
    featureFlagsApiUrl: env.FEATURE_FLAGS_API_URL,
    featureFlagsOrigin: env.FEATURE_FLAGS_ORIGIN,
  });
  return Response.json(config);
}
