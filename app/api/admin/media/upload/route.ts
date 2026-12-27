import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { adminToken, supabase } from '@/lib/supabase';
import { safeMediaName, validMediaUpload } from '@/lib/media-validation';

export async function POST(request: NextRequest) {
  const origin = request.headers.get('origin');
  if (!origin || origin !== request.nextUrl.origin) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  const token = await adminToken();
  if (!token) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 });
  let input: { name?: unknown; type?: unknown; size?: unknown };
  try { input = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }); }
  if (!input || typeof input.name !== 'string' || typeof input.type !== 'string' || typeof input.size !== 'number' || !validMediaUpload(input.name, input.type, input.size)) return NextResponse.json({ error: 'Choose a supported file no larger than 50 MB.' }, { status: 400 });
  const filename = `${randomUUID()}--${safeMediaName(input.name)}`;
  const response = await supabase(`/storage/v1/object/upload/sign/ministry-media/${encodeURIComponent(filename)}`, { method: 'POST', body: '{}' }, token);
  if (!response.ok) return NextResponse.json({ error: 'The media library is unavailable. Confirm its setup and try again.' }, { status: 503 });
  const result: { url?: string } = await response.json();
  const uploadToken = typeof result.url === 'string' ? new URL(result.url, 'https://placeholder.invalid').searchParams.get('token') : null;
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publicKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!uploadToken || !baseUrl || !publicKey) return NextResponse.json({ error: 'Unable to prepare an upload.' }, { status: 503 });
  const uploadUrl = new URL(`/storage/v1/object/upload/sign/ministry-media/${encodeURIComponent(filename)}`, baseUrl);
  uploadUrl.searchParams.set('token', uploadToken);
  return NextResponse.json({ uploadUrl: uploadUrl.toString(), publicKey, path: filename }, { headers: { 'Cache-Control': 'private, no-store' } });
}
