'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { adminToken, supabase } from '@/lib/supabase';
import { imageFiles } from '@/lib/site-content';
import { validMediaPath } from '@/lib/media-validation';
import { validId } from '@/lib/devotional-validation';
import { createPostSlug } from '@/lib/post-slug';
export async function saveEvent(form:FormData) {
 const token=await adminToken(); if (!token) redirect('/admin');
 const id=String(form.get('id')||''); const title=String(form.get('title')||'').trim(); const caption=String(form.get('caption')||'').trim(); const image_path=String(form.get('image_path')||'');
 if ((id && !validId(id)) || !title || title.length>200 || !caption || caption.length>1000 || !validMediaPath(image_path)) redirect('/admin/events?error=validation');
 let existing:{image_path?:string|null;status?:string;description?:string;image_caption?:string}|null=null;
 if (id) { const response=await supabase(`/rest/v1/events?select=id,image_path,status,description,image_caption&id=eq.${id}&limit=1`,{},token); if (!response.ok) redirect('/admin/events?error=save'); const rows=await response.json(); existing=rows[0]||null; if (!existing) redirect('/admin/events?error=save'); }
 if (image_path!==existing?.image_path && !(await imageFiles(token)).some(file=>file.name===image_path)) redirect('/admin/events?error=validation');
 const now=new Date().toISOString();
 const payload={title,image_path,image_alt:title,image_caption:caption,updated_at:now,...(existing && existing.description===existing.image_caption ? {description:caption} : {}),...(!id ? {description:caption,slug:createPostSlug(title),starts_at:null,ends_at:null,venue:'',time_zone:'UTC',status:'published',published_at:now,registration_enabled:false} : form.get('publish_now')==='1' ? {status:'published',published_at:now} : {})};
 const response=await supabase(`/rest/v1/events${id ? `?id=eq.${id}` : ''}`,{method:id?'PATCH':'POST',body:JSON.stringify(payload),headers:{Prefer:'return=minimal'}},token);
 if (!response.ok) { const problem=await response.json().catch(()=>null); redirect(`/admin/events?error=${problem?.code==='23502' || problem?.code==='PGRST204' ? 'setup' : 'save'}`); }
 revalidatePath('/'); revalidatePath('/events'); redirect('/admin/events?saved=1');
}
