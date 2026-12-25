import { NextRequest, NextResponse } from 'next/server';
import { adminToken, supabase } from '@/lib/supabase';
import { validMediaPath } from '@/lib/media-validation';

export async function GET(request: NextRequest) {
  const token = await adminToken();
  if (!token) return new NextResponse('Please sign in again.', { status: 401 });
  const path = request.nextUrl.searchParams.get('path');
  if (!path || !validMediaPath(path)) return new NextResponse('File not found.', { status: 404 });
  const response = await supabase(`/storage/v1/object/sign/ministry-media/${encodeURIComponent(path)}`, { method: 'POST', body: JSON.stringify({ expiresIn: 60 }) }, token);
  if (!response.ok) return new NextResponse('File unavailable.', { status: 404 });
  const result: { signedURL?: string } = await response.json();
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!baseUrl || typeof result.signedURL !== 'string' || !result.signedURL.startsWith('/object/sign/ministry-media/')) return new NextResponse('File unavailable.', { status: 404 });
  const url = new URL(`/storage/v1${result.signedURL}`, baseUrl);
  url.searchParams.set('download', path.slice(path.indexOf('--') + 2));
  const redirect = NextResponse.redirect(url, 303);
  redirect.headers.set('Cache-Control', 'private, no-store');
  redirect.headers.set('Referrer-Policy', 'no-referrer');
  redirect.headers.set('X-Robots-Tag', 'noindex');
  return redirect;
}
