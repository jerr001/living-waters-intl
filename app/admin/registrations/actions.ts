'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { adminToken, supabase } from '@/lib/supabase';
import { validId } from '@/lib/devotional-validation';

export async function removeRegistration(form:FormData) {
  const token=await adminToken(); if (!token) redirect('/admin');
  const id=String(form.get('id') || '');
  if (!validId(id) || form.get('confirm') !== 'on') redirect('/admin/registrations?error=1');
  const response=await supabase(`/rest/v1/event_registrations?id=eq.${id}&select=id`,{method:'DELETE',headers:{Prefer:'return=representation'}},token);
  if (!response.ok || (await response.json()).length !== 1) redirect('/admin/registrations?error=1');
  revalidatePath('/admin/registrations'); redirect('/admin/registrations?removed=1');
}
