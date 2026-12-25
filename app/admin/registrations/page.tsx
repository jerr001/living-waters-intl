import Link from 'next/link';
import { redirect } from 'next/navigation';
import { adminToken, configured, supabase } from '@/lib/supabase';
import AdminNav from '../admin-nav';
import { removeRegistration } from './actions';

export const dynamic='force-dynamic';
export const metadata={title:'Event registrations',robots:{index:false,follow:false}};
type Registration={id:string;name:string;email:string;created_at:string;events:{title:string;slug:string}|null};

export default async function Registrations({searchParams}:{searchParams:Promise<{error?:string;removed?:string}>}) {
  if (!configured) redirect('/admin'); const token=await adminToken(); if (!token) redirect('/admin');
  const params=await searchParams;
  const access=await supabase('/rest/v1/rpc/is_event_registrar',{method:'POST',body:'{}'},token);
  if (!access.ok) return <main id="main" className="admin-shell admin-shell-with-sidebar"><AdminNav active="registrations"/><h1>Event registrations</h1><p role="alert">Registration management is unavailable. Apply the event registration setup SQL, then reload.</p></main>;
  if (await access.json() !== true) return <main id="main" className="admin-shell admin-shell-with-sidebar"><AdminNav active="registrations"/><h1>Event registrations</h1><p>Only ministry administrators can view registration details.</p></main>;
  const response=await supabase('/rest/v1/event_registrations?select=id,name,email,created_at,events(title,slug)&order=created_at.desc&limit=100',{},token);
  const registrations:Registration[]=response.ok ? await response.json() : [];
  return <main id="main" className="admin-shell admin-shell-with-sidebar"><AdminNav active="registrations"/><p className="eyebrow"><span/> CONTENT MANAGEMENT</p><h1>Event registrations</h1><p>Private registration details are visible only to ministry administrators. The 100 most recent registrations are shown; no confirmation emails are sent.</p>{params.error && <p role="alert">Unable to remove the registration. Check the confirmation and try again.</p>}{params.removed && <p role="status">Registration removed.</p>}{!response.ok ? <p role="alert">Unable to load registrations. Please try again.</p> : registrations.length ? <ul className="moderation-list">{registrations.map(item=><li key={item.id}><div><strong>{item.name}</strong><p>{item.email}</p><small>{new Intl.DateTimeFormat('en',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(item.created_at))} · {item.events ? <Link href={`/events/${item.events.slug}`}>{item.events.title}</Link> : 'Event'}</small></div><form className="registration-remove" action={removeRegistration}><input type="hidden" name="id" value={item.id}/><label><input type="checkbox" name="confirm" required/> Confirm removal</label><button>Remove registration</button></form></li>)}</ul> : <p>No registrations yet.</p>}</main>;
}
