import { NextResponse } from 'next/server';
import { api } from '@/lib/api-client';
import { handleApiError, normalizeApiError } from '@/lib/api-error';
import { withRouteCache } from '@/lib/route-cache';
import { hasFeature } from '@/lib/features';

export async function GET() {
  if (!hasFeature('fellowship')) return NextResponse.json({ message: 'Not found' }, { status: 404 });

  try {
    const data = await withRouteCache('fellowship', 5 * 60_000, async () => (await api.get('/fellowship/get')).data);
    return NextResponse.json(data);
  } catch (error) {
    return handleApiError(normalizeApiError(error));
  }
}
