import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Close, Grid, Heart, Play, Search } from './ui';
import { Art, seed } from './Art';
import nav from './generated/nav.json';
import type { Icon } from './library';

interface Row { name: string; count: number; icon: Icon }
const groups = nav.groups as unknown as { name: string; rows: Row[] }[];
seed(nav.art as never);
/** Every category, in the order the sidebar shows them. */
export const categories = groups.flatMap((g) => g.rows.map((r) => r.name));
const groupOf = (category: string) => groups.find((g) => g.rows.some((r) => r.name === category))?.name ?? groups[0].name;
export type View = 'all' | 'motion' | 'saved';

export function Sidebar({ category, view, moving, saved, onCategory, onView }: { category: string; view: View; moving: number; saved: number; onCategory(c: string): void; onView(v: View): void }) {
  const box = useRef<HTMLDivElement>(null);
  const [find, setFind] = useState('');
  const [open, setOpen] = useState(() => [groupOf(category)]);
  useEffect(() => {
    if (!category) return;
    setOpen((o) => (o.includes(groupOf(category)) ? o : [...o, groupOf(category)]));
    requestAnimationFrame(() => {
      const list = box.current, at = list?.querySelector<HTMLElement>('.side-groups [aria-current]');
      if (list && at && (at.offsetTop < list.scrollTop || at.offsetTop + at.offsetHeight > list.scrollTop + list.clientHeight)) list.scrollTop = at.offsetTop - list.clientHeight / 3;
    });
  }, [category]);
  const word = find.trim().toLowerCase();
  const found = groups.flatMap((g) => g.rows).filter((r) => r.name.toLowerCase().includes(word));
  const row = (r: Row) => <li key={r.name}><button type="button" className="side-row" aria-current={r.name === category || undefined} onClick={() => onCategory(r.name)}><Art icon={r.icon} size={20} /><span>{r.name}</span><i>{r.count.toLocaleString('en')}</i></button></li>;
  const views = [['all', 'All icons', nav.tiles, Grid], ['motion', 'Animated', moving, Play], ['saved', 'Saved', saved, Heart]] as const;
  return (
    <div className="side" ref={box}>
      <ul>{views.map(([id, name, count, Icon]) => <li key={id}><button type="button" className="side-row" aria-current={(!category && view === id) || undefined} onClick={() => onView(id)}><Icon size={20} /><span>{name}</span><i>{count.toLocaleString('en')}</i></button></li>)}</ul>
      <label className="search side-find"><Search size={20} /><span className="sr-only">Find a category</span><input type="search" placeholder="Find a category" value={find} onChange={(e) => setFind(e.target.value)} /></label>
      {word ? (found.length ? <ul className="side-groups">{found.map(row)}</ul> : <p className="side-none">No category has that name.</p>) : (
        <div className="side-groups">{groups.map((g) => { const on = open.includes(g.name); return (
          <section key={g.name}>
            <h2><button type="button" aria-expanded={on} onClick={() => setOpen((o) => (on ? o.filter((x) => x !== g.name) : [...o, g.name]))}><span>{g.name}</span><ChevronDown size={16} /></button></h2>
            {on && <ul>{g.rows.map(row)}</ul>}
          </section>
        ); })}</div>
      )}
    </div>
  );
}

/** The same sidebar as a drawer, for narrow screens. */
export function Drawer({ open, onClose, ...props }: { open: boolean; onClose(): void } & Parameters<typeof Sidebar>[0]) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (open) ref.current!.showModal(); else ref.current!.close(); }, [open]);
  return (
    <dialog ref={ref} className="drawer" aria-label="Browse icons" onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      {open && <div><div className="drawer-head"><b>Browse icons</b><button type="button" className="ghost-button" aria-label="Close" onClick={onClose}><Close size={24} /></button></div><Sidebar {...props} /></div>}
    </dialog>
  );
}
