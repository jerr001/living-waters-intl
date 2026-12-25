import 'server-only';
import { configured, supabase } from './supabase';
import { validMediaPath } from './media-validation';
export type Resource = {id:string;kind:'sermon'|'book'|'image';slug:string;title:string;description:string;media_path:string|null;media_type:string;cover_path:string|null;price_label:string;purchase_url:string;status:string;published_at:string|null};
export async function resources(kind:'sermon'|'book'|'image', token?:string):Promise<Resource[]> {
 if (!configured) return []; const query = new URLSearchParams({select:'id,kind,slug,title,description,media_path,media_type,cover_path,price_label,purchase_url,status,published_at',kind:`eq.${kind}`,order:'published_at.desc.nullslast'});
 const response=await supabase(`/rest/v1/ministry_resources?${query}`,{},token); if (!response.ok) return []; return response.json();
}
export async function resourceFiles(token:string) {
 const response=await supabase('/storage/v1/object/list/ministry-media',{method:'POST',body:JSON.stringify({prefix:'',limit:100,offset:0,sortBy:{column:'created_at',order:'desc'}})},token);
 if (!response.ok) return []; const files:{name:string;metadata?:{mimetype?:string}}[]=await response.json();
 return files.filter(file=>validMediaPath(file.name)).map(file=>({name:file.name,type:file.metadata?.mimetype||''}));
}
export function mediaUrl(path:string) { return `/api/media/resource?path=${encodeURIComponent(path)}`; }
