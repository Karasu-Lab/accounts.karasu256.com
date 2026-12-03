import { z } from 'zod';

export const clientTypeSchema = z.enum(['web', 'device']);

export const authMethodSchema = z.enum(['none', 'client_secret_basic', 'client_secret_post', 'private_key_jwt']);

export const oauthClientFormSchema = z.object({
  name: z.string().trim(),
  description: z
    .string()
    .trim()
    .transform((value) => value || null),
  clientType: clientTypeSchema,
  publicClient: z.boolean(),
  redirectUris: z.array(z.string()),
  iconFile: z.instanceof(File).nullable(),
  scopes: z.array(z.string()),
});

export type OAuthClientFormValues = z.input<typeof oauthClientFormSchema>;

export const apiKeyFormSchema = z.object({
  name: z.string().trim(),
  permissionIds: z.array(z.string()),
});

export type ApiKeyFormValues = z.input<typeof apiKeyFormSchema>;

export const savedClientAuthSchema = z
  .object({
    clientType: clientTypeSchema,
    publicClient: z.boolean(),
    authMethod: authMethodSchema.optional(),
  })
  .transform(({ clientType, publicClient, authMethod }) => {
    const isPublic = clientType === clientTypeSchema.enum.device || publicClient;
    if (isPublic) return { isPublic, authMethod: authMethodSchema.enum.none };
    return { isPublic, authMethod: authMethod === authMethodSchema.enum.none ? authMethodSchema.enum.client_secret_basic : authMethod };
  });
