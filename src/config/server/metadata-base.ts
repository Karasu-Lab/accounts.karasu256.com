import { z } from 'zod';

const metadataEnvSchema = z.object({ APP_URL: z.url().optional().catch(undefined) });

export function getMetadataBase(): URL | undefined {
  const { APP_URL } = metadataEnvSchema.parse(process.env);
  return APP_URL ? new URL(APP_URL) : undefined;
}
