'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { adminToken, configured, supabase } from '@/lib/supabase';
import { publications } from '@/lib/supabase';
import { imageFiles } from '@/lib/site-content';
import { validMediaPath } from '@/lib/media-validation';
import { validId } from '@/lib/devotional-validation';
import { createPostSlug } from '@/lib/post-slug';

export async function login(form: FormData) {
  if (!configured) redirect('/admin?error=unconfigured');
  const email = String(form.get('email') || '').trim();
  const password = String(form.get('password') || '');
  if (!email || !password || email.length > 254 || password.length > 1024) redirect('/admin?error=login');
  const response = await supabase('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email, password }) });
  if (!response.ok) redirect('/admin?error=login');
  const session = await response.json();
  const role = await supabase('/rest/v1/rpc/is_content_admin', { method: 'POST', body: '{}' }, session.access_token);
  if (!role.ok || await role.json() !== true) redirect('/admin?error=login');
  (await cookies()).set('lwi_access_token', session.access_token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: Math.min(Number(session.expires_in) || 3600, 3600) });
  redirect('/admin');
}

export async function logout() {
  (await cookies()).delete('lwi_access_token');
  redirect('/admin');
}

export async function savePublication(form: FormData) {
  const token = await adminToken(); if (!token) redirect('/admin');
  const id=String(form.get('id')||''); const title=String(form.get('title')||'').trim(); const kind=String(form.get('kind')||''); const body=String(form.get('body')||'').trim(); const image_path=String(form.get('image_path')||'');
  if ((id && !validId(id)) || !title || title.length>200 || !['article','devotional','news'].includes(kind) || !body || body.length>100000 || (image_path && !validMediaPath(image_path))) redirect('/admin?error=validation');
  const existing=id ? (await publications(token)).find(p=>p.id===id) : null; if(id && !existing) redirect('/admin?error=save');
  if(image_path && image_path!==existing?.image_path && !(await imageFiles(token)).some(f=>f.name===image_path)) redirect('/admin?error=validation');
  const now=new Date().toISOString();
  const payload={title,kind,body,excerpt:existing?.excerpt || body.slice(0,250),...(image_path || existing?.image_path?{image_path:image_path||null}:{}),updated_at:now,...(!id?{slug:createPostSlug(title),status:'published',published_at:now}:form.get('publish_now')==='1'?{status:'published',published_at:now}:{})};
  const response=await supabase(`/rest/v1/publications${id?`?id=eq.${id}`:''}`,{method:id?'PATCH':'POST',body:JSON.stringify(payload),headers:{Prefer:'return=minimal'}},token);
  if(!response.ok) { const problem=await response.json().catch(()=>null); redirect(`/admin?error=${problem?.code==='PGRST204' || problem?.code==='42703'?'setup':'save'}`); }
  revalidatePath('/articles'); revalidatePath('/'); redirect('/admin?saved=1');
}
