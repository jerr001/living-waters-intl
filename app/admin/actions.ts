'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { adminToken, configured, supabase } from '@/lib/supabase';
import { parseUtcDateTime } from '@/lib/dates';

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
  const token = await adminToken();
  if (!token) redirect('/admin');
  const id = String(form.get('id') || '');
  const title = String(form.get('title') || '').trim();
  const slug = String(form.get('slug') || '').trim();
  const kind = String(form.get('kind') || '');
  const status = String(form.get('status') || '');
  const excerpt = String(form.get('excerpt') || '').trim();
  const body = String(form.get('body') || '').trim();
  const date = String(form.get('published_at') || '').trim();
  const publicationTime = date ? parseUtcDateTime(date) : null;
  if (!title || title.length > 200 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 120 || !['article','devotional','news'].includes(kind) || !['draft','scheduled','published','archived'].includes(status) || excerpt.length > 1000 || body.length > 100000 || (id && !/^[0-9a-f-]{36}$/i.test(id)) || (date && !publicationTime) || (['published','scheduled'].includes(status) && !publicationTime)) redirect('/admin?error=validation');
  const payload = { title, slug, kind, status, excerpt, body, published_at: publicationTime, updated_at: new Date().toISOString() };
  const response = await supabase(`/rest/v1/publications${id ? `?id=eq.${encodeURIComponent(id)}` : ''}`, { method: id ? 'PATCH' : 'POST', body: JSON.stringify(payload), headers: { Prefer: 'return=minimal' } }, token);
  if (!response.ok) redirect('/admin?error=save');
  revalidatePath('/articles');
  revalidatePath('/');
  redirect('/admin?saved=1');
}
