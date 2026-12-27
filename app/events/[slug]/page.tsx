import EventRegistrationForm from './event-registration-form';
import Image from 'next/image';
import { imageUrl } from '@/lib/site-content';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { eventBySlug,eventDate } from '@/lib/events';
export const dynamic='force-dynamic';
export async function generateMetadata({params}:{params:Promise<{slug:string}>}) { const {slug}=await params; const item=await eventBySlug(slug); return {title:item?.title || 'Programme',description:(item?.image_caption || item?.description)?.slice(0,160) || undefined}; }
export default async function EventPage({params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params; const item=await eventBySlug(slug); if (!item) notFound();
 const caption=item.image_caption || item.description;
 return <main id="main"><section className="inner-hero"><div className="wrap"><p className="eyebrow light"><span/> PROGRAMME</p><h1>{item.title}</h1>{item.starts_at && <p>{eventDate(item.starts_at,item.time_zone)} &middot; {item.time_zone}</p>}</div></section><article className="reading wrap">{item.image_path && <Image className="site-image" unoptimized width={900} height={900} src={imageUrl(item.image_path)} alt={item.image_alt || item.title}/ >}{caption && <p>{caption}</p>}{item.image_caption && item.description && item.description !== item.image_caption && item.description.split(/\n\s*\n/).filter(Boolean).map((paragraph,index)=><p key={index}>{paragraph}</p>)}{item.starts_at && item.ends_at && <p><strong>Starts:</strong> {eventDate(item.starts_at,item.time_zone)}<br/><strong>Ends:</strong> {eventDate(item.ends_at,item.time_zone)}<br/><strong>Time zone:</strong> {item.time_zone}</p>}{item.venue && <p><strong>Venue:</strong> {item.venue}</p>}{item.registration_enabled && item.ends_at && (new Date(item.ends_at).getTime()>Date.now() && (!item.registration_deadline || new Date(item.registration_deadline).getTime()>Date.now()) ? <EventRegistrationForm eventId={item.id}/> : <p>Registration for this event is closed.</p>)}{item.starts_at && item.ends_at && <p><a className="underlined-link" href={`/events/${item.slug}/calendar`}>Add to calendar</a></p>}<Link className="underlined-link" href="/events">&#8592; All programmes</Link></article></main>;
}
