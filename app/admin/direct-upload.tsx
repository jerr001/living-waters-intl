'use client';
import { useRef, useState } from 'react';

export default function DirectUpload({ name, label, accept, initialPath = '', required = false }: { name:string; label:string; accept:string; initialPath?:string|null; required?:boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const hidden = useRef<HTMLInputElement>(null);
  const [path, setPath] = useState(initialPath || '');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function choose(event:React.ChangeEvent<HTMLInputElement>) {
    const field = event.currentTarget; const file = field.files?.[0];
    if (!file) return;
    if (busy) { field.value=''; field.setCustomValidity('Please wait for the current upload.'); return; }
    field.setCustomValidity('Please wait for the file to finish uploading.');
    setBusy(true); setMessage('Uploading...');
    try {
      const prepared = await fetch('/api/admin/media/upload', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({name:file.name,type:file.type,size:file.size}) });
      const result:{uploadUrl?:string;publicKey?:string;path?:string;error?:string} = await prepared.json();
      if (!prepared.ok || !result.uploadUrl || !result.publicKey || !result.path) throw new Error(result.error || 'Could not prepare the upload.');
      const response = await fetch(result.uploadUrl, {method:'PUT',headers:{apikey:result.publicKey,'Content-Type':file.type},body:file});
      if (!response.ok) throw new Error('Upload failed. Please select the file again.');
      if (hidden.current) hidden.current.value=result.path; setPath(result.path); field.setCustomValidity(''); setMessage('File uploaded and ready to post.');
    } catch (error) { field.value=''; field.setCustomValidity('Upload failed. Please select the file again.'); setMessage(error instanceof Error ? error.message : 'Upload failed. Please select the file again.'); }
    finally { setBusy(false); }
  }
  function remove() { if (hidden.current) hidden.current.value=''; setPath(''); setMessage(''); if (input.current) { input.current.value=''; input.current.setCustomValidity(''); } }
  return <div className="direct-upload"><input ref={hidden} type="hidden" name={name} value={path} readOnly/><label>{label}<input ref={input} type="file" accept={accept} required={required && !path} onChange={choose} aria-busy={busy}/><small>Choose a file from your phone or computer. Maximum 50 MB.</small></label>{path && <div className="direct-upload-current"><span>{path.slice(path.indexOf('--') + 2)}</span><button type="button" onClick={remove} disabled={busy}>Remove</button></div>}{message && <p role="status" aria-live="polite">{message}</p>}</div>;
}
