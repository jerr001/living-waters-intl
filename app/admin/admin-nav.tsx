import Link from 'next/link';
export default function AdminNav({ active }: { active: string }) {
 const links = [['publications','Articles & devotionals','/admin'],['comments','Devotional comments','/admin/comments'],['events','Events & programmes','/admin/events'],['registrations','Event registrations','/admin/registrations'],['sermon','Sermons','/admin/resources?kind=sermon'],['book','Books for sale','/admin/resources?kind=book'],['image','Photo gallery','/admin/resources?kind=image'],['media','Media library','/admin/media'],['site','Website sections & contact','/admin/site']];
 return <nav className="admin-nav" aria-label="Content management">{links.map(([id,label,href]) => <Link key={id} href={href} aria-current={active === id ? 'page' : undefined}>{label}</Link>)}</nav>;
}
