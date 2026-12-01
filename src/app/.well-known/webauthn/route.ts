import { NextResponse } from 'next/server';
import { getServerConfig } from '@/config/server';

/**
 * WebAuthn Related Origin Requests manifest, letting auth.karasu256.com use
 * passkeys registered under this host's RP ID.
 *
 * GET /.well-known/webauthn
 */
export function GET() {
  const webauthn = getServerConfig().webauthn;
  if (!webauthn) return NextResponse.json({ error: 'webauthn_not_configured' }, { status: 503 });
  return NextResponse.json({ origins: webauthn.expectedOrigins });
}
