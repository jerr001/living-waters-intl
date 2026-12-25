import AdminNav from '../admin-nav';
import ImageSelect from '../image-select';
import { imageFiles } from '@/lib/site-content';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { adminToken, configured } from '@/lib/supabase';
import { eventDate, listEvents } from '@/lib/events';
import { saveEvent } from './actions';

export const metadata = { title: 'Manage programmes', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function AdminEvents({ searchParams }: { searchParams: Promise<{ edit?: string; error?: string; saved?: string }> }) {
  if (!configured) redirect('/admin');
  const token = await adminToken();
  if (!token) redirect('/admin');
  const params = await searchParams;
  const [items, files] = await Promise.all([listEvents({ token }), imageFiles(token)]);
  const event = items.find(item => item.id === params.edit);
  return <main id="main" className="admin-shell"><p className="eyebrow"><span/> CONTENT MANAGEMENT</p><h1>Programmes</h1><AdminNav active="events"/><p>Enter times in UTC. The selected time zone controls how visitors see the programme.</p>{params.error && <p role="alert">Could not save. Check all fields, dates, time zone and the unique URL slug.</p>}{params.saved && <p role="status">Programme saved.</p>}<div className="admin-grid"><section><h2>{event ? 'Edit programme' : 'New programme'}</h2><form action={saveEvent} className="admin-form" key={event?.id || 'new'}><input type="hidden" name="id" value={event?.id || ''}/><label>Title<input name="title" required maxLength={200} defaultValue={event?.title}/></label><label>URL slug<input name="slug" required maxLength={120} pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={event?.slug}/></label><label>Description<textarea name="description" rows={7} maxLength={20000} defaultValue={event?.description}/></label><ImageSelect files={files} selected={event?.image_path}/><label>Flyer description<input name="image_alt" maxLength={300} defaultValue={event?.image_alt}/></label><label>Flyer caption<input name="image_caption" maxLength={1000} defaultValue={event?.image_caption}/></label><label>Venue or online platform<input name="venue" maxLength={500} defaultValue={event?.venue}/></label><label>Start (UTC)<input type="datetime-local" name="starts_at" required defaultValue={event?.starts_at.slice(0,16)}/></label><label>End (UTC)<input type="datetime-local" name="ends_at" required defaultValue={event?.ends_at.slice(0,16)}/></label><label>Display time zone<input name="time_zone" required defaultValue={event?.time_zone || 'Africa/Lagos'}/><small>Use an IANA time zone, for example Africa/Lagos or Europe/London.</small></label><label>Status<select name="status" defaultValue={event?.status || 'draft'}><option value="draft">Draft</option><option value="scheduled">Scheduled</option><option value="published">Published</option><option value="archived">Archived</option></select></label><label>Publication time (UTC)<input type="datetime-local" name="published_at" defaultValue={event?.published_at?.slice(0,16) || ''}/><small>Required for published and scheduled programmes.</small></label><button>Save programme</button>{event && <Link href="/admin/events">Cancel editing</Link>}</form></section><section><h2>All programmes</h2>{items.length ? <ul className="admin-list">{items.map(item => <li key={item.id}><strong>{item.title}</strong><span>{item.status} · {eventDate(item.starts_at, item.time_zone)}</span><Link href={`/admin/events?edit=${item.id}`}>Edit</Link></li>)}</ul> : <p>No programmes yet.</p>}</section></div></main>;
}
