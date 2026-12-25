import 'server-only';
import { configured, supabase } from './supabase';
import { validSearch } from './search-query';
export { normalizeSearch } from './search-query';
export type SearchResult = { title: string; slug: string; kind: string; description: string | null };
type SearchResults = { publications: SearchResult[]; events: SearchResult[]; sermons: SearchResult[]; books: SearchResult[] };
export async function searchPublicContent(query: string): Promise<SearchResults> {
 const empty: SearchResults = {publications:[],events:[],sermons:[],books:[]};
 if (!configured || !query) return empty;
 if (!validSearch(query)) throw new Error('invalid-query');
 const publicationParams = new URLSearchParams({select:'title,slug,kind,excerpt',title:`ilike.*${query}*`,order:'published_at.desc',limit:'20'});
 const eventParams = new URLSearchParams({select:'title,slug,description',title:`ilike.*${query}*`,order:'starts_at.desc',limit:'20'});
 const resourceParams = new URLSearchParams({select:'title,slug,kind,description',kind:'in.(sermon,book)',title:`ilike.*${query}*`,order:'published_at.desc',limit:'40'});
 // Use the public project key with no admin session: RLS excludes drafts and future releases.
 const [pubResponse,eventResponse,resourceResponse] = await Promise.all([
  supabase(`/rest/v1/publications?${publicationParams}`),supabase(`/rest/v1/events?${eventParams}`),supabase(`/rest/v1/ministry_resources?${resourceParams}`),
 ]);
 if (!pubResponse.ok || !eventResponse.ok || !resourceResponse.ok) throw new Error('search-unavailable');
 const publications: {title:string;slug:string;kind:string;excerpt:string|null}[] = await pubResponse.json();
 const events: {title:string;slug:string;description:string|null}[] = await eventResponse.json();
 const resources: SearchResult[] = await resourceResponse.json();
 return {publications:publications.map(({excerpt,...item})=>({...item,description:excerpt})),events:events.map(item=>({...item,kind:'event'})),sermons:resources.filter(item=>item.kind==='sermon'),books:resources.filter(item=>item.kind==='book')};
}
