'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { adminToken, supabase } from '@/lib/supabase';

export async function saveEvent(form: FormData) {
  const token = await adminToken();
  if (!token) redirect('/admin');
  const id = String(form.get('id') || '');
  const title = String(form.get('title') || '').trim();
  const slug = String(form.get('slug') || '').trim();
  const description = String(form.get('description') || '').trim();
  const venue = String(form.get('venue') || '').trim();
  const time_zone = String(form.get('time_zone') || 'UTC').trim();
  const status = String(form.get('status') || '');
  const start = String(form.get('starts_at') || '');
  const end = String(form.get('ends_at') || '');
  const publish = String(form.get('published_at') || '');
  let validZone = true;
  try { new Intl.DateTimeFormat('en', { timeZone: time_zone }); } catch { validZone = false; }
  const validId = !id || /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  const utc = (value: string) => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) ? Date.parse(`${value}:00Z`) : NaN;
  const startsAt = utc(start), endsAt = utc(end), publishedAt = publish ? utc(publish) : null;
  if (!validId || !title || title.length > 200 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 120 || description.length > 20000 || venue.length > 500 || !validZone || !['draft','scheduled','published','archived'].includes(status) || !Number.isFinite(startsAt) || !Number.isFinite(endsAt) || endsAt <= startsAt || (publish && !Number.isFinite(publishedAt)) || (['published','scheduled'].includes(status) && publishedAt === null)) redirect('/admin/events?error=validation');
  const payload = { title, slug, description, venue, time_zone, status, starts_at: new Date(startsAt).toISOString(), ends_at: new Date(endsAt).toISOString(), published_at: publishedAt === null ? null : new Date(publishedAt).toISOString(), updated_at: new Date().toISOString() };
  const response = await supabase(`/rest/v1/events${id ? `?id=eq.${id}` : ''}`, { method: id ? 'PATCH' : 'POST', body: JSON.stringify(payload), headers: { Prefer: 'return=minimal' } }, token);
  if (!response.ok) redirect('/admin/events?error=save');
  revalidatePath('/'); revalidatePath('/events');
  redirect('/admin/events?saved=1');
}
