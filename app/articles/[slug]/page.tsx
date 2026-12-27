import Image from 'next/image';
import { imageUrl } from '@/lib/site-content';
import DevotionalDiscussion from './devotional-discussion';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { publications } from '@/lib/supabase';
export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const item = (await publications()).find(p => p.slug === slug); return { title: item?.title || 'Publication', description: item?.excerpt || undefined }; }
export default async function Article({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const item = (await publications()).find(p => p.slug === slug); if (!item) notFound(); return <main id="main"><section className="inner-hero"><div className="wrap"><p className="eyebrow light"><span/> {item.kind.toUpperCase()}</p><h1>{item.title}</h1><p>{item.excerpt}</p></div></section><article className="reading wrap">{item.image_path && <Image src={imageUrl(item.image_path)} alt={item.title} width={1200} height={700} unoptimized style={{width:'100%',height:'auto'}}/>}{item.published_at && <p className="reading-date">{new Intl.DateTimeFormat('en', { dateStyle:'long', timeZone:'UTC' }).format(new Date(item.published_at))}</p>}{item.body?.split(/\n\s*\n/).map((paragraph, i) => <p key={i}>{paragraph}</p>)}{item.kind === 'devotional' && <DevotionalDiscussion publicationId={item.id}/>}<Link className="underlined-link" href="/articles">← All publications</Link></article></main>; }
