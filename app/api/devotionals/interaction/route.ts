import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { validId, validComment } from '@/lib/devotional-validation';

export async function POST(request: NextRequest) {
  if (request.headers.get('origin') !== request.nextUrl.origin) return NextResponse.json({ error: 'Invalid request.' }, { status: 403 });
  const length = Number(request.headers.get('content-length') || 0);
  if (length > 5000) return NextResponse.json({ error: 'Request is too large.' }, { status: 413 });
  let input: Record<string, unknown>;
  try {
    const body = await request.text();
    if (body.length > 5000) return NextResponse.json({ error: 'Request is too large.' }, { status: 413 });
    input = JSON.parse(body);
  } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }); }
  if (!input || !validId(input.publicationId) || !validId(input.visitorId) || !['read','like','comment'].includes(String(input.action))) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  const publicationId = input.publicationId;
  const params = { p_publication: publicationId, p_visitor: input.visitorId };
  try {
    if (input.action === 'read') {
      const [state, comments] = await Promise.all([
        supabase('/rest/v1/rpc/devotional_like_state', { method: 'POST', body: JSON.stringify(params) }),
        supabase(`/rest/v1/devotional_comments?select=id,author_name,body,created_at&publication_id=eq.${publicationId}&order=created_at.desc&limit=50`),
      ]);
      if (!state.ok || !comments.ok) throw new Error('Unavailable');
      return NextResponse.json({ ...(await state.json()), comments: await comments.json() }, { headers: { 'Cache-Control': 'no-store' } });
    }
    if (input.action === 'like') {
      if (typeof input.liked !== 'boolean') return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
      const response = await supabase('/rest/v1/rpc/devotional_set_like', { method: 'POST', body: JSON.stringify({ ...params, p_liked: input.liked }) });
      if (!response.ok) return NextResponse.json({ error: 'Unable to update your like. Please try again later.' }, { status: 429 });
      return NextResponse.json(await response.json(), { headers: { 'Cache-Control': 'no-store' } });
    }
    if (!validComment(input.name, input.body)) return NextResponse.json({ error: 'Enter a name and comment within the stated limits.' }, { status: 400 });
    const response = await supabase('/rest/v1/rpc/devotional_submit_comment', { method: 'POST', body: JSON.stringify({ ...params, p_author: (input.name as string).trim(), p_body: (input.body as string).trim() }) });
    if (!response.ok) return NextResponse.json({ error: 'Unable to send your comment. Please try again later.' }, { status: 429 });
    return NextResponse.json({ submitted: true }, { headers: { 'Cache-Control': 'no-store' } });
  } catch { return NextResponse.json({ error: 'Comments and likes are temporarily unavailable.' }, { status: 503 }); }
}
