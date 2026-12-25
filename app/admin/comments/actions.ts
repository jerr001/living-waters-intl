'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { adminToken, supabase } from '@/lib/supabase';
import { validId } from '@/lib/devotional-validation';

export async function moderateComment(form: FormData) {
  const token = await adminToken();
  if (!token) redirect('/admin');
  const id = String(form.get('id') || '');
  const status = String(form.get('status') || '');
  if (!validId(id) || !['approved', 'rejected', 'pending'].includes(status)) redirect('/admin/comments?error=1');
  const response = await supabase(`/rest/v1/devotional_comments?id=eq.${id}`, { method: 'PATCH', body: JSON.stringify({ status }), headers: { Prefer: 'return=minimal' } }, token);
  if (!response.ok) redirect('/admin/comments?error=1');
  revalidatePath('/admin/comments');
  redirect('/admin/comments?saved=1');
}
