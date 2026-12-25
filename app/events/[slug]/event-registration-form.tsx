'use client';
import { useState } from 'react';

export default function EventRegistrationForm({ eventId }: { eventId:string }) {
  const [busy,setBusy]=useState(false);
  const [done,setDone]=useState(false);
  const [message,setMessage]=useState('');
  async function register(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy || done) return;
    const form=event.currentTarget; const values=new FormData(form); setBusy(true); setMessage('');
    try {
      const key='lwi-event-visitor'; let visitorId=localStorage.getItem(key);
      if (!visitorId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(visitorId)) { visitorId=crypto.randomUUID(); localStorage.setItem(key,visitorId); }
      const response=await fetch('/api/events/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({eventId,visitorId,name:values.get('name'),email:values.get('email'),consent:values.get('consent')==='on'})});
      const data:{registered?:boolean;error?:string}=await response.json();
      if (!response.ok || !data.registered) throw new Error(data.error || 'Registration is temporarily unavailable.');
      form.reset(); setDone(true); setMessage('You are registered. No confirmation email will be sent; please save these event details for your records.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Registration is temporarily unavailable.'); }
    finally { setBusy(false); }
  }
  return <section className="event-registration" aria-labelledby="registration-heading"><h2 id="registration-heading">Register for this event</h2>{!done && <form className="admin-form" onSubmit={register}><label>Your name<input name="name" maxLength={120} autoComplete="name" required disabled={busy}/></label><label>Email address<input name="email" type="email" maxLength={254} autoComplete="email" required disabled={busy}/></label><label className="checkbox-label"><input type="checkbox" name="consent" required disabled={busy}/> I agree that Living Waters International may use my name and email to manage this event registration.</label><small>Your details are available to ministry administrators. A browser identifier helps limit repeated submissions. No confirmation email is sent.</small><button disabled={busy}>{busy ? 'Registering...' : 'Register'}</button></form>}{message && <p role="status" aria-live="polite">{message}</p>}</section>;
}
