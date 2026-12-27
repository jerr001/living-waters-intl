"use server";
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { adminToken,supabase } from '@/lib/supabase';
import { resourceFiles, type Resource } from '@/lib/resources';
import { validMediaPath } from '@/lib/media-validation';
import { validId } from '@/lib/devotional-validation';
import { safeCheckoutUrl } from '@/lib/checkout-url';
import { youtubeVideoId } from '@/lib/youtube';
import { createPostSlug } from '@/lib/post-slug';
export async function saveResource(form:FormData) {
 const token=await adminToken(); if(!token) redirect('/admin');
 const kind=String(form.get('kind')||''); if(kind!=='sermon' && kind!=='book' && kind!=='image') redirect('/admin');
 const page=`/admin/resources?kind=${kind}`; const fail=():never=>redirect(`${page}&error=1`);
 const id=String(form.get('id')||''); const title=String(form.get('title')||'').trim(); const description=String(form.get('description')||'').trim();
 const media_path=String(form.get('media_path')||''); const cover_path=String(form.get('cover_path')||''); const price_label=String(form.get('price_label')||'').trim(); const purchase_url=String(form.get('purchase_url')||'').trim(); const amazon_url=String(form.get('amazon_url')||'').trim(); const selar_url=String(form.get('selar_url')||'').trim();
 const youtube_url=String(form.get('youtube_url')||'').trim(); const youtube_video_id=youtube_url ? youtubeVideoId(youtube_url) : null;
 if((id && !validId(id)) || !title || title.length>200 || description.length>20000 || price_label.length>120 || ![purchase_url,amazon_url,selar_url].every(safeCheckoutUrl) || (cover_path && !validMediaPath(cover_path)) || (media_path && !validMediaPath(media_path)) || (kind==='sermon' && ((youtube_url && !youtube_video_id) || (youtube_video_id && media_path)))) fail();
 let existing:Resource|null=null;
 if(id) { const response=await supabase(`/rest/v1/ministry_resources?select=*&id=eq.${id}&kind=eq.${kind}&limit=1`,{},token); if(!response.ok) fail(); const rows:Resource[]=await response.json(); existing=rows[0]||null; if(!existing) fail(); }
 const publishing=!id || form.get('publish_now')==='1' || existing?.status==='published' || existing?.status==='scheduled';
 if(publishing && ((kind==='sermon' && !media_path && !youtube_video_id) || (kind==='book' && !purchase_url && !amazon_url && !selar_url) || (kind==='image' && !cover_path))) fail();
 const files=(cover_path && cover_path!==existing?.cover_path) || (media_path && media_path!==existing?.media_path) ? await resourceFiles(token) : [];
 const images=['image/jpeg','image/png','image/webp','image/gif']; const media=['audio/mpeg','audio/mp4','audio/wav','audio/x-wav','video/mp4'];
 if((cover_path && cover_path!==existing?.cover_path && !files.some(f=>f.name===cover_path && images.includes(f.type))) || (media_path && media_path!==existing?.media_path && !files.some(f=>f.name===media_path && media.includes(f.type)))) fail();
 const media_type=kind==='sermon' ? (media_path===existing?.media_path ? existing?.media_type || '' : files.find(f=>f.name===media_path)?.type || '') : '';
 const now=new Date().toISOString();
 const payload={kind,title,description,cover_path:cover_path||null,media_path:kind==='sermon'?media_path||null:null,media_type,...(kind==='sermon'?{youtube_video_id}:{}),price_label:kind==='book'?price_label:'',purchase_url:kind==='book'?purchase_url:'',...(kind==='book'?{amazon_url,selar_url}:{}),updated_at:now,...(!id?{slug:createPostSlug(title),status:'published',published_at:now}:form.get('publish_now')==='1'?{status:'published',published_at:now}:{})};
 const response=await supabase(`/rest/v1/ministry_resources${id?`?id=eq.${id}&kind=eq.${kind}`:''}`,{method:id?'PATCH':'POST',body:JSON.stringify(payload),headers:{Prefer:'return=minimal'}},token);
 if(!response.ok) fail(); revalidatePath('/media'); revalidatePath('/bookstore'); redirect(`${page}&saved=1`);
}
