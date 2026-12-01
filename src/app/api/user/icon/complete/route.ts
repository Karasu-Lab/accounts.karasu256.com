import { NextRequest, NextResponse } from 'next/server';
import { intentTokenBodySchema } from '@karasu-lab/types/shared';
import { getServerConfig } from '@/config/server';
import { requireSession } from '@/lib/api/require-session';
import { badRequest } from '@/lib/api/responses';
import { completeIconUpload } from '@/lib/avatar/icon';

const bodySchema = intentTokenBodySchema;

export async function POST(request: NextRequest) {
  const { user, error } = await requireSession();
  if (error) return error;

  const parsed = bodySchema.safeParse(await request.json());
  if (!parsed.success) return badRequest();

  const result = await completeIconUpload(user.id, parsed.data.intent, getServerConfig().cdn.url);
  if (!result.ok) {
    if (result.error === 'invalid_intent') return badRequest();
    return NextResponse.json({ error: result.error }, { status: 422 });
  }

  return NextResponse.json({ photoURL: result.photoURL });
}
