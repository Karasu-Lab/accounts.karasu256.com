'use server';

import { getServerConfig } from '@/config/server';

export async function loadMinecraftServerAddress(): Promise<string | null> {
  return getServerConfig().minecraft.authAddress ?? null;
}
