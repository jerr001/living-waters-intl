import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { validRegistration } from '@/lib/event-registration';

export async function POST(request: NextRequest) {
  if (request.headers.get('origin') !== request.nextUrl.origin) return NextResponse.json({ error:'Invalid request.' }, { status:403 });
  if (Number(request.headers.get('content-length') || 0) > 4096) return NextResponse.json({ error:'Request is too large.' }, { status:413 });
  let input: {eventId?:unknown;visitorId?:unknown;name?:unknown;email?:unknown;consent?:unknown};
  try { const text=await request.text(); if (text.length>4096) return NextResponse.json({error:'Request is too large.'},{status:413}); input=JSON.parse(text); }
  catch { return NextResponse.json({error:'Invalid request.'},{status:400}); }
  if (!validRegistration(input)) return NextResponse.json({error:'Enter your name, a valid email address and your consent.'},{status:400});
  try {
    const response=await supabase('/rest/v1/rpc/register_for_event',{method:'POST',body:JSON.stringify({p_event:input.eventId,p_visitor:input.visitorId,p_name:(input.name as string).trim(),p_email:(input.email as string).trim(),p_consent:true})});
    if (!response.ok) return NextResponse.json({error:'Registration could not be completed. It may be closed or full, or this email may already be registered. Please contact the ministry if you need help.'},{status:400});
    return NextResponse.json({registered:true},{headers:{'Cache-Control':'no-store'}});
  } catch { return NextResponse.json({error:'Registration is temporarily unavailable. Please try again later.'},{status:503}); }
}
