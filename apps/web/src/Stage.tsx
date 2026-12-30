import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ComponentType, type RefAttributes } from 'react';
import type { IconProps } from '@kivo-icons/react';
import * as MotionIcons from '@kivo-icons/react/motion';
import type { MotionHandle } from '@kivo-icons/react/motion';
import { sampleMatrix } from '../../../runtime/sample.js';
import { Art } from './Art';
import { title, type Icon, type Motion, type Track } from './library';

type Moving = ComponentType<Record<string, unknown> & RefAttributes<MotionHandle>>;

/** Outlines of each moving part at its extreme poses, like an animator's onion skin. */
export function Ghosts({ motion, id = 'ghost-clip' }: { motion: Motion; id?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const [paths, setPaths] = useState<Record<string, string[]>>({});
  useLayoutEffect(() => {
    const parts = ref.current!.parentElement!.querySelectorAll<SVGGElement>('.subject [data-part]');
    setPaths(Object.fromEntries([...parts].map((g) => [g.dataset.part!, [...g.querySelectorAll('path')].map((p) => p.getAttribute('d')!)])));
  }, [motion]);
  const clip = Object.values(motion.overrides?.rounded ?? {})[0]?.clip;
  const poses = (t: Track) => t.keyframes.filter((k, i, all) => k.value !== all[0].value && all.findIndex((x) => x.value === k.value) === i).slice(0, 4);
  return (
    <svg ref={ref} className="ghosts" viewBox="0 0 24 24" aria-hidden="true">
      {clip && <clipPath id={id}><path d={clip} /></clipPath>}
      <g clipPath={clip && `url(#${id})`}>
        {motion.parts.map((t) => poses(t).map((k) => (
          <g key={t.part + k.at} transform={`matrix(${sampleMatrix(t, k.at).join(' ')})`}>
            {(paths[t.part] ?? []).map((d) => <path key={d} d={d} vectorEffect="non-scaling-stroke" />)}
          </g>
        )))}
      </g>
    </svg>
  );
}

export function Stage({ icon, motion, paint, duration, dir, playOnChange }: { icon: Icon; motion?: Motion; paint: IconProps; duration: number; dir: 'ltr' | 'rtl'; playOnChange?: boolean }) {
  const subject = useRef<MotionHandle>(null);
  const board = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const frame = useRef(0);
  const Mover = (MotionIcons as unknown as Record<string, Moving>)[icon.component];

  const show = useCallback((p: number) => {
    subject.current?.seek(p);
    board.current?.style.setProperty('--p', String(p));
    if (range.current) {
      range.current.value = String(Math.round(p * 100));
      range.current.setAttribute('aria-valuetext', `${Math.round(p * duration)} of ${duration} milliseconds`);
    }
  }, [duration]);
  const play = useCallback(() => {
    cancelAnimationFrame(frame.current);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { show(0); return; }
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.max(Math.min((now - start) / duration, 1), 0);
      show(p < 1 ? p : 0);
      if (p < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, [duration, show]);
  useEffect(() => () => cancelAnimationFrame(frame.current), [motion, duration]);

  const shown = useRef(icon);
  useEffect(() => { if (playOnChange && shown.current !== icon) { shown.current = icon; play(); } }, [icon, play, playOnChange]);

  return (
    <div className="stage-col" ref={board}>
      <div className="stage">
        {motion ? <><Ghosts motion={motion} /><Mover key={icon.id} ref={subject} className="subject" {...paint} size="100%" animation={motion.id} trigger="manual" duration={duration} /></> : <Art icon={icon} {...paint} size="100%" dir={dir} />}
      </div>
      {motion && (
        <div className="timeline">
          <button type="button" className="play" onClick={play}>Play</button>
          <div className="lanes">
            {motion.parts.map((t) => (
              <div className="lane" key={t.part}><span>{t.part.replaceAll('-', ' ')}</span><div className="track" aria-hidden="true">{t.keyframes.map((k) => <i key={k.at} style={{ left: `${k.at * 100}%` }} />)}</div></div>
            ))}
            <div className="lane scrub"><span>{duration} ms</span>
              <input ref={range} type="range" min="0" max="100" defaultValue="0" aria-label={`${title(icon.id)} ${motion.name.toLowerCase()} position`} onChange={(e) => { cancelAnimationFrame(frame.current); show(+e.target.value / 100); }} />
            </div>
            <b className="playhead" aria-hidden="true" />
          </div>
        </div>
      )}
    </div>
  );
}
