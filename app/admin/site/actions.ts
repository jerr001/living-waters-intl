'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { adminToken, supabase } from '@/lib/supabase';
import { imageFiles } from '@/lib/site-content';
import { safeSitePath, safeContactEmail, safeContactPhone, safeXProfile } from '@/lib/site-settings-validation';
export async function saveSite(form: FormData) {
 const token = await adminToken(); if (!token) redirect('/admin');
 const key = String(form.get('key') || ''); if (!['homepage','about'].includes(key)) redirect('/admin/site?error=validation');
 const fields = key === 'homepage' ? ['headline','copy','welcome_heading','welcome_text','image_path','image_alt','hero_button_label','hero_button_path','prayer_heading','prayer_text','prayer_button_label','prayer_button_path','giving_heading','giving_text','giving_button_label','giving_button_path','contact_email','contact_phone','contact_x_url'] : ['title','intro','vision','faith','story','image_path','image_alt'];
 const current = await supabase(`/rest/v1/site_settings?select=value&key=eq.${key}&limit=1`, {}, token);
 if (!current.ok) redirect('/admin/site?error=save');
 const rows = await current.json();
 const stored = rows[0]?.value;
 const value: Record<string,string> = stored && typeof stored === 'object' && !Array.isArray(stored) ? { ...stored } : {};
 for (const field of fields) if (form.has(field)) value[field] = String(form.get(field) || '').trim();
 const supplied = fields.filter(field => form.has(field));
 if (supplied.some(field => value[field].length > (field === 'image_path' ? 160 : field === 'image_alt' ? 300 : 4000)) || (value.image_path && value.image_path !== stored?.image_path && !(await imageFiles(token)).some(f => f.name === value.image_path))) redirect('/admin/site?error=validation');
 if (key === 'homepage' && (![value.hero_button_path || '',value.prayer_button_path || '',value.giving_button_path || ''].every(safeSitePath) || !safeContactEmail(value.contact_email || '') || !safeContactPhone(value.contact_phone || '') || !safeXProfile(value.contact_x_url || ''))) redirect('/admin/site?error=validation');
 const response = await supabase('/rest/v1/site_settings?on_conflict=key', {method:'POST',body:JSON.stringify({key,value,updated_at:new Date().toISOString()}),headers:{Prefer:'resolution=merge-duplicates,return=minimal'}},token);
 if (!response.ok) redirect('/admin/site?error=save');
 revalidatePath('/', 'layout'); revalidatePath('/'); revalidatePath('/about'); redirect('/admin/site?saved=1');
}
