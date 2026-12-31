import { lazy, Suspense, useEffect, useState } from 'react';
import { Footer } from './Footer';
import { Header } from './Header';
import { Landing } from './Landing';
import { store } from './store';
import { THEMES, type Theme } from './themes';

// The full icon list is large, so only the library page loads it.
const Library = lazy(() => import('./Collection').then((m) => ({ default: m.Library })));

export function App({ page }: { page: 'home' | 'icons' }) {
  const [theme, setTheme] = useState(() => THEMES.find((t) => t === document.documentElement.dataset.theme) ?? 'merlot');
  const [message, setMessage] = useState('');
  // Set on the page first, so anything that reads a token while rendering gets the new theme.
  const pickTheme = (t: Theme) => { document.documentElement.dataset.theme = t; document.querySelector<HTMLMetaElement>('meta[name=theme-color]')!.content = t === 'fig' ? '#171318' : '#faf7f1'; store('kivo-theme', t); setTheme(t); };
  useEffect(() => { if (!message) return; const t = setTimeout(() => setMessage(''), 2400); return () => clearTimeout(t); }, [message]);
  // The page is drawn by script, so a #section in the address is only reachable now.
  useEffect(() => { if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }); }, []);
  return (
    <>
      {page === 'icons' ? <a className="skip" href="#icons">Skip to the icons</a> : <a className="skip" href="#main">Skip to content</a>}
      <Header page={page} theme={theme} onTheme={pickTheme} />
      {page === 'icons' ? <Suspense fallback={<main id="main" className="library loading" aria-busy="true" />}><Library say={setMessage} message={message} /></Suspense> : <Landing say={setMessage} />}
      <Footer />
      <p className="toast" role="status">{message}</p>
    </>
  );
}
