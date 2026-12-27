'use client';

import Image from 'next/image';
import ThemeToggle from './theme-toggle';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

const links = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Media', href: '/media', children: [['Audio Sermons', '/media#audio'], ['Video Sermons', '/media#video'], ['Live Broadcast', '/media#live'], ['Gallery', '/media#gallery']] },
  { label: 'Events', href: '/events' },
  { label: 'Articles', href: '/articles' },
  { label: 'Bookstore', href: '/bookstore' },
  { label: 'Get Involved', href: '/get-involved', children: [['Prayer Requests', '/get-involved#prayer'], ['Share a Testimony', '/get-involved#testimony'], ['Salvation & Discipleship', '/get-involved#discipleship'], ['Volunteer', '/get-involved#volunteer'], ['Partnership', '/get-involved#partnership'], ['Contact', '/get-involved#contact']] },
];

export default function Navigation() {
  const pathname = usePathname();
  const [hash, setHash] = useState('');
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const sync = () => setHash(window.location.hash);
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, [pathname]);

  const isPage = (href: string) => href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
  const isSection = (href: string) => { const [path, fragment] = href.split('#'); return pathname === path && hash === `#${fragment}`; };
  const navigate = (href: string) => { setHash(href.includes('#') ? `#${href.split('#')[1]}` : ''); if (menu.current) menu.current.open = false; };

  return <header className="header"><div className="header-inner">
    <Link href="/" className="brand" aria-label="Living Waters International home" onClick={() => navigate('/')}><Image src="/logo.png" alt="Living Waters International" width={172} height={70} priority /></Link>
    <nav className="desktop-nav" aria-label="Main navigation">{links.map(link => link.children ?
      <div className="nav-group" key={link.href}><Link className={`nav-link${isPage(link.href) ? ' is-active' : ''}`} aria-current={isPage(link.href) ? 'page' : undefined} href={link.href} onClick={() => navigate(link.href)}>{link.label} <span aria-hidden="true">⌄</span></Link><div className="dropdown">{link.children.map(([name, href]) => <Link className={isSection(href) ? 'is-active' : undefined} aria-current={isSection(href) ? 'location' : undefined} key={href} href={href} onClick={() => navigate(href)}>{name}</Link>)}</div></div> :
      <Link className={`nav-link${isPage(link.href) ? ' is-active' : ''}`} aria-current={isPage(link.href) ? 'page' : undefined} key={link.href} href={link.href} onClick={() => navigate(link.href)}>{link.label}</Link>)}
      <Link className={`nav-search${isPage('/search') ? ' is-active' : ''}`} aria-label="Search" aria-current={isPage('/search') ? 'page' : undefined} href="/search" onClick={() => navigate('/search')}><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/></svg></Link><Link className={`nav-give${isPage('/give') ? ' is-active' : ''}`} aria-current={isPage('/give') ? 'page' : undefined} href="/give" onClick={() => navigate('/give')}>Give <span aria-hidden="true">↗</span></Link>
    </nav>
    <div className="header-actions"><ThemeToggle/><details className="mobile-menu" ref={menu}><summary aria-label="Toggle navigation"><span></span><span></span></summary><nav aria-label="Mobile navigation">{links.map(link => <div key={link.href}><Link className={isPage(link.href) ? 'is-active' : undefined} aria-current={isPage(link.href) ? 'page' : undefined} href={link.href} onClick={() => navigate(link.href)}>{link.label}</Link>{link.children && <div className="mobile-sub">{link.children.map(([name, href]) => <Link className={isSection(href) ? 'is-active' : undefined} aria-current={isSection(href) ? 'location' : undefined} key={href} href={href} onClick={() => navigate(href)}>{name}</Link>)}</div>}</div>)}<Link className={isPage('/search') ? 'is-active' : undefined} aria-current={isPage('/search') ? 'page' : undefined} href="/search" onClick={() => navigate('/search')}>Search</Link><Link className={isPage('/give') ? 'is-active' : undefined} aria-current={isPage('/give') ? 'page' : undefined} href="/give" onClick={() => navigate('/give')}>Give ↗</Link></nav></details></div>
  </div></header>;
}
