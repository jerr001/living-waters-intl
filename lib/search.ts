import 'server-only';
import { configured, supabase } from './supabase';

export type SearchResult = { title: string; slug: string; kind: string; description: string | null };

export function normalizeSearch(input: string) {
  return input.trim().replace(/\s+/g, ' ').slice(0, 80);
}

export async function searchPublicContent(query: string): Promise<{ publications: SearchResult[]; events: SearchResult[] }> {
  if (!configured || !query) return { publications: [], events: [] };
  // Limit syntax to words and common punctuation so PostgREST filter characters cannot alter the query.
  if (!/^[\p{L}\p{N}\s'-]+$/u.test(query)) throw new Error('invalid-query');
  const publicationParams = new URLSearchParams({ select: 'title,slug,kind,excerpt', title: `ilike.*${query}*`, order: 'published_at.desc', limit: '20' });
  const eventParams = new URLSearchParams({ select: 'title,slug,description', title: `ilike.*${query}*`, order: 'starts_at.desc', limit: '20' });
  const [publicationResponse, eventResponse] = await Promise.all([
    supabase(`/rest/v1/publications?${publicationParams}`),
    supabase(`/rest/v1/events?${eventParams}`),
  ]);
  if (!publicationResponse.ok || !eventResponse.ok) throw new Error('search-unavailable');
  const publications: { title: string; slug: string; kind: string; excerpt: string | null }[] = await publicationResponse.json();
  const events: { title: string; slug: string; description: string | null }[] = await eventResponse.json();
  return {
    publications: publications.map(({ excerpt, ...item }) => ({ ...item, description: excerpt })),
    events: events.map(item => ({ ...item, kind: 'event' })),
  };
}
