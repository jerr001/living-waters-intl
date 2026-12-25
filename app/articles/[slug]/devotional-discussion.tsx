'use client';
import { useEffect, useState } from 'react';

type Comment = { id: string; author_name: string; body: string; created_at: string };
type Result = { count?: number; liked?: boolean; comments?: Comment[]; error?: string };

export default function DevotionalDiscussion({ publicationId }: { publicationId: string }) {
  const [visitorId, setVisitorId] = useState('');
  const [count, setCount] = useState(0);
  const [liked, setLiked] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const key = 'lwi-devotional-visitor';
        let visitor = localStorage.getItem(key);
        if (!visitor || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(visitor)) {
          visitor = crypto.randomUUID(); localStorage.setItem(key, visitor);
        }
        const response = await fetch('/api/devotionals/interaction', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'read', publicationId, visitorId: visitor }) });
        const data: Result = await response.json();
        if (!response.ok) throw new Error(data.error || 'Comments and likes are temporarily unavailable.');
        if (!cancelled) { setVisitorId(visitor); setCount(data.count || 0); setLiked(Boolean(data.liked)); setComments(data.comments || []); setReady(true); }
      } catch { if (!cancelled) setMessage('Comments and likes are temporarily unavailable. Please check your browser settings and try again.'); }
    }
    load();
    return () => { cancelled = true; };
  }, [publicationId]);

  async function send(action: 'like' | 'comment', details: Record<string, unknown>) {
    const response = await fetch('/api/devotionals/interaction', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, publicationId, visitorId, ...details }) });
    const data: Result = await response.json();
    if (!response.ok) throw new Error(data.error || 'Please try again later.');
    return data;
  }
  async function toggleLike() {
    if (!ready || busy) return; setBusy(true); setMessage('');
    try { const data = await send('like', { liked: !liked }); setLiked(Boolean(data.liked)); setCount(data.count || 0); }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Please try again later.'); }
    finally { setBusy(false); }
  }
  async function submitComment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!ready || busy) return;
    const form = event.currentTarget; const values = new FormData(form); setBusy(true); setMessage('');
    try { await send('comment', { name: values.get('name'), body: values.get('body') }); form.reset(); setMessage('Thank you. Your comment will appear after an administrator approves it.'); }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Please try again later.'); }
    finally { setBusy(false); }
  }
  return <section className="devotional-discussion" aria-labelledby="discussion-heading"><h2 id="discussion-heading">Join the conversation</h2><button type="button" className="devotional-like" disabled={!ready || busy} onClick={toggleLike} aria-pressed={liked}>{liked ? '♥ Liked' : '♡ Like'} <span>({count})</span></button><h3>Comments</h3>{ready && (comments.length ? <ul className="comment-list">{comments.map(comment => <li key={comment.id}><strong>{comment.author_name}</strong><time dateTime={comment.created_at}>{new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(comment.created_at))}</time><p>{comment.body}</p></li>)}</ul> : <p>No approved comments yet. Be the first to share an encouragement.</p>)}<form onSubmit={submitComment} className="admin-form"><label>Your name<input name="name" maxLength={80} required disabled={!ready || busy}/></label><label>Your comment<textarea name="body" rows={4} maxLength={1000} required disabled={!ready || busy}/></label><small>Comments are reviewed before they appear publicly. A browser identifier remembers your like and helps limit submissions. Please do not share sensitive personal information.</small><button disabled={!ready || busy}>Submit comment</button></form>{message && <p role="status" aria-live="polite">{message}</p>}</section>;
}
