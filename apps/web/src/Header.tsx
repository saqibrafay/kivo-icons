import { useEffect, useRef, type ReactNode } from 'react';
import { ChevronDown, Download, Menu, Moon, Search, Sun } from './ui';
import { library, mb, npm } from './library';
import { Logo } from './Logo';
import { THEMES, type Theme } from './themes';

const LINKS = [['icons', 'Icons'], ['./#styles', 'Styles'], ['./#motion', 'Motion'], ['./#platforms', 'Platforms']] as const;
const FILES = [['svg', 'SVG', 'Takes the color of your text'], ['svg-fixed-color', 'Fixed-color SVG', 'For design tools'], ['png', 'PNG', 'Ready-made sizes'], ['android', 'Android', 'Vector drawables']] as const;
const PACKAGES = [['react', 'React', 'Components for the web'], ['react-native', 'React Native', 'Components for Expo and native apps']] as const;
const MODES = { merlot: ['Light', Sun], fig: ['Dark', Moon] } as const satisfies Record<Theme, unknown>;

/** A menu that closes on Escape, on a click elsewhere and after a choice. */
function Drop({ className, button, label, children }: { className: string; button: ReactNode; label?: string; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const away = (e: Event) => { if (ref.current && !ref.current.contains(e.target as Node)) ref.current.open = false; };
    document.addEventListener('pointerdown', away);
    document.addEventListener('focusin', away);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('focusin', away); };
  }, []);
  return (
    <details ref={ref} className={className} onClick={(e) => { if ((e.target as Element).closest('a')) ref.current!.open = false; }} onKeyDown={(e) => { if (e.key === 'Escape') { ref.current!.open = false; ref.current!.querySelector('summary')!.focus(); } }}>
      <summary aria-label={label}>{button}</summary>
      {children}
    </details>
  );
}

const Files = () => <ul className="files">{PACKAGES.map(([id, name, note]) => <li key={id}><a href={npm(id)}><b>{name}</b><span>npm</span><small>{note}</small></a></li>)}{FILES.map(([id, name, note]) => <li key={id}><a href={library.zips[id].url} download><b>{name}</b><span>{mb(library.zips[id])}</span><small>{note}</small></a></li>)}</ul>;

export function Header({ page, theme, onTheme }: { page: 'home' | 'icons'; theme: Theme; onTheme(t: Theme): void }) {
  const links = LINKS.map(([href, text]) => <a key={href} href={href} aria-current={page === 'icons' && text === 'Icons' ? 'page' : undefined}>{text}</a>);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || (e.target as Element).closest?.('input, select, textarea, dialog')) return;
      const input = document.querySelector<HTMLInputElement>('.bar-search input');
      if (input?.offsetParent) { e.preventDefault(); input.focus(); input.select(); }
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, []);
  return (
    <header className="bar" data-page={page} id="top">
      <a className="brand" href="./"><Logo /></a>
      <nav aria-label="Main">{links}</nav>
      {/* On the library page the search filters the grid as you type, so the library puts its own field here. */}
      <div className="bar-search" id="bar-search">
        {page === 'home' && <form action="icons" role="search"><label className="search"><Search size={20} /><span className="sr-only">Search icons</span><input name="q" type="search" placeholder="Search icons" /><kbd aria-hidden="true">/</kbd></label></form>}
      </div>
      <fieldset className="themes">
        <legend className="sr-only">Color mode</legend>
        {THEMES.map((t) => { const [name, Icon] = MODES[t]; return <label key={t} title={`${name} mode`}><input type="radio" name="theme" checked={t === theme} onChange={() => onTheme(t)} /><Icon size={20} /><span>{name}</span></label>; })}
      </fieldset>
      <Drop className="drop get" button={<><Download size={20} />All downloads<ChevronDown size={16} /></>}><Files /></Drop>
      <Drop className="drop menu" label="Menu" button={<Menu size={24} />}><div><nav aria-label="Main">{links}</nav><p>All downloads</p><Files /></div></Drop>
    </header>
  );
}
