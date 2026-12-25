import Link from 'next/link';
export default function ImageSelect({ files, selected }: { files: {name:string}[]; selected?: string | null }) {
 return <label>Choose an image from the media library<select name="image_path" defaultValue={selected || ''}><option value="">No image</option>{selected && !files.some(f => f.name === selected) && <option value={selected}>{selected.slice(selected.indexOf('--') + 2)}</option>}{files.map(file => <option key={file.name} value={file.name}>{file.name.slice(file.name.indexOf('--') + 2)}</option>)}</select><small>Upload an image in the <Link href="/admin/media">media library</Link> first, then select it here. The 100 most recent files are shown.</small></label>;
}
