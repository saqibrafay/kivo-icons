import { memo, useEffect, useRef, useState, type ComponentType, type KeyboardEvent, type RefAttributes } from 'react';
import type { IconProps, Variant } from '@kivo-icons/react';
import * as MotionIcons from '@kivo-icons/react/motion';
import type { MotionHandle, Trigger } from '@kivo-icons/react/motion';
import { ChevronLeft, ChevronRight, Close, Download, Heart } from './ui';
import { Art, loadIcon, useReady } from './Art';
import { STYLES, title, type Icon } from './library';
import { Install } from './Install';
import { snippets } from './snippets';
import { Stage } from './Stage';

export interface Look { variant: Variant; size: number; color: string; secondary: string; stroke: number; duration: number; trigger: Trigger; moving: boolean }

export const saveFile = (blob: Blob, name: string) => {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};

type Moving = ComponentType<Record<string, unknown> & RefAttributes<MotionHandle>>;

/** One icon in the grid. Icons with a motion in the current style play it on hover and focus. */
export const Tile = memo(function Tile({ icon, name, shapes, variant, onOpen }: { icon: Icon; name: string; shapes: number; variant: Variant; onOpen(icon: Icon): void }) {
  const ref = useRef<MotionHandle>(null);
  const motion = icon.motions.find((m) => m.styles.includes(variant));
  const Mover = (MotionIcons as unknown as Record<string, Moving>)[icon.component];
  const play = () => ref.current?.play();
  return (
    <li className="tile" id={`icon-${icon.id}`}>
      <button type="button" aria-haspopup="dialog" onClick={() => onOpen(icon)} onPointerEnter={play} onFocus={play}>
        {motion ? <Mover ref={ref} size={48} variant={variant} animation={motion.id} trigger="manual" /> : <Art icon={icon} size={48} variant={variant} />}
        <span>{name}</span>
        {icon.motions.length > 0 && <i className="badge">Motion</i>}
        {shapes > 1 && <i className="count">{shapes} shapes</i>}
      </button>
    </li>
  );
});

const SHAPE_NAMES: Record<string, string> = { plain: 'Plain', 'dashed-circle': 'Dashed', 'dashed-square': 'Dashed square' };
/** `shapes` holds the same symbol in every frame it comes in. `onStep` is missing at either end of the list. */
interface Props { icon: Icon; shapes: Icon[]; variant: Variant; saved: boolean; message: string; back?: Icon; next?: Icon; onShape(i: Icon): void; onStep(i: Icon): void; onClose(): void; onPick(v: Variant): void; onSave(): void; say(m: string): void }

/** One icon in a dialog, over the blurred page. */
export function Panel({ icon, shapes, variant, saved, message, back, next, onShape, onStep, onClose, onPick, onSave, say }: Props) {
  const box = useRef<HTMLDialogElement>(null);
  const ready = useReady(icon.id);
  const name = title(icon.id);
  useEffect(() => {
    // The page keeps the width of its scrollbar while it cannot scroll, so nothing behind the dialog moves.
    const root = document.documentElement;
    root.style.setProperty('--scrollbar', `${innerWidth - root.clientWidth}px`);
    if (!box.current!.open) box.current!.showModal();
  }, []);
  useEffect(() => {
    Promise.all([icon, ...shapes].map((i) => loadIcon(i.id))).catch(() => say('This icon did not load. Check your connection.'));
    // The neighbors are ready before anyone steps to them.
    for (const i of [back, next]) if (i) loadIcon(i.id).catch(() => {});
  }, [icon]);
  const keys = (e: KeyboardEvent) => {
    const to = e.key === 'ArrowLeft' ? back : e.key === 'ArrowRight' ? next : undefined;
    if (!to || e.altKey || e.ctrlKey || e.metaKey || (e.target as HTMLElement).closest('input, select, pre, [role=tab]')) return;
    e.preventDefault();
    onStep(to);
  };
  const close = () => { box.current!.close(); onClose(); };
  return (
    <dialog ref={box} className="work" aria-labelledby="work-name" onKeyDown={keys} onClose={onClose} onPointerDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="work-box">
        <div className="work-head">
          <div aria-live="polite"><h2 id="work-name">{name}</h2><p>{icon.category}</p></div>
          <button type="button" className="keep" aria-label={back ? `Previous icon, ${title(back.id)}` : 'Previous icon'} disabled={!back} onClick={() => onStep(back!)}><ChevronLeft size={24} /></button>
          <button type="button" className="keep" aria-label={next ? `Next icon, ${title(next.id)}` : 'Next icon'} disabled={!next} onClick={() => onStep(next!)}><ChevronRight size={24} /></button>
          <button type="button" className="keep" aria-pressed={saved} aria-label={`${saved ? 'Remove' : 'Save'} ${name}`} onClick={onSave}><Heart size={24} variant={saved ? 'solid' : 'rounded'} /></button>
          <button type="button" className="keep" aria-label={`Close ${name}`} onClick={close}><Close size={24} /></button>
        </div>
        <Workshop icon={icon} shapes={shapes} variant={variant} ready={ready} onShape={onShape} onPick={onPick} say={say} />
      </div>
      <p className="toast" role="status">{message}</p>
    </dialog>
  );
}

function Workshop({ icon, shapes, variant, ready, onShape, onPick, say }: Pick<Props, 'icon' | 'shapes' | 'variant' | 'onShape' | 'onPick' | 'say'> & { ready: boolean }) {
  const motion = icon.motions[0];
  const [size, setSize] = useState(24);
  const [color, setColor] = useState('');
  const [secondary, setSecondary] = useState('');
  const [stroke, setStroke] = useState(1.5);
  const [picked, setDuration] = useState(0);
  const duration = picked || (motion?.duration ?? 0);
  const [trigger, setTrigger] = useState<Trigger>('hover');
  const [rtl, setRtl] = useState(false);
  const [tab, setTab] = useState('react');
  const [inline, setInline] = useState('');
  // Size, color and stroke stay while stepping through icons. Timing and direction belong to one icon.
  useEffect(() => { setDuration(0); setRtl(false); }, [icon]);
  const still = useRef<SVGSVGElement>(null);
  const ink = getComputedStyle(document.documentElement).getPropertyValue('--kivo-action').trim().toLowerCase();

  const moving = !!motion && motion.styles.includes(variant);
  const look: Look = { variant, size, color, secondary, stroke, duration, trigger, moving };
  const dir = rtl ? 'rtl' as const : 'ltr' as const;
  const paint: IconProps = { variant, color: color || undefined, strokeWidth: stroke, secondaryColor: secondary || undefined };

  const markup = (forFile: boolean) => {
    const el = still.current!.cloneNode(true) as SVGSVGElement;
    el.removeAttribute('focusable');
    if (!rtl) el.removeAttribute('style');
    el.setAttribute('width', String(size)); el.setAttribute('height', String(size));
    const fixed = color || (forFile ? '#251d20' : '');
    return fixed ? el.outerHTML.replaceAll('currentColor', fixed) : el.outerHTML;
  };
  useEffect(() => { setInline(markup(false)); }, [icon, variant, ready, size, color, secondary, stroke, rtl]);

  const file = `${icon.id}-${variant}-${size}`;
  const png = async () => {
    const img = new Image();
    img.src = `data:image/svg+xml,${encodeURIComponent(markup(true))}`;
    await img.decode();
    const c = Object.assign(document.createElement('canvas'), { width: size, height: size });
    c.getContext('2d')!.drawImage(img, 0, 0, size, size);
    c.toBlob((b) => { if (b) { saveFile(b, `${file}.png`); say('PNG downloaded'); } });
  };
  const code = snippets(icon, look, inline);
  const active = code.find((c) => c.id === tab)!;
  const copy = async () => {
    try { await navigator.clipboard.writeText(active.code); say(`${active.name} code copied`); }
    catch { say('Copy was blocked. Select the code instead.'); }
  };

  return (
    <>
      <div className="work-body">
        <div className="work-show">
          <Stage key={icon.id} icon={icon} motion={moving ? motion : undefined} paint={paint} duration={duration} dir={dir} />
          <span hidden><Art icon={icon} ref={still} {...paint} color={undefined} dir={dir} /></span>
          <div className="sizes">
            {(['light', 'dark'] as const).map((t) => (
              <div key={t} data-surface={t}>{[16, 20, 24, 32].map((s) => <Art icon={icon} key={s} {...paint} size={s} dir={dir} />)}</div>
            ))}
            <p>Shown at 16, 20, 24 and 32 px</p>
          </div>
        </div>
        <div className="work-set">
          <div className="drawings" role="group" aria-label="Style">
            {STYLES.map((s) => <button key={s} type="button" aria-pressed={s === variant} onClick={() => onPick(s)}><Art icon={icon} size={32} variant={s} /><span>{title(s)}</span></button>)}
          </div>
          {shapes.length > 1 && (
            <div className="shapes" role="group" aria-label="Shape">
              {shapes.map((s) => <button key={s.id} type="button" aria-pressed={s.id === icon.id} onClick={() => onShape(s)}><Art icon={s} size={24} variant={variant} />{SHAPE_NAMES[s.shape!] ?? title(s.shape!)}</button>)}
            </div>
          )}
          <fieldset className="controls">
            <legend className="sr-only">Appearance</legend>
            <label><span>Size</span><select value={size} onChange={(e) => setSize(+e.target.value)}>{[16, 20, 24, 32, 48, 64, 128, 256].map((s) => <option key={s} value={s}>{s} px</option>)}</select></label>
            <label><span>Color</span><i><input type="color" value={color || ink} onChange={(e) => setColor(e.target.value)} />{color ? <button type="button" onClick={() => setColor('')}>Inherit</button> : 'Inherited'}</i></label>
            {variant !== 'solid' && <label><span>Stroke</span><i><input type="range" min="1" max="2" step="0.25" value={stroke} onChange={(e) => setStroke(+e.target.value)} /><output>{stroke}</output></i></label>}
            {variant === 'duotone' && <label><span>Second tone</span><i><input type="color" value={secondary || color || ink} onChange={(e) => setSecondary(e.target.value)} />{secondary ? <button type="button" onClick={() => setSecondary('')}>Match</button> : 'Matches'}</i></label>}
            {moving && <label><span>Duration</span><i><input type="range" min="300" max="1600" step="50" value={duration} onChange={(e) => setDuration(+e.target.value)} /><output>{duration}</output></i></label>}
            {moving && <label><span>Plays on</span><select value={trigger} onChange={(e) => setTrigger(e.target.value as Trigger)}><option value="hover">Hover and focus</option><option value="press">Press</option><option value="manual">Button only</option></select></label>}
            {icon.rtl === 'mirror' && <label><span>Right-to-left</span><i><input type="checkbox" checked={rtl} onChange={(e) => setRtl(e.target.checked)} /></i></label>}
            {!color && <p>SVG and PNG files download in near-black until you pick a color.</p>}
          </fieldset>
          {motion && !moving && <p className="hint">{motion.name} works in the rounded style. <button type="button" onClick={() => onPick('rounded')}>Switch to rounded</button></p>}
          <div className="code">
            <div className="tabs" role="tablist" aria-label="Language" onKeyDown={(e) => {
              const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
              if (!step) return;
              e.preventDefault();
              const next = code[(code.findIndex((c) => c.id === tab) + step + code.length) % code.length].id;
              setTab(next); document.getElementById(`tab-${next}`)?.focus();
            }}>
              {code.map((c) => <button key={c.id} id={`tab-${c.id}`} type="button" role="tab" aria-selected={c.id === tab} aria-controls="code-panel" tabIndex={c.id === tab ? 0 : -1} onClick={() => setTab(c.id)}>{c.name}</button>)}
            </div>
            <div id="code-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>{active.install && <Install command={active.install} say={say} />}<pre tabIndex={0}><code>{active.code}</code></pre>{!active.install && <p>{active.note}</p>}</div>
          </div>
        </div>
      </div>
      <div className="take">
        <button type="button" className="solid-button" disabled={!ready} onClick={copy}>Copy {active.name} code</button>
        <button type="button" className="line-button" aria-label="Download static SVG" disabled={!ready} onClick={() => { saveFile(new Blob([markup(true)], { type: 'image/svg+xml' }), `${file}.svg`); say('SVG downloaded'); }}><Download size={20} />SVG</button>
        <button type="button" className="line-button" aria-label="Download static PNG" disabled={!ready} onClick={png}><Download size={20} />PNG</button>
      </div>
    </>
  );
}
