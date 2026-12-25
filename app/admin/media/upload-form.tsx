'use client';
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function UploadForm() {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const router = useRouter();
  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const file = input.current?.files?.[0];
    if (!file || busy) return;
    setBusy(true); setMessage('Preparing upload…');
    try {
      const prepared = await fetch('/api/admin/media/upload', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: file.name, type: file.type, size: file.size }) });
      const result: { uploadUrl?: string; publicKey?: string; error?: string } = await prepared.json();
      if (!prepared.ok || !result.uploadUrl || !result.publicKey) throw new Error(result.error || 'Unable to prepare the upload.');
      setMessage('Uploading… Please keep this page open.');
      const uploaded = await fetch(result.uploadUrl, { method: 'PUT', headers: { apikey: result.publicKey, 'Content-Type': file.type }, body: file });
      if (!uploaded.ok) throw new Error('Upload failed. Check your connection, file type and size, then try again.');
      setMessage('Upload complete.');
      if (input.current) input.current.value = '';
      router.refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Upload failed. Please try again.'); }
    finally { setBusy(false); }
  }
  return <form className="admin-form" onSubmit={upload}><label>Choose a file<input ref={input} type="file" required accept="image/jpeg,image/png,image/webp,image/gif,audio/mpeg,audio/mp4,audio/wav,audio/x-wav,video/mp4,application/pdf" disabled={busy}/><small>JPG, PNG, WebP, GIF, MP3, M4A, WAV, MP4 or PDF; maximum 50 MB.</small></label><button disabled={busy}>{busy ? 'Uploading…' : 'Upload file'}</button><p role="status" aria-live="polite">{message}</p></form>;
}
