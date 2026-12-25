import { validYoutubeId } from '@/lib/youtube';
import Image from 'next/image';
import { resources, mediaUrl } from '@/lib/resources';
import { imageUrl } from '@/lib/site-content';
export async function SermonSection() {
 let items:Awaited<ReturnType<typeof resources>>=[]; try { items=await resources('sermon'); } catch { /* Other page sections remain available. */ }
 return <section className="wrap resource-list" id="sermons"><h2>Messages</h2>{items.length ? <div className="resource-grid">{items.map(item=><article key={item.id} id={item.slug} className="resource-card">{item.cover_path && <Image className="resource-cover" unoptimized width={800} height={500} src={imageUrl(item.cover_path)} alt=""/>}<h3>{item.title}</h3><p>{item.description}</p>{validYoutubeId(item.youtube_video_id) ? <div className="youtube-player"><iframe src={`https://www.youtube-nocookie.com/embed/${item.youtube_video_id}`} title={`${item.title} - YouTube video`} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen/></div> : item.media_path && (item.media_type==='video/mp4'?<video controls preload="metadata" src={mediaUrl(item.media_path)}>Your browser does not support video playback.</video>:<audio controls preload="metadata" src={mediaUrl(item.media_path)}>Your browser does not support audio playback.</audio>)}</article>)}</div> : <p>Sermons will appear here when published.</p>}</section>;
}
export async function BookSection() {
 let items:Awaited<ReturnType<typeof resources>>=[]; try { items=await resources('book'); } catch { /* Other page sections remain available. */ }
 return <section className="wrap resource-list" id="books"><h2>Books</h2>{items.length ? <div className="resource-grid">{items.map(item=><article key={item.id} id={item.slug} className="resource-card">{item.cover_path && <Image className="resource-cover" unoptimized width={800} height={800} src={imageUrl(item.cover_path)} alt={`Cover of ${item.title}`}/>}<h3>{item.title}</h3><p>{item.description}</p>{item.price_label && <p><strong>{item.price_label}</strong></p>}<div className="book-links">{[[item.amazon_url,'Buy on Amazon'],[item.selar_url,'Buy on Selar'],[item.purchase_url,'Other checkout']].map(([url,label])=>url && /^https:\/\//i.test(url) && <a key={label} className="button resource-button" href={url} target="_blank" rel="noopener noreferrer">{label} <span>&#8599;</span></a>)}</div></article>)}</div>:<p>Books will appear here when published.</p>}</section>;
}

export async function GallerySection() {
 let items:Awaited<ReturnType<typeof resources>>=[]; try { items=await resources('image'); } catch { /* Other content remains available. */ }
 return <section className="wrap resource-list" id="gallery"><h2>Gallery</h2>{items.length ? <div className="resource-grid">{items.map(item=><figure key={item.id} className="resource-card" id={item.slug}>{item.cover_path && <Image className="resource-cover" unoptimized width={800} height={600} src={imageUrl(item.cover_path)} alt={item.title}/>}<figcaption><h3>{item.title}</h3><p>{item.description}</p></figcaption></figure>)}</div>:<p>Ministry photos will appear here when published.</p>}</section>;
}
