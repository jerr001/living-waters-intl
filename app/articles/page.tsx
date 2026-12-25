import Link from 'next/link';
import { configured, publications } from '@/lib/supabase';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Articles and devotionals' };
export default async function Articles() {
 let items: Awaited<ReturnType<typeof publications>> = []; let failed = false;
 try { items = await publications(); } catch { failed = true; }
 return <main id="main"><section className="inner-hero"><div className="wrap"><p className="eyebrow light"><span/> READ & REFLECT</p><h1>Truth for everyday life.</h1><p>Biblical encouragement and thoughtful teaching for your walk of faith.</p></div></section><section className="wrap article-list"><h2>Articles & devotionals</h2>{failed ? <p>Publications are temporarily unavailable. Please try again later.</p> : items.length ? items.map(item => <article key={item.id}><small>{item.kind} {item.published_at && ` · ${new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(item.published_at))}`}</small><h3><Link href={`/articles/${item.slug}`}>{item.title}</Link></h3><p>{item.excerpt}</p><Link className="underlined-link" href={`/articles/${item.slug}`}>Read publication ↗</Link></article>) : <p>{configured ? 'There are no published articles yet.' : 'Articles and devotionals will appear here as they are published.'}</p>}</section></main>;
}
