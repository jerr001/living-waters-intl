import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { validMediaPath } from '@/lib/media-validation';
export async function GET(request: NextRequest) {
 const path = request.nextUrl.searchParams.get('path') || ''; if (!validMediaPath(path)) return new NextResponse(null,{status:404});
 try {
  const response = await supabase(`/storage/v1/object/sign/ministry-media/${encodeURIComponent(path)}`, {method:'POST',body:JSON.stringify({expiresIn:60})});
  if (!response.ok) return new NextResponse(null,{status:404});
  const result = await response.json(); const signed = result.signedURL;
  if (typeof signed !== 'string' || !signed.startsWith('/object/sign/ministry-media/')) return new NextResponse(null,{status:404});
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/,''); if (!base) return new NextResponse(null,{status:404});
  return NextResponse.redirect(`${base}/storage/v1${signed}`, {status:302,headers:{'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}});
 } catch { return new NextResponse(null,{status:404}); }
}
