import type { SignedAuthRequest, SignedAuthRequestOptions } from '@karasu-lab/types/server';
import { signRequest } from '@karasu-lab/utils/server';
import { getServerConfig } from '@/config/server';

export type { SignedAuthRequest, SignedAuthRequestOptions };

export function authUrl(path: string): string {
  return `${getServerConfig().auth.apiUrl}${path}`;
}

export function buildSignedAuthRequest(path: string, options: SignedAuthRequestOptions = {}): SignedAuthRequest {
  const secret = getServerConfig().internal.apiSecret;

  const method = options.method ?? 'GET';
  const url = authUrl(path);

  return {
    method,
    url,
    body: options.body,
    headers: {
      ...(options.body !== undefined ? { 'content-type': 'application/json' } : {}),
      ...(options.cookie ? { cookie: options.cookie } : {}),
      ...(options.origin ? { origin: options.origin } : {}),
      ...signRequest({ secret, method, url, body: options.body, timestamp: options.timestamp }),
    },
  };
}

export function sendSignedAuthRequest(request: SignedAuthRequest): Promise<Response> {
  return fetch(request.url, { method: request.method, headers: request.headers, body: request.body, cache: 'no-store' });
}

export function authFetch(path: string, request: Request, options: Pick<SignedAuthRequestOptions, 'method' | 'body'> = {}): Promise<Response> {
  return sendSignedAuthRequest(
    buildSignedAuthRequest(path, { ...options, cookie: request.headers.get('cookie'), origin: new URL(request.url).origin })
  );
}
