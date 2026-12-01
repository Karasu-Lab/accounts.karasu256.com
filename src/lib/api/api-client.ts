import { getServerConfig } from '@/config/server';

function apiUrl(path: string): string {
  return `${getServerConfig().api.url}${path}`;
}

async function readJson<T>(res: Response): Promise<T> {
  if (!res.ok) throw new Error(`api.karasu256.com responded ${res.status} for ${res.url}`);
  return (await res.json()) as T;
}

export interface ApiMeta {
  apiUrl: string;
  gitBranch: string;
}

export async function getApiMeta(): Promise<ApiMeta> {
  return readJson(await fetch(apiUrl('/meta'), { cache: 'no-store' }));
}

export async function listOauthScopes(): Promise<string[]> {
  return readJson(await fetch(apiUrl('/permissions/scopes'), { cache: 'no-store' }));
}
