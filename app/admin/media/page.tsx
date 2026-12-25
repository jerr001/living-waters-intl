import Link from 'next/link';
import { redirect } from 'next/navigation';
import { adminToken, configured, supabase } from '@/lib/supabase';
import { validMediaPath } from '@/lib/media-validation';
import UploadForm from './upload-form';

export const metadata = { title: 'Media library', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';
type MediaFile = { name: string; created_at: string; metadata: { size?: number; mimetype?: string } | null };

export default async function MediaLibrary() {
  if (!configured) redirect('/admin');
  const token = await adminToken();
  if (!token) redirect('/admin');
  const response = await supabase('/storage/v1/object/list/ministry-media', { method: 'POST', body: JSON.stringify({ prefix: '', limit: 100, offset: 0, sortBy: { column: 'created_at', order: 'desc' } }) }, token);
  const files: MediaFile[] = response.ok ? (await response.json()).filter((item: MediaFile) => validMediaPath(item.name)) : [];
  return <main id="main" className="admin-shell"><p className="eyebrow"><span/> CONTENT MANAGEMENT</p><h1>Media library</h1><p><Link className="underlined-link" href="/admin">← Back to dashboard</Link></p><p>Store ministry images, audio, videos and documents for your editorial team. Files are private to authorized editors and are not published automatically.</p>{!response.ok ? <p role="alert">The media library has not been set up yet. Apply the media storage migration, then reload this page.</p> : <div className="admin-grid"><section><h2>Upload media</h2><UploadForm /></section><section><h2>Uploaded files</h2>{files.length ? <ul className="admin-list">{files.map(file => <li key={file.name}><strong>{file.name.slice(file.name.indexOf('--') + 2)}</strong><span>{file.metadata?.mimetype || 'File'}{typeof file.metadata?.size === 'number' && ` · ${(file.metadata.size / (1024 * 1024)).toFixed(2)} MB`}</span><a href={`/api/admin/media/file?path=${encodeURIComponent(file.name)}`}>Download</a></li>)}</ul> : <p>No media has been uploaded yet.</p>}</section></div>}</main>;
}
