import 'server-only';
import { cookies } from 'next/headers';
import { supabaseHeaders } from './supabase-headers';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '');
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const configured = Boolean(url && key);

export async function supabase(path: string, options: RequestInit = {}, token?: string) {
  if (!url || !key) throw new Error('Supabase is not configured');
  const headers = supabaseHeaders(key, options.headers, token, Boolean(options.body));
  return fetch(`${url}${path}`, { ...options, headers, cache: 'no-store' });
}

export async function adminToken() {
  const token = (await cookies()).get('lwi_access_token')?.value;
  if (!token) return null;
  const userResponse = await supabase('/auth/v1/user', {}, token);
  if (!userResponse.ok) return null;
  const roleResponse = await supabase('/rest/v1/rpc/is_content_admin', { method: 'POST', body: '{}' }, token);
  if (!roleResponse.ok || await roleResponse.json() !== true) return null;
  return token;
}

export type Publication = { id: string; slug: string; kind: 'article' | 'devotional' | 'news'; title: string; excerpt: string | null; body: string | null; status: 'draft' | 'scheduled' | 'published' | 'archived'; published_at: string | null; image_path?: string | null };

export async function publications(token?: string): Promise<Publication[]> {
  if (!configured) return [];
  let response = await supabase('/rest/v1/publications?select=id,slug,kind,title,excerpt,body,status,published_at,image_path&order=published_at.desc.nullslast', {}, token);
  if (!response.ok) { const problem = await response.clone().json().catch(() => null); if (problem?.code === '42703' || problem?.code === 'PGRST204') response = await supabase('/rest/v1/publications?select=id,slug,kind,title,excerpt,body,status,published_at&order=published_at.desc.nullslast', {}, token); }
  if (!response.ok) throw new Error('Unable to load publications');
  return response.json();
}
