import ContactLinks from './contact-links';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Navigation from './navigation';
import './globals.css';

export const metadata: Metadata = { title: { default: 'Living Waters International', template: '%s | Living Waters International' }, description: 'A global ministry committed to revealing Jesus Christ, equipping believers and transforming lives through the Word and the power of the Holy Spirit.' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:`(function(){try{var t=localStorage.getItem('lwi-theme');document.documentElement.dataset.theme=t==='light'||t==='dark'?t:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}catch(e){document.documentElement.dataset.theme=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}})()`}} /></head><body><a className="skip" href="#main">Skip to content</a><Navigation />{children}<footer className="footer"><div className="footer-top wrap"><div><Image className="footer-logo" src="/logo.png" alt="Living Waters International" width={170} height={70} /><p>Revealing Jesus Christ. Equipping believers. Transforming lives.</p></div><div><span className="footer-label">EXPLORE</span><Link href="/about">About us</Link><Link href="/media">Messages & media</Link><Link href="/events">Events</Link><Link href="/articles">Articles</Link></div><div><span className="footer-label">CONNECT</span><Link href="/get-involved#prayer">Prayer & support</Link><Link href="/get-involved#discipleship">Follow Jesus</Link><Link href="/get-involved#contact">Contact</Link><Link href="/give">Give</Link></div><div><span className="footer-label">STAY CONNECTED</span><ContactLinks /></div></div><div className="footer-bottom wrap"><span>© {new Date().getFullYear()} Living Waters International</span><div><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div></div></footer></body></html>;
}
