import Image from 'next/image';
import { imageUrl } from '@/lib/site-content';
import Link from 'next/link';
import { eventDate, listEvents } from '@/lib/events';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Events and programmes' };
export default async function Events() {
  let upcoming: Awaited<ReturnType<typeof listEvents>> = []; let past: typeof upcoming = []; let failed = false;
  try { [upcoming, past] = await Promise.all([listEvents({ upcoming: true }), listEvents({ past: true })]); } catch { failed = true; }
  return <main id="main"><section className="inner-hero"><div className="wrap"><p className="eyebrow light"><span/> GATHER WITH US</p><h1>Come expectant.</h1><p>Find opportunities to worship, learn and grow together.</p></div></section><section className="wrap article-list"><h2>Upcoming programmes</h2>{failed ? <p>Programmes are temporarily unavailable. Please try again later.</p> : upcoming.length ? upcoming.map(item => <article key={item.id}>{item.image_path && <Link href={`/events/${item.slug}`}><Image className="event-thumbnail" unoptimized width={300} height={200} src={imageUrl(item.image_path)} alt={item.image_alt || item.title}/></Link>}<small>{eventDate(item.starts_at, item.time_zone)} · {item.time_zone}</small><h3><Link href={`/events/${item.slug}`}>{item.title}</Link></h3><p>{item.venue}</p><Link className="underlined-link" href={`/events/${item.slug}`}>View programme ↗</Link></article>) : <p>There are no upcoming programmes published at this time.</p>}{past.length > 0 && <><h2 className="event-archive-heading">Past programmes</h2>{past.map(item => <article key={item.id}>{item.image_path && <Link href={`/events/${item.slug}`}><Image className="event-thumbnail" unoptimized width={300} height={200} src={imageUrl(item.image_path)} alt={item.image_alt || item.title}/></Link>}<small>{eventDate(item.starts_at, item.time_zone)} · {item.time_zone}</small><h3><Link href={`/events/${item.slug}`}>{item.title}</Link></h3><p>{item.venue}</p></article>)}</>}</section></main>;
}
