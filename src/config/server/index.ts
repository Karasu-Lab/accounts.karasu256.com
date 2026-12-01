import 'server-only';
import type { z } from 'zod';
import {
  apiEnvSchema,
  appKeyEnvSchema,
  authEnvSchema,
  cdnEnvSchema,
  internalEnvSchema,
  minecraftEnvSchema,
  trustedOriginsEnvSchema,
  webauthnEnvSchema,
} from './schema';

/**
 * Parses one section of the environment. A section is validated only when it
 * is read, so a missing variable of one feature never breaks the routes and
 * the proxy that do not use it. The error names every variable that is wrong.
 */
function parseSection<Schema extends z.ZodType>(section: string, schema: Schema): z.output<Schema> {
  const result = schema.safeParse(process.env);
  if (result.success) return result.data;
  const problems = result.error.issues.map((issue) => `${issue.path.join('.') || '(value)'}: ${issue.message}`);
  throw new Error(`Invalid server configuration for ${section}: ${problems.join('; ')}`);
}

/**
 * The single source of truth for server-side configuration. Server code reads
 * environment variables only through this function, never from `process.env`.
 * Each property validates its own section of the environment when it is read.
 */
export function getServerConfig() {
  return {
    /** Sign-in and auth API origins, and the session cookie prefix. */
    get auth() {
      const env = parseSection('auth', authEnvSchema);
      return { url: env.AUTH_URL, apiUrl: env.AUTH_API_URL, appEnv: env.APP_ENV };
    },
    get api() {
      return { url: parseSection('api', apiEnvSchema).API_URL };
    },
    /** The app identity that signs requests to api.karasu256.com. */
    get appKey() {
      const env = parseSection('appKey', appKeyEnvSchema);
      return { id: env.APP_ID, privateKey: env.APP_PRIVATE_KEY };
    },
    get internal() {
      return { apiSecret: parseSection('internal', internalEnvSchema).INTERNAL_API_SECRET };
    },
    get cdn() {
      return { url: parseSection('cdn', cdnEnvSchema).CDN_URL };
    },
    get minecraft() {
      return { authAddress: parseSection('minecraft', minecraftEnvSchema).MC_AUTH_ADDRESS };
    },
    /** `null` when WebAuthn related origins are not configured. */
    get webauthn() {
      const configured = ['WEBAUTHN_RP_ID', 'WEBAUTHN_RP_NAME', 'WEBAUTHN_EXPECTED_ORIGINS'].some((name) => process.env[name]);
      if (!configured) return null;
      const env = parseSection('webauthn', webauthnEnvSchema);
      return { rpId: env.WEBAUTHN_RP_ID, rpName: env.WEBAUTHN_RP_NAME, expectedOrigins: env.WEBAUTHN_EXPECTED_ORIGINS };
    },
    get trustedOrigins() {
      return parseSection('trustedOrigins', trustedOriginsEnvSchema).TRUSTED_ORIGINS;
    },
  };
}

export type ServerConfig = ReturnType<typeof getServerConfig>;
