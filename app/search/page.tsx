import Link from 'next/link';
import { configured } from '@/lib/supabase';
import { normalizeSearch, searchPublicContent } from '@/lib/search';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Search', robots: { index: false, follow: true } };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const params = await searchParams;
  const raw = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = normalizeSearch(raw || '');
  let results: Awaited<ReturnType<typeof searchPublicContent>> = { publications: [], events: [] };
  let error = '';
  if (query && configured) {
    try { results = await searchPublicContent(query); }
    catch (err) { error = err instanceof Error && err.message === 'invalid-query' ? 'Use letters, numbers, spaces, apostrophes or hyphens in your search.' : 'Search is temporarily unavailable. Please try again later.'; }
  }
  return <main id="main"><section className="inner-hero"><div className="wrap"><p className="eyebrow light"><span/> EXPLORE LIVING WATERS</p><h1>Search the site.</h1><p>Find published articles, devotionals, news and programmes.</p><form className="search-form" action="/search" method="get" role="search"><label htmlFor="site-search">Search by title</label><div><input id="site-search" type="search" name="q" maxLength={80} defaultValue={query} required/><button type="submit">Search</button></div></form></div></section><section className="wrap article-list"><h2>Search results</h2>{!configured ? <p>Search will be available when the content service is configured.</p> : error ? <p role="alert">{error}</p> : !query ? <p>Enter a title above to search.</p> : !results.publications.length && !results.events.length ? <p>No results found for “{query}”.</p> : <>{results.publications.length > 0 && <><h3>Articles, devotionals & news</h3>{results.publications.map(item => <article key={`${item.kind}-${item.slug}`}><small>{item.kind}</small><h3><Link href={`/articles/${item.slug}`}>{item.title}</Link></h3>{item.description && <p>{item.description}</p>}</article>)}</>}{results.events.length > 0 && <><h3 className="event-archive-heading">Programmes</h3>{results.events.map(item => <article key={item.slug}><small>Programme</small><h3><Link href={`/events/${item.slug}`}>{item.title}</Link></h3>{item.description && <p>{item.description.slice(0, 220)}</p>}</article>)}</>}</>}</section></main>;
}
