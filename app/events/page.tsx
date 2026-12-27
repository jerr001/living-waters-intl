import Image from 'next/image';
import { imageUrl } from '@/lib/site-content';
import Link from 'next/link';
import { eventDate, listEvents } from '@/lib/events';
export const dynamic='force-dynamic';
export const metadata={title:'Events and programmes'};
export default async function Events() {
 let items:Awaited<ReturnType<typeof listEvents>>=[]; let failed=false;
 try { items=await listEvents({newest:true}); } catch { failed=true; }
 return <main id="main"><section className="inner-hero"><div className="wrap"><p className="eyebrow light"><span/> GATHER WITH US</p><h1>Come expectant.</h1><p>Find opportunities to worship, learn and grow together.</p></div></section><section className="wrap article-list"><h2>Events &amp; programmes</h2>{failed?<p>Events are temporarily unavailable. Please try again later.</p>:items.length?items.map(item=><article key={item.id}>{item.image_path && <Link href={`/events/${item.slug}`}><Image className="event-thumbnail" unoptimized width={300} height={200} src={imageUrl(item.image_path)} alt={item.image_alt || item.title}/></Link>}{item.starts_at && <small>{eventDate(item.starts_at,item.time_zone)} &middot; {item.time_zone}</small>}<h3><Link href={`/events/${item.slug}`}>{item.title}</Link></h3>{(item.image_caption || item.description) && <p>{item.image_caption || item.description}</p>}<Link className="underlined-link" href={`/events/${item.slug}`}>View event &#8599;</Link></article>):<p>Events will appear here when posted.</p>}</section></main>;
}
