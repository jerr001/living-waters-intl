import AdminNav from './admin-nav';
import DirectUpload from './direct-upload';
import Link from 'next/link';
import { adminToken, configured, publications } from '@/lib/supabase';
import { login, logout, savePublication } from './actions';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Administration', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function Admin({ searchParams }: { searchParams: Promise<{ error?: string; edit?: string; saved?: string }> }) {
  const params = await searchParams;
  const token = configured ? await adminToken() : null;
  if (!token) return <main id="main" className="admin-shell"><h1>Administration</h1>{!configured ? <p>Administration is unavailable until Supabase is configured. See the setup instructions in the repository.</p> : <><p>Sign in with an authorized ministry administrator account.</p>{params.error && <p role="alert">Sign-in failed or your account is not authorized.</p>}<form action={login} className="admin-form"><label>Email<input type="email" name="email" required autoComplete="username" /></label><label>Password<input type="password" name="password" required autoComplete="current-password" /></label><button>Sign in</button></form></>}</main>;
  const items = await publications(token);
  const item = items.find(p => p.id === params.edit);
  return <main id="main" className="admin-shell admin-shell-with-sidebar"><AdminNav active="publications"/><div className="admin-heading"><div><p className="eyebrow"><span/> CONTENT MANAGEMENT</p><h1>Publications</h1></div><form action={logout}><button className="secondary-button">Sign out</button></form></div><p>Write an article, devotional or news update and post it directly to the website.</p>{params.error && <p role="alert">{params.error==='setup'?'Run the simple posting SQL setup before adding publication images.':'Unable to save. Check the title, content and image and try again.'}</p>}{params.saved && <p role="status">Publication saved.</p>}<div className="admin-grid"><section><h2>{item ? 'Edit publication' : 'New publication'}</h2><form action={savePublication} className="admin-form" key={item?.id || 'new'}><input type="hidden" name="id" value={item?.id || ''}/><label>Title<input name="title" required maxLength={200} defaultValue={item?.title}/></label><label>Type<select name="kind" defaultValue={item?.kind || 'article'}><option value="article">Article</option><option value="devotional">Devotional</option><option value="news">News</option></select></label><label>Content<textarea name="body" required rows={12} maxLength={100000} defaultValue={item?.body || ''}/><small>Leave a blank line between paragraphs.</small></label><DirectUpload name="image_path" label="Add a picture (optional)" accept="image/jpeg,image/png,image/webp,image/gif" initialPath={item?.image_path}/><button>{item?'Save changes':'Post now'}</button>{item && item.status!=='published' && <button name="publish_now" value="1">Publish now</button>}{item && <Link href="/admin">Cancel editing</Link>}</form></section><section><h2>All publications</h2>{items.length === 0 ? <p>No publications yet.</p> : <ul className="admin-list">{items.map(p => <li key={p.id}><strong>{p.title}</strong><span>{p.kind} ? {p.status}</span><Link href={`/admin?edit=${p.id}`}>Edit</Link></li>)}</ul>}</section></div></main>;
}
