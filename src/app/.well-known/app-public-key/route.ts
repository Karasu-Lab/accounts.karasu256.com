import { createPrivateKey, createPublicKey } from 'node:crypto';
import { NextResponse } from 'next/server';
import { getServerConfig } from '@/config/server';

export function GET() {
  const { id: appId, privateKey: keyMaterial } = getServerConfig().appKey;

  const privateKey = createPrivateKey({ key: Buffer.from(keyMaterial, 'base64'), format: 'der', type: 'pkcs8' });
  const publicKey = createPublicKey(privateKey).export({ format: 'der', type: 'spki' });
  return NextResponse.json({ appId, publicKey: Buffer.from(publicKey).toString('base64') });
}
