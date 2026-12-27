import 'server-only';
import { configured, supabase } from './supabase';

export type MinistryEvent = { id: string; slug: string; title: string; description: string; venue: string; starts_at: string | null; ends_at: string | null; time_zone: string; status: 'draft' | 'scheduled' | 'published' | 'archived'; published_at: string | null; image_path?: string | null; image_alt?: string; image_caption?: string; registration_enabled?: boolean; registration_capacity?: number | null; registration_deadline?: string | null };
const fields = 'id,slug,title,description,venue,starts_at,ends_at,time_zone,status,published_at';

export async function listEvents(options: { token?: string; upcoming?: boolean; past?: boolean; newest?: boolean; limit?: number } = {}): Promise<MinistryEvent[]> {
  if (!configured) return [];
  const params = new URLSearchParams({ select: fields, order: options.newest ? 'created_at.desc' : options.past ? 'starts_at.desc' : 'starts_at.asc', limit: String(options.limit ?? 100) });
  if (options.upcoming) params.set('ends_at', `gte.${new Date().toISOString()}`);
  if (options.past) params.set('ends_at', `lt.${new Date().toISOString()}`);
  params.set('select', fields + ',image_path,image_alt,image_caption,registration_enabled,registration_capacity,registration_deadline');
  let response = await supabase(`/rest/v1/events?${params}`, {}, options.token);
  if (!response.ok) { params.set('select', fields + ',image_path,image_alt,image_caption'); response = await supabase(`/rest/v1/events?${params}`, {}, options.token); }
  if (!response.ok) { params.set('select', fields); response = await supabase(`/rest/v1/events?${params}`, {}, options.token); }
  if (!response.ok) throw new Error('Unable to load events');
  return response.json();
}

export async function eventBySlug(slug: string): Promise<MinistryEvent | null> {
  if (!configured || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null;
  const params = new URLSearchParams({ select: fields, slug: `eq.${slug}`, limit: '1' });
  params.set('select', fields + ',image_path,image_alt,image_caption,registration_enabled,registration_capacity,registration_deadline');
  let response = await supabase(`/rest/v1/events?${params}`);
  if (!response.ok) { params.set('select', fields + ',image_path,image_alt,image_caption'); response = await supabase(`/rest/v1/events?${params}`); }
  if (!response.ok) { params.set('select', fields); response = await supabase(`/rest/v1/events?${params}`); }
  if (!response.ok) throw new Error('Unable to load event');
  const items: MinistryEvent[] = await response.json();
  return items[0] ?? null;
}

export function eventDate(date: string, timeZone: string) {
  try { return new Intl.DateTimeFormat('en', { dateStyle: 'full', timeStyle: 'short', timeZone }).format(new Date(date)); }
  catch { return new Intl.DateTimeFormat('en', { dateStyle: 'full', timeStyle: 'short', timeZone: 'UTC' }).format(new Date(date)); }
}
