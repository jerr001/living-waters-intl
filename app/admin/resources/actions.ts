"use server";
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { adminToken,supabase } from '@/lib/supabase';
import { parseUtcDateTime } from '@/lib/dates';
import { resourceFiles } from '@/lib/resources';
import { safeCheckoutUrl } from '@/lib/checkout-url';
import { youtubeVideoId } from '@/lib/youtube';
export async function saveResource(form:FormData) {
 const token=await adminToken(); if(!token) redirect('/admin');
 const kind=String(form.get('kind')||''); if(kind!=='sermon' && kind!=='book' && kind!=='image') redirect('/admin');
 const page=`/admin/resources?kind=${kind}`; const fail=()=>redirect(`${page}&error=1`);
 const id=String(form.get('id')||''); const title=String(form.get('title')||'').trim(); const slug=String(form.get('slug')||'').trim();
 const description=String(form.get('description')||'').trim(); const status=String(form.get('status')||''); const publish=String(form.get('published_at')||''); const published_at=publish ? parseUtcDateTime(publish) : null;
 const media_path=String(form.get('media_path')||''); const cover_path=String(form.get('cover_path')||''); const price_label=String(form.get('price_label')||'').trim(); const purchase_url=String(form.get('purchase_url')||'').trim(); const amazon_url=String(form.get('amazon_url')||'').trim(); const selar_url=String(form.get('selar_url')||'').trim();

 if((id && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) || !title || title.length>200 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length>120 || description.length>20000 || price_label.length>120 || ![purchase_url,amazon_url,selar_url].every(safeCheckoutUrl) || !['draft','scheduled','published','archived'].includes(status) || (publish && !published_at) || (['published','scheduled'].includes(status) && !published_at)) fail();
 const youtube_url=String(form.get('youtube_url')||'').trim();
 const youtube_video_id=youtube_url ? youtubeVideoId(youtube_url) : null;
 if (kind==='sermon' && ((youtube_url && !youtube_video_id) || (youtube_video_id && media_path))) fail();
 const files=await resourceFiles(token); const images=['image/jpeg','image/png','image/webp','image/gif']; const media=['audio/mpeg','audio/mp4','audio/wav','audio/x-wav','video/mp4'];
 if((cover_path && !files.some(f=>f.name===cover_path && images.includes(f.type))) || (kind==='sermon' && media_path && !files.some(f=>f.name===media_path && media.includes(f.type))) || (kind==='sermon' && ['published','scheduled'].includes(status) && !media_path && !youtube_video_id) || (kind==='book' && ['published','scheduled'].includes(status) && !purchase_url && !amazon_url && !selar_url) || (kind==='image' && ['published','scheduled'].includes(status) && !cover_path)) fail();
 const media_type=kind==='sermon' ? (files.find(f=>f.name===media_path)?.type || '') : '';
 const payload={...(kind==='sermon' ? {youtube_video_id} : {}),...(kind==='book' ? {amazon_url,selar_url} : {}),kind,title,slug,description,status,published_at,media_type,media_path:kind==='sermon' ? media_path || null : null,cover_path:cover_path || null,price_label:kind==='book' ? price_label : '',purchase_url:kind==='book' ? purchase_url : '',updated_at:new Date().toISOString()};
 let response=await supabase(`/rest/v1/ministry_resources${id ? `?id=eq.${id}&kind=eq.${kind}` : ''}`,{method:id?'PATCH':'POST',body:JSON.stringify(payload),headers:{Prefer:'return=minimal'}},token);
 if (!response.ok && kind==='sermon') {
  const problem=await response.clone().json().catch(()=>null);
  if (problem?.code==='PGRST204' && youtube_video_id) redirect(`${page}&error=youtube_setup`);
  if (problem?.code==='PGRST204' && !youtube_video_id) { const { youtube_video_id: _youtube, ...legacy }=payload; void _youtube; response=await supabase(`/rest/v1/ministry_resources${id ? `?id=eq.${id}&kind=eq.${kind}` : ''}`,{method:id?'PATCH':'POST',body:JSON.stringify(legacy),headers:{Prefer:'return=minimal'}},token); }
 }
 if(!response.ok && kind==='book' && !amazon_url && !selar_url) {
  const problem=await response.clone().json().catch(()=>null);
  if(problem?.code==='PGRST204') { const { amazon_url: _amazon, selar_url: _selar, ...legacy }=payload; void _amazon; void _selar; response=await supabase(`/rest/v1/ministry_resources${id ? `?id=eq.${id}&kind=eq.${kind}` : ''}`,{method:id?'PATCH':'POST',body:JSON.stringify(legacy),headers:{Prefer:'return=minimal'}},token); }
 }
 if(!response.ok) fail(); revalidatePath('/media'); revalidatePath('/bookstore'); redirect(`${page}&saved=1`);
}
