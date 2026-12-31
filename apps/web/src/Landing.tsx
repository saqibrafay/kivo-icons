import { useEffect, useRef, useState, type ComponentType, type KeyboardEvent, type RefAttributes } from 'react';
import { ArrowRight, Check, Clock, Copy, Download, Search } from './ui';
import type { Variant } from '@kivo-icons/react';
import * as MotionIcons from '@kivo-icons/react/motion';
import type { MotionHandle } from '@kivo-icons/react/motion';
import { saveFile } from './Browser';
import { Art } from './Art';
import front from './front.json';
import { library, mb, STYLES, title, type Icon } from './library';
import { snippets } from './snippets';
import { Install } from './Install';
import { Ghosts, Stage } from './Stage';
import support from './support.json';

type Moving = ComponentType<Record<string, unknown> & RefAttributes<MotionHandle>>;
const Movers = MotionIcons as unknown as Record<string, Moving>;
const get = (id: string) => library.icons.find((i) => i.id === id)!;
const page = (id: string) => `icons?icon=${id}`;
// Reading order of the rail: the icons that say the most about the set come first.
const lead = front.lead;
const moving = [...lead.map(get), ...library.icons.filter((i) => i.motions.length && !lead.includes(i.id))];

const clean = (el: SVGSVGElement, color?: string) => {
  const c = el.cloneNode(true) as SVGSVGElement;
  c.removeAttribute('focusable'); c.removeAttribute('style'); c.setAttribute('width', '24'); c.setAttribute('height', '24');
  return color ? c.outerHTML.replaceAll('currentColor', color) : c.outerHTML;
};

function Hero({ say }: { say(m: string): void }) {
  const [icon, setIcon] = useState(moving[0]);
  const [stroke, setStroke] = useState(1.5);
  const subject = useRef<MotionHandle>(null);
  const still = useRef<SVGSVGElement>(null);
  const motion = icon.motions[0];
  const Mover = Movers[icon.component];
  const first = useRef(true);
  useEffect(() => {
    const t = setTimeout(() => subject.current?.play(), first.current ? 700 : 60);
    first.current = false;
    return () => clearTimeout(t);
  }, [icon]);
  const code = `<${icon.component} animation="${motion.id}"${stroke === 1.5 ? '' : ` strokeWidth={${stroke}}`} />`;
  const copy = async () => { try { await navigator.clipboard.writeText(code); say('Code copied'); } catch { say('Copy was blocked. Select the code instead.'); } };

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-text">
        <h1 id="hero-title">Icons in <em>motion.</em></h1>
        <p>Choose an icon, adjust its stroke and preview the animation. {library.total.toLocaleString('en')} original icons for work, travel, food, faith and more, each in four styles. {moving.length} of them move so far.</p>
        <div className="actions">
          <a className="solid-button" href="icons">Browse all icons<ArrowRight size={20} /></a>
          <a className="line-button" href={library.zips.svg.url} download>All SVG files, {mb(library.zips.svg)}</a>
        </div>
        <p className="fact">Free under the MIT license</p>
      </div>

      <div className="booth">
        <button type="button" className="booth-stage" onClick={() => subject.current?.play()} aria-label={`Play ${title(icon.id)}, ${motion.name.toLowerCase()}`}>
          <span className="booth-art"><Ghosts motion={motion} id="hero-clip" /><Mover key={icon.id} ref={subject} className="subject" size="100%" strokeWidth={stroke} animation={motion.id} trigger="manual" /></span>
        </button>
        <p className="booth-name"><b>{title(icon.id)}</b> {motion.description}</p>
        <div className="rail" role="group" aria-label="Choose an icon">
          {moving.map((i) => {
            return <button key={i.id} type="button" aria-pressed={i === icon} aria-label={title(i.id)} title={title(i.id)} onClick={() => (i === icon ? subject.current?.play() : setIcon(i))}><Art icon={i} size={28} /></button>;
          })}
        </div>
      </div>

      <div className="line-bar">
        <code>{code}</code>
        <button type="button" className="ghost-button" onClick={copy} aria-label="Copy code"><Copy size={20} /></button>
        <label><span>Stroke</span><input type="range" min="1" max="2" step="0.25" value={stroke} onChange={(e) => setStroke(+e.target.value)} /><output>{stroke}</output></label>
        <span hidden><Art icon={icon} ref={still} strokeWidth={stroke} /></span>
        <button type="button" className="solid-button" onClick={() => { saveFile(new Blob([clean(still.current!, '#251d20')], { type: 'image/svg+xml' }), `${icon.id}.svg`); say(`${title(icon.id)} SVG downloaded in near-black`); }}>Download this icon</button>
      </div>
    </section>
  );
}

const count = (name: string) => library.categories.find((c) => c.name === name)!.count;
const Shelves = () => (
  <section className="block" aria-labelledby="shelves-title">
    <h2 id="shelves-title">Drawn for how people live, pay and pray</h2>
    <div className="shelves">
      {front.shelves.map(({ title: name, category, text, size, ids }) => (
        <article key={category} className="shelf">
          <h3>{name}</h3>
          <p>{text}</p>
          <ul>
            {ids.map(get).map((i) => <li key={i.id}><a href={page(i.id)}><Art icon={i} size={size} strokeWidth={size > 48 ? 1.25 : 1.5} /><span>{title(i.id)}</span></a></li>)}
          </ul>
          <a className="text-link" href={`icons?category=${encodeURIComponent(category)}`}>See all {count(category)}<span className="sr-only"> {category.toLowerCase()} icons</span><ArrowRight size={20} /></a>
        </article>
      ))}
    </div>
  </section>
);

const about: Record<Variant, string> = {
  rounded: 'Soft ends and corners. The default, and the one that moves.',
  sharp: 'Square ends and straight cuts, for tighter, stricter layouts.',
  solid: 'Filled shapes that hold up small and mark the active tab.',
  duotone: 'A line drawing over a second tone you can recolor.',
};
const samples = front.samples.map(get);
function Styles() {
  const [icon, setIcon] = useState(samples[0]);
  return (
    <section className="block" id="styles" aria-labelledby="styles-title">
      <div className="block-head">
        <div><h2 id="styles-title">One idea, four drawings</h2><p>Each style is drawn on its own, not made by a filter. Switch between them without the meaning changing.</p></div>
        <div className="picks" role="group" aria-label="Choose an icon">
          {samples.map((s) => <button key={s.id} type="button" aria-pressed={s === icon} aria-label={title(s.id)} title={title(s.id)} onClick={() => setIcon(s)}><Art icon={s} size={28} /></button>)}
        </div>
      </div>
      <ul className="styles">
        {STYLES.map((s) => <li key={s}><a href={`icons?style=${s}&icon=${icon.id}`}><Art icon={icon} variant={s} size="100%" /><h3>{title(s)}</h3><p>{about[s]}</p></a></li>)}
      </ul>
    </section>
  );
}

const shows = front.shows.map(get);
function Motion() {
  const [icon, setIcon] = useState(shows[0]);
  const motion = icon.motions[0];
  return (
    <section className="block parts" id="motion" aria-labelledby="motion-title">
      <Stage icon={icon} motion={motion} paint={{ variant: 'rounded', strokeWidth: 1.5 }} duration={motion.duration} dir="ltr" playOnChange />
      <div>
        <h2 id="motion-title">Every moving part has a name</h2>
        <p>The lid opens. The card slides. Only the part that should move does, and it always comes back to the still icon. Drag the playhead to stop at any moment.</p>
        <div className="shows" role="group" aria-label="Choose a motion">
          {shows.map((s) => <button key={s.id} type="button" aria-pressed={s === icon} onClick={() => setIcon(s)}><Art icon={s} size={32} /><span><b>{s.motions[0].name}</b>{s.motions[0].description}</span></button>)}
        </div>
        <a className="text-link" href="icons?motion=1">See all {moving.length} animated icons<ArrowRight size={20} /></a>
      </div>
    </section>
  );
}

const rows: Record<string, string> = { react: 'React on web', expo: 'Expo on Android and iOS', html: 'Plain HTML', kotlin: 'Kotlin on Android', python: 'Python', java: 'Java', rust: 'Rust' };
function Platforms({ say }: { say(m: string): void }) {
  const icon: Icon = get('wallet');
  const still = useRef<SVGSVGElement>(null);
  const [inline, setInline] = useState('');
  const fromHash = () => { const id = location.hash.replace('#platforms-', ''); return id in rows ? id : ''; };
  const [tab, setTab] = useState(() => fromHash() || 'react');
  useEffect(() => { setInline(clean(still.current!)); }, []);
  useEffect(() => {
    const go = () => { const id = fromHash(); if (id) { setTab(id); document.getElementById('platforms')!.scrollIntoView(); } };
    go(); addEventListener('hashchange', go);
    return () => removeEventListener('hashchange', go);
  }, []);
  const all = snippets(icon, { variant: 'rounded', size: 24, color: '', secondary: '', stroke: 1.5, duration: icon.motions[0].duration, trigger: 'hover', moving: true }, inline);
  const active = all.find((c) => c.id === tab)!;
  const status = (id: string) => support.find((s) => s.platform === rows[id])!;
  const keys = (e: KeyboardEvent) => {
    const step = ['ArrowDown', 'ArrowRight'].includes(e.key) ? 1 : ['ArrowUp', 'ArrowLeft'].includes(e.key) ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = all[(all.findIndex((c) => c.id === tab) + step + all.length) % all.length].id;
    setTab(next); document.getElementById(`use-${next}`)?.focus();
  };
  const copy = async () => { try { await navigator.clipboard.writeText(active.code); say(`${active.name} code copied`); } catch { say('Copy was blocked. Select the code instead.'); } };
  return (
    <section className="block" id="platforms" aria-labelledby="platforms-title">
      <div className="block-head"><div><h2 id="platforms-title">Use it where you build</h2><p>Components for React and Expo, and plain files for everything else. Each one says how far we have tested it.</p></div></div>
      <span hidden><Art icon={icon} ref={still} /></span>
      <div className="use">
        <div role="tablist" aria-label="Platform" aria-orientation="vertical" onKeyDown={keys}>
          {all.map((c) => { const s = status(c.id); return (
            <button key={c.id} id={`use-${c.id}`} type="button" role="tab" aria-selected={c.id === tab} aria-controls="use-panel" tabIndex={c.id === tab ? 0 : -1} onClick={() => setTab(c.id)}>
              <b>{c.name}</b><span>{s.ok ? <Check size={20} /> : <Clock size={20} />}{s.status}</span>
            </button>
          ); })}
        </div>
        <div className="use-panel" id="use-panel" role="tabpanel" aria-labelledby={`use-${tab}`}>
          {active.install && <Install command={active.install} say={say} />}
          <pre tabIndex={0}><code>{active.code}</code></pre>
          <div><p>{active.note}</p><button type="button" className="solid-button" onClick={copy}>Copy {active.name} code</button></div>
        </div>
      </div>
    </section>
  );
}

const wall = library.wall.map(get);
const Wall = () => (
  <section className="block wall-block" aria-labelledby="wall-title">
    <h2 id="wall-title">Find the one you need</h2>
    <p>A few of the {library.total.toLocaleString('en')}. Search by name or by what people call it.</p>
    <form className="big-search" action="icons" role="search">
      <Search size={24} /><label className="sr-only" htmlFor="wall-q">Search icons</label>
      <input id="wall-q" name="q" type="search" placeholder="Try tuk tuk or tasbih" />
      <button className="solid-button">Search</button>
    </form>
    {/* A shortcut for pointers. Keyboard and screen reader users get the same icons, named, in the library. */}
    <div className="wall" aria-hidden="true">
      {wall.map((i) => <a key={i.id} href={page(i.id)} tabIndex={-1} title={title(i.id)}><Art icon={i} size={32} /></a>)}
    </div>
    <div className="actions"><a className="solid-button" href="icons">Open the library<ArrowRight size={20} /></a><a className="line-button" href={library.zips.svg.url} download><Download size={20} />All SVG files, {mb(library.zips.svg)}</a></div>
  </section>
);

export const Landing = ({ say }: { say(m: string): void }) => <main id="main"><Hero say={say} /><Shelves /><Styles /><Motion /><Platforms say={say} /><Wall /></main>;
