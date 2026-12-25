import Link from 'next/link';
export default function AdminNav({ active }: { active: string }) {
 const links = [['publications','Articles & devotionals','/admin'],['events','Events & programmes','/admin/events'],['media','Media library','/admin/media'],['site','Homepage & About','/admin/site']];
 return <nav className="admin-nav" aria-label="Content management">{links.map(([id,label,href]) => <Link key={id} href={href} aria-current={active === id ? 'page' : undefined}>{label}</Link>)}</nav>;
}
