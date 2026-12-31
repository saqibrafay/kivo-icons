import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Heart, Menu, Search } from './ui';
import type { Variant } from '@kivo-icons/react';
import { Panel, Tile } from './Browser';
import { loadStyle } from './Art';
import list from './generated/index.json';
import nav from './generated/nav.json';
import { asksForLogo, LOGOS, closest, rank, STYLES, title, type Icon } from './library';
import { categories, Drawer, Sidebar, type View } from './Sidebar';
import { store } from './store';

const icons = list as unknown as Icon[];
// One tile per symbol. Its frames stay together, in the order the site offers them.
const SHAPES = ['plain', 'circle', 'triangle', 'square', 'badge', 'rhombus', 'hexagon', 'octagon', 'dashed-circle', 'dashed-square'];
const families = new Map<string, Icon[]>();
for (const i of icons) if (i.base) families.set(i.base, [...(families.get(i.base) ?? []), i]);
for (const list of families.values()) list.sort((a, b) => SHAPES.indexOf(a.shape!) - SHAPES.indexOf(b.shape!));
const shapesOf = (i: Icon) => (i.base ? families.get(i.base)! : [i]);
const isTile = (i: Icon) => !i.base || nav.first[i.base as keyof typeof nav.first] === i.id;
const tiles = icons.filter(isTile);
const tileOf = (i: Icon) => (isTile(i) ? i : shapesOf(i).find(isTile)!);
const moving = icons.filter((i) => i.motions.length).length;
const read = () => {
  const p = new URLSearchParams(location.search);
  const style = p.get('style') as Variant;
  const icon = p.get('icon') ?? '';
  return {
    q: p.get('q') ?? '',
    style: STYLES.includes(style) ? style : ('rounded' as Variant),
    category: categories.includes(p.get('category') ?? '') ? p.get('category')! : '',
    motion: p.has('motion'),
    saved: p.has('saved'),
    icon: icons.some((i) => i.id === icon) ? icon : '',
  };
};
// With every icon on the page, a group shows its first rows and opens on request.
const FIRST = 24, STEP = 240;
const readSaved = (): string[] => { try { return JSON.parse(localStorage.getItem('kivo-saved') ?? '[]'); } catch { return []; } };

export function Library({ say, message }: { say(m: string): void; message: string }) {
  const [f, setF] = useState(read);
  const [saved, setSaved] = useState(readSaved);
  const [open, setOpen] = useState<Record<string, number>>({});
  const [drawer, setDrawer] = useState(false);
  const wasOpen = useRef(!!f.icon);
  const patch = (p: Partial<typeof f>) => setF((x) => ({ ...x, ...p }));

  useEffect(() => {
    const p = new URLSearchParams();
    if (f.q) p.set('q', f.q);
    if (f.style !== 'rounded') p.set('style', f.style);
    if (f.category) p.set('category', f.category);
    if (f.motion) p.set('motion', '1');
    if (f.saved) p.set('saved', '1');
    if (f.icon) p.set('icon', f.icon);
    const q = p.toString();
    const url = `${location.pathname}${q ? `?${q}` : ''}${location.hash}`;
    const opened = f.icon && !wasOpen.current;
    wasOpen.current = !!f.icon;
    if (url === location.pathname + location.search + location.hash) return;
    // Opening an icon adds a step to the history, so the back button closes it.
    // After any other way of closing, that step stays and the next icon uses it.
    if (opened && !history.state?.icon) history.pushState({ icon: true }, '', url); else history.replaceState(history.state, '', url);
  }, [f]);
  useEffect(() => {
    const back = () => setF((x) => ({ ...x, icon: read().icon }));
    addEventListener('popstate', back);
    return () => removeEventListener('popstate', back);
  }, []);
  useEffect(() => store('kivo-saved', JSON.stringify(saved)), [saved]);

  const q = useDeferredValue(f.q.trim());
  useEffect(() => setOpen({}), [q, f.motion, f.saved]);
  const shown = useMemo(() => {
    // Saved icons keep the exact shape that was saved, so they are listed one by one.
    const base = f.saved ? icons.filter((i) => saved.includes(i.id)) : (f.motion || q ? icons : tiles).filter((i) => (!f.category || tileOf(i).category === f.category) && (!f.motion || i.motions.length > 0));
    if (!q) return base;
    const exact = base.map((i) => [rank(i, q), i] as const).filter(([r]) => r >= 0).sort((a, b) => a[0] - b[0] || +isTile(b[1]) - +isTile(a[1])).map(([, i]) => i);
    const found = exact.length ? exact : closest(base, q);
    if (f.saved) return found;
    // A search for "ethereum badge" shows the badge; the other shapes are one click away.
    const seen = new Set<string>();
    return found.filter((i) => { const key = i.base ?? i.id; return !seen.has(key) && seen.add(key); });
  }, [q, f.category, f.motion, f.saved, saved]);
  // The tile that stands for the open icon, which may be another shape of it.
  const picked = icons.find((i) => i.id === f.icon);
  const here = picked && (shown.find((i) => i.id === picked.id) ?? shown.find((i) => i.base && i.base === picked.base));
  // A link to one icon lands on that icon.
  useEffect(() => { if (here) document.getElementById(`icon-${here.id}`)?.scrollIntoView({ block: 'start', behavior: 'instant' }); }, []);
  // A search is one list with the best match first, and the animated icons are too few to split up. Otherwise icons sit in their categories.
  const groups = q || f.motion ? [{ name: q ? 'Results' : 'Animated icons', list: shown }] : categories.map((name) => ({ name, list: shown.filter((i) => i.category === name) })).filter((g) => g.list.length);
  const start = groups.length > 1 ? FIRST : STEP;
  // The picked icon is always drawn, even when it sits below the fold of its group.
  const upTo = (name: string, list: Icon[]) => Math.max(open[name] ?? start, list.findIndex((i) => i === here) + 1);
  const drawn = groups.flatMap(({ name, list }) => list.slice(0, upTo(name, list)));
  const packs = [...new Set(drawn.map((i) => i.pack))].join();
  // The grid keeps the old style until the new drawings on the page have arrived.
  const [style, setStyle] = useState(f.style);
  useEffect(() => {
    let current = true;
    loadStyle(f.style, drawn).then(() => { if (current) setStyle(f.style); }, () => say('The icons did not load. Check your connection.'));
    return () => { current = false; };
  }, [f.style, packs]);
  // The sidebar shows one thing at a time: a view or a category. A search stays on until it is cleared.
  const show = (p: Partial<typeof f>) => { patch({ category: '', motion: false, saved: false, icon: '', ...p }); setOpen({}); setDrawer(false); scrollTo({ top: 0, behavior: 'instant' }); };
  const view: View = f.motion ? 'motion' : f.saved ? 'saved' : 'all';
  const place = f.category || { all: 'All icons', motion: 'Animated icons', saved: 'Saved icons' }[view];
  const near = !!q && shown.length > 0 && !shown.some((i) => rank(i, q) >= 0);
  const scoped = place !== 'All icons';
  const side = { category: f.category, view, moving, saved: saved.length, onCategory: (category: string) => show({ category }), onView: (v: View) => show({ motion: v === 'motion', saved: v === 'saved' }) };
  const slot = document.getElementById('bar-search');
  const clear = { q: '', category: '', motion: false, saved: false };
  const openIcon = useCallback((icon: Icon) => setF((x) => ({ ...x, icon: icon.id })), []);
  const order = groups.flatMap((g) => g.list), spot = here ? order.indexOf(here) : -1;
  const closeIcon = () => patch({ icon: '' });
  // However it closes, the reader lands on the icon they looked at last.
  const last = useRef('');
  useEffect(() => {
    if (here) {
      last.current = here.id;
      // Its group stays open that far, so the tile is still there after the dialog closes.
      for (const { name, list } of groups) {
        const end = list.indexOf(here) + 1;
        if (end > start) setOpen((o) => (end > (o[name] ?? start) ? { ...o, [name]: end } : o));
      }
    }
    if (picked || !last.current) return;
    // An icon removed from the saved list has no tile left, so the first one takes the focus.
    const tile = document.querySelector<HTMLButtonElement>(`#icon-${last.current} button`) ?? document.querySelector<HTMLButtonElement>('.tile button');
    last.current = '';
    tile?.focus({ preventScroll: true });
    tile?.closest('.tile')!.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, [here, picked]);

  return (
    <main id="main" className="library">
      {slot && createPortal(<label className="search"><Search size={20} /><span className="sr-only">Search icons</span><input type="search" placeholder="Search icons" value={f.q} onChange={(e) => patch({ q: e.target.value })} /><kbd aria-hidden="true">/</kbd></label>, slot)}
      <aside aria-label="Browse icons"><Sidebar {...side} /></aside>
      <Drawer {...side} open={drawer} onClose={() => setDrawer(false)} />
      <div className="library-body">
        <div className="library-head">
          <div><h1>{place}</h1>
            <p role="status">{q ? near ? `No exact match for “${q}”. Closest icons:` : `${shown.length.toLocaleString('en')} for “${q}”` : `${shown.length.toLocaleString('en')} ${shown.length === 1 ? 'icon' : 'icons'}`}{!q && !scoped && `, ${icons.length.toLocaleString('en')} with every shape`}{q && scoped && <button type="button" onClick={() => show({})}>Search all icons</button>}</p></div>
          <button type="button" className="line-button small browse" onClick={() => setDrawer(true)}><Menu size={20} />Browse categories</button>
          <div className="looks" role="group" aria-label="Style">{STYLES.map((s) => <button key={s} type="button" aria-pressed={f.style === s} onPointerEnter={() => { loadStyle(s, drawn).catch(() => {}); }} onClick={() => patch({ style: s })}><Heart size={20} variant={s} />{title(s)}</button>)}</div>
        </div>
        {q && !f.saved && asksForLogo(q) && <p className="logo-note">Kivo has no company logos, because they belong to their companies. Find them on <a href={LOGOS}>Simple Icons</a> or the company’s own brand page.</p>}
        <div id="icons" tabIndex={-1}>
          {shown.length ? (
            groups.map(({ name, list }) => { const end = upTo(name, list), left = list.length - end; return (
              <section className="group" key={name} aria-label={name}>
                <h2 className={groups.length === 1 ? 'sr-only' : undefined}>{name} <span>{list.length.toLocaleString('en')}</span></h2>
                <ul className="grid">
                  {list.slice(0, end).map((i) => (
                    <Tile key={i.id} icon={i} name={title(!f.saved && i.base && isTile(i) ? i.base : i.id)} shapes={shapesOf(i).length} variant={style} onOpen={openIcon} />
                  ))}
                </ul>
                {left > 0 && <button type="button" className="line-button more" onClick={() => setOpen((o) => ({ ...o, [name]: end + STEP }))}>Show {Math.min(left, STEP).toLocaleString('en')} more<span className="sr-only"> in {name}</span></button>}
              </section>
            ); })
          ) : (
            <div className="empty"><p>{f.saved && !saved.length ? 'Nothing saved yet. Use the heart on any icon.' : asksForLogo(q) ? 'No icon matches.' : 'No icon matches. Try a simpler word.'}</p><button type="button" className="line-button" onClick={() => patch(clear)}>Clear filters</button></div>
          )}
        </div>
      </div>
      {picked && <Panel icon={picked} shapes={shapesOf(picked)} variant={f.style} saved={saved.includes(picked.id)} message={message} say={say}
        back={order[spot - 1]} next={spot < 0 ? undefined : order[spot + 1]} onStep={openIcon} onShape={openIcon} onPick={(s) => patch({ style: s })} onClose={closeIcon}
        onSave={() => setSaved((s) => (s.includes(picked.id) ? s.filter((x) => x !== picked.id) : [...s, picked.id]))} />}
    </main>
  );
}
