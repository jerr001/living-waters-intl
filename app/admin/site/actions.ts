'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { adminToken, supabase } from '@/lib/supabase';
import { imageFiles } from '@/lib/site-content';
export async function saveSite(form: FormData) {
 const token = await adminToken(); if (!token) redirect('/admin');
 const key = String(form.get('key') || ''); if (!['homepage','about'].includes(key)) redirect('/admin/site?error=validation');
 const fields = key === 'homepage' ? ['headline','copy','welcome_heading','welcome_text','image_path','image_alt'] : ['title','intro','vision','faith','story','image_path','image_alt'];
 const value: Record<string,string> = {}; for (const field of fields) value[field] = String(form.get(field) || '').trim();
 if (Object.entries(value).some(([field,text]) => text.length > (field === 'image_path' ? 160 : field === 'image_alt' ? 300 : 4000)) || (value.image_path && !(await imageFiles(token)).some(f => f.name === value.image_path))) redirect('/admin/site?error=validation');
 const response = await supabase('/rest/v1/site_settings?on_conflict=key', {method:'POST',body:JSON.stringify({key,value,updated_at:new Date().toISOString()}),headers:{Prefer:'resolution=merge-duplicates,return=minimal'}},token);
 if (!response.ok) redirect('/admin/site?error=save');
 revalidatePath('/'); revalidatePath('/about'); redirect('/admin/site?saved=1');
}
