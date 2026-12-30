import { forwardRef, useSyncExternalStore } from 'react';
import type { IconProps, Variant } from '@kivo-icons/react';
import { renderPath, rootProps } from '../../../packages/react/src/create-icon';
import type { PartData } from '../../../packages/react/src/types';
import site from './generated/site.json';
import type { Icon } from './library';

type Set = Partial<Record<Variant, PartData[]>>;
const art: Record<string, Set> = { ...(site as unknown as { art: Record<string, Set> }).art };
/** Adds drawings that came with the page. */
export const seed = (more: Record<string, Set>) => { for (const [id, s] of Object.entries(more)) art[id] = { ...s, ...art[id] }; };
const listeners = new globalThis.Set<() => void>();
const pending = new Map<string, Promise<void>>();
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };

const load = (file: string, put: (data: never) => void) => {
  if (!pending.has(file)) pending.set(file, fetch(`art/${file}.json`).then((r) => { if (!r.ok) throw new Error(`${file} did not load`); return r.json(); }).then((d) => { put(d as never); listeners.forEach((f) => f()); }).catch((e) => { pending.delete(file); throw e; }));
  return pending.get(file)!;
};
/** The drawings of these icons in one style, for the grid. */
export const loadStyle = (s: Variant, icons: Icon[]) => Promise.all([...new globalThis.Set(icons.map((i) => i.pack ?? 0))].map((n) => load(`${s}/${n}`, (d: Record<string, PartData[]>) => { for (const [id, parts] of Object.entries(d)) (art[id] ??= {})[s] = parts; })));
/** One icon in every style, for its panel. */
export const loadIcon = (id: string) => load(`icon/${id}`, (d: Set) => { art[id] = { ...art[id], ...d }; });
export const useReady = (id: string) => useSyncExternalStore(subscribe, () => Object.keys(art[id] ?? {}).length === 4);

/** Draws like the package component, from data that loads when it is needed. Keeps its size while empty. */
export const Art = forwardRef<SVGSVGElement, IconProps & { icon: Icon }>(({ icon, ...props }, ref) => {
  const variant = props.variant ?? 'rounded';
  const parts = useSyncExternalStore(subscribe, () => art[icon.id]?.[variant]);
  return (
    <svg ref={ref} {...rootProps({ name: icon.component, mirror: icon.rtl === 'mirror', variants: {} as Record<Variant, PartData[]> }, props)}>
      {parts?.map((part) => part.paths.map((p, i) => renderPath(p, i, props)))}
    </svg>
  );
});
