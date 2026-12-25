import Link from 'next/link';
import { redirect } from 'next/navigation';
import { adminToken, configured, supabase } from '@/lib/supabase';
import AdminNav from '../admin-nav';
import { moderateComment } from './actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Moderate comments', robots: { index: false, follow: false } };
type Comment = { id: string; author_name: string; body: string; status: 'pending'|'approved'|'rejected'; created_at: string; publications: { title: string; slug: string } | null };

export default async function CommentAdmin({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string }> }) {
  if (!configured) redirect('/admin');
  const token = await adminToken(); if (!token) redirect('/admin');
  const params = await searchParams;
  const response = await supabase('/rest/v1/devotional_comments?select=id,author_name,body,status,created_at,publications(title,slug)&order=created_at.desc&limit=100', {}, token);
  const comments: Comment[] = response.ok ? await response.json() : [];
  return <main id="main" className="admin-shell admin-shell-with-sidebar"><AdminNav active="comments"/><p className="eyebrow"><span/> CONTENT MANAGEMENT</p><h1>Devotional comments</h1><p>New comments are private until approved. You can approve or reject them here.</p>{params.error && <p role="alert">Unable to update the comment. Please try again.</p>}{params.saved && <p role="status">Comment updated.</p>}{!response.ok ? <p role="alert">Comments are unavailable. Apply the devotional interactions setup SQL and reload this page.</p> : comments.length ? <ul className="moderation-list">{comments.map(comment => <li key={comment.id}><div><strong>{comment.author_name}</strong> <span className="moderation-status">{comment.status}</span><p>{comment.body}</p><small>{new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(comment.created_at))} · {comment.publications ? <Link href={`/articles/${comment.publications.slug}`}>{comment.publications.title}</Link> : 'Devotional'}</small></div><div className="moderation-actions">{comment.status !== 'approved' && <form action={moderateComment}><input type="hidden" name="id" value={comment.id}/><input type="hidden" name="status" value="approved"/><button>Approve</button></form>}{comment.status !== 'rejected' && <form action={moderateComment}><input type="hidden" name="id" value={comment.id}/><input type="hidden" name="status" value="rejected"/><button>Reject</button></form>}</div></li>)}</ul> : <p>No comments yet.</p>}</main>;
}
