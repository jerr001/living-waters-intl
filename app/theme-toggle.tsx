'use client';
import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

type Theme = 'light' | 'dark';
const key = 'lwi-theme';
function systemTheme(): Theme { return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; }
function savedTheme(): Theme | null { try { const value = localStorage.getItem(key); return value === 'light' || value === 'dark' ? value : null; } catch { return null; } }
function applyTheme(theme: Theme) { document.documentElement.dataset.theme = theme; }
export default function ThemeToggle() {
 const [theme, setTheme] = useState<Theme | null>(null);
 useEffect(() => {
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const sync = () => { const next = savedTheme() || systemTheme(); applyTheme(next); setTheme(next); };
  sync(); media.addEventListener('change', sync); window.addEventListener('storage', sync);
  return () => { media.removeEventListener('change', sync); window.removeEventListener('storage', sync); };
 }, []);
 function toggle() {
  const next: Theme = (document.documentElement.dataset.theme || theme) === 'dark' ? 'light' : 'dark';
  applyTheme(next); setTheme(next);
  try { localStorage.setItem(key, next); } catch { /* The selection still applies for this visit. */ }
 }
 const dark = theme === 'dark';
 return <button type="button" className="theme-toggle" onClick={toggle} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Switch to light mode' : 'Switch to dark mode'}><span className="theme-icon" aria-hidden="true">{dark ? <Sun size={19}/> : <Moon size={19}/>}</span><span className="theme-label">{dark ? 'Light' : 'Dark'}</span></button>;
}
