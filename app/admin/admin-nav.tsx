'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { BookOpen, CalendarDays, ClipboardList, FileText, FolderOpen, Images, Menu, MessageSquare, Mic, PanelsTopLeft, X } from 'lucide-react';

const links = [
  { id: 'publications', label: 'Articles & devotionals', href: '/admin', icon: FileText },
  { id: 'comments', label: 'Devotional comments', href: '/admin/comments', icon: MessageSquare },
  { id: 'events', label: 'Events & programmes', href: '/admin/events', icon: CalendarDays },
  { id: 'registrations', label: 'Event registrations', href: '/admin/registrations', icon: ClipboardList },
  { id: 'sermon', label: 'Sermons', href: '/admin/resources?kind=sermon', icon: Mic },
  { id: 'book', label: 'Books for sale', href: '/admin/resources?kind=book', icon: BookOpen },
  { id: 'image', label: 'Photo gallery', href: '/admin/resources?kind=image', icon: Images },
  { id: 'media', label: 'Media library', href: '/admin/media', icon: FolderOpen },
  { id: 'site', label: 'Website sections & contact', href: '/admin/site', icon: PanelsTopLeft },
];

export default function AdminNav({ active }: { active: string }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const activeLabel = links.find(link => link.id === active)?.label || 'Content';

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panel.current?.querySelector<HTMLButtonElement>('.admin-sidebar-close')?.focus();
    const close = () => { setOpen(false); toggle.current?.focus(); };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); close(); return; }
      if (event.key !== 'Tab' || !panel.current) return;
      const elements = Array.from(panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'));
      if (!elements.length) return;
      const first = elements[0], last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    const desktop = window.matchMedia('(min-width: 901px)');
    const onResize = () => { if (desktop.matches) setOpen(false); };
    document.addEventListener('keydown', onKeyDown);
    desktop.addEventListener('change', onResize);
    return () => { document.body.style.overflow = previousOverflow; document.removeEventListener('keydown', onKeyDown); desktop.removeEventListener('change', onResize); };
  }, [open]);

  function closeMenu() { setOpen(false); toggle.current?.focus(); }

  return <div className={`admin-sidebar-menu${open ? ' is-open' : ''}`}>
    <button ref={toggle} className="admin-sidebar-toggle" type="button" aria-expanded={open} aria-controls="admin-sidebar-panel" onClick={() => setOpen(!open)}><Menu size={20} aria-hidden="true"/><span>Dashboard menu</span><span className="admin-sidebar-current">{activeLabel}</span></button>
    {open && <div className="admin-sidebar-backdrop" onClick={closeMenu} aria-hidden="true"/>}
    <aside ref={panel} id="admin-sidebar-panel" role={open ? "dialog" : undefined} aria-modal={open ? true : undefined} aria-label={open ? "Dashboard menu" : undefined} className={`admin-sidebar-panel${open ? ' is-open' : ''}`}>
      <div className="admin-sidebar-heading"><div><span>Living Waters</span><strong>Dashboard</strong></div><button type="button" className="admin-sidebar-close" aria-label="Close dashboard menu" onClick={closeMenu}><X size={20} aria-hidden="true"/></button></div>
      <p className="admin-sidebar-label">CONTENT MANAGEMENT</p>
      <nav className="admin-nav" aria-label="Dashboard navigation">{links.map(({ id, label, href, icon: Icon }) => <Link key={id} href={href} aria-current={active === id ? 'page' : undefined} onClick={closeMenu}><Icon size={18} aria-hidden="true"/><span>{label}</span></Link>)}</nav>
    </aside>
  </div>;
}
