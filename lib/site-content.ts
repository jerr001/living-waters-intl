import 'server-only';
import { configured, supabase } from './supabase';
import { validMediaPath } from './media-validation';
export type SiteSettings = { headline?: string; copy?: string; welcome_heading?: string; welcome_text?: string; title?: string; intro?: string; vision?: string; faith?: string; story?: string; image_path?: string; image_alt?: string; hero_button_label?: string; hero_button_path?: string; prayer_heading?: string; prayer_text?: string; prayer_button_label?: string; prayer_button_path?: string; giving_heading?: string; giving_text?: string; giving_button_label?: string; giving_button_path?: string; contact_email?: string; contact_phone?: string; contact_x_url?: string };
export async function siteSettings(token?: string): Promise<Record<string, SiteSettings>> {
 if (!configured) return {};
 try {
 const response = await supabase('/rest/v1/site_settings?select=key,value&key=in.(homepage,about)', {}, token);
 if (!response.ok) return {};
 const rows: {key:string;value:SiteSettings}[] = await response.json();
 return Object.fromEntries(rows.map(row => [row.key, row.value || {}]));
 } catch { return {}; }
}
export async function imageFiles(token: string): Promise<{name:string}[]> {
 const response = await supabase('/storage/v1/object/list/ministry-media', { method:'POST', body: JSON.stringify({prefix:'',limit:100,offset:0,sortBy:{column:'created_at',order:'desc'}}) }, token);
 if (!response.ok) return [];
 const files: {name:string;metadata?:{mimetype?:string}}[] = await response.json();
 return files.filter(file => validMediaPath(file.name) && ['image/jpeg','image/png','image/webp','image/gif'].includes(file.metadata?.mimetype || ''));
}
export function imageUrl(path: string) { return `/api/media/image?path=${encodeURIComponent(path)}`; }
