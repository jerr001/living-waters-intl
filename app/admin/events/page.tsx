import Link from 'next/link';
import { redirect } from 'next/navigation';
import { adminToken, configured } from '@/lib/supabase';
import { listEvents } from '@/lib/events';
import AdminNav from '../admin-nav';
import DirectUpload from '../direct-upload';
import { saveEvent } from './actions';
export const metadata={title:'Manage events',robots:{index:false,follow:false}};
export const dynamic='force-dynamic';
export default async function AdminEvents({searchParams}:{searchParams:Promise<{edit?:string;error?:string;saved?:string}>}) {
 if (!configured) redirect('/admin'); const token=await adminToken(); if (!token) redirect('/admin');
 const params=await searchParams; const items=await listEvents({token,newest:true}); const event=items.find(item=>item.id===params.edit);
 return <main id="main" className="admin-shell admin-shell-with-sidebar"><AdminNav active="events"/><p className="eyebrow"><span/> CONTENT MANAGEMENT</p><h1>Events &amp; programmes</h1><p>Add the event name, caption and flyer. New events appear on the website when you post them.</p>{params.error && <p role="alert">{params.error==='setup' ? 'Run the simple posting SQL setup before posting a new event.' : 'Could not save. Add a name, caption and image, then try again.'}</p>}{params.saved && <p role="status">Event saved.</p>}<div className="admin-grid"><section><h2>{event?'Edit event':'Post an event'}</h2><form action={saveEvent} className="admin-form" key={event?.id||'new'}><input type="hidden" name="id" value={event?.id||''}/><label>Event name<input name="title" required maxLength={200} defaultValue={event?.title}/></label><label>Caption<textarea name="caption" required rows={6} maxLength={1000} defaultValue={event?.image_caption || event?.description?.slice(0,1000) || ''}/></label><DirectUpload name="image_path" label="Event image" accept="image/jpeg,image/png,image/webp,image/gif" initialPath={event?.image_path} required/><button>{event?'Save changes':'Post event'}</button>{event && event.status!=='published' && <button name="publish_now" value="1">Publish now</button>}{event && <Link href="/admin/events">Cancel editing</Link>}</form></section><section><h2>Your events</h2>{items.length?<ul className="admin-list">{items.map(item=><li key={item.id}><strong>{item.title}</strong><span>{item.status}</span><Link href={`/admin/events?edit=${item.id}`}>Edit</Link></li>)}</ul>:<p>No events yet.</p>}</section></div></main>;
}
