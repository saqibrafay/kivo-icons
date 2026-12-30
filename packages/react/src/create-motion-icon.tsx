import { forwardRef, useEffect, useId, useImperativeHandle, useMemo, useRef } from 'react';
import { renderPath, rootProps, type IconProps } from './create-icon.js';
import type { IconData, MotionData, TrackData, Variant } from './types.js';

/** hover also plays on keyboard focus. mount and manual never play on interaction. */
export type Trigger = 'hover' | 'press' | 'mount' | 'manual';

export interface MotionHandle {
  play(): void;
  /** Stops and returns to the resting pose. */
  stop(): void;
  /** Holds the pose at progress 0 to 1. */
  seek(progress: number): void;
  readonly element: SVGSVGElement | null;
}

interface MotionOnly<M extends string> {
  animation: M;
  trigger?: Trigger;
  /** Milliseconds for one play. Defaults to the timing the motion was designed for. */
  duration?: number;
  loop?: boolean;
}
type Still = { animation?: undefined; trigger?: undefined; duration?: undefined; loop?: undefined };

/** Only styles with a reviewed motion accept `animation`. */
export type MotionIconProps<M extends string, S extends Variant> =
  | (Omit<IconProps, 'variant'> & { variant?: S } & MotionOnly<M>)
  | (IconProps & Still);

const css = (t: TrackData, v: number) => (t.property === 'rotate' ? `rotate(${v}deg)` : t.property === 'scale' ? `scale(${v})` : `${t.property}(${v}px)`);
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createMotionIcon<M extends string, S extends Variant>(data: IconData, motions: Record<M, MotionData>) {
  const Icon = forwardRef<MotionHandle, MotionIconProps<M, S>>((props, ref) => {
    const { animation, trigger = 'hover', duration, loop = false, ...icon } = props as IconProps & Partial<MotionOnly<M>>;
    const variant = icon.variant ?? 'rounded';
    const motion = animation && motions[animation];
    const svg = useRef<SVGSVGElement>(null);
    const running = useRef<Animation[]>([]);
    const clipId = useId();

    const handle = useMemo<MotionHandle>(() => {
      const stop = () => { running.current.forEach((a) => a.cancel()); running.current = []; };
      const start = (iterations: number) => {
        stop();
        if (!motion || !svg.current) return;
        running.current = motion.parts.map((t) => {
          const el = svg.current!.querySelector<SVGGElement>(`[data-part="${t.part}"]`)!;
          return el.animate(
            t.keyframes.map((k) => ({ offset: k.at, transform: css(t, k.value), easing: `cubic-bezier(${t.curve})` })),
            { duration: duration ?? motion.duration, iterations },
          );
        });
      };
      return {
        play: () => { if (!reduced() && !document.hidden) start(loop ? Infinity : 1); },
        stop,
        seek: (p) => { start(1); running.current.forEach((a) => { a.pause(); a.currentTime = Math.min(Math.max(p, 0), 0.99999) * (duration ?? motion!.duration); }); },
        get element() { return svg.current; },
      };
    }, [motion, duration, loop]);
    useImperativeHandle(ref, () => handle, [handle]);

    useEffect(() => {
      const el = svg.current;
      if (!el || !motion) return;
      // A parent control owns the interaction, so the whole button is the target.
      const host: Element = el.closest('button, a, [role="button"]') ?? el;
      const focus = () => { if (host.matches(':focus-visible')) handle.play(); };
      const hide = () => { if (document.hidden) handle.stop(); };
      const query = matchMedia('(prefers-reduced-motion: reduce)');
      const settle = () => { if (query.matches) handle.stop(); };
      if (trigger === 'hover') { host.addEventListener('pointerenter', handle.play); host.addEventListener('focus', focus); }
      if (trigger === 'press') host.addEventListener('click', handle.play);
      if (trigger === 'mount') handle.play();
      document.addEventListener('visibilitychange', hide);
      query.addEventListener('change', settle);
      return () => {
        host.removeEventListener('pointerenter', handle.play);
        host.removeEventListener('focus', focus);
        host.removeEventListener('click', handle.play);
        document.removeEventListener('visibilitychange', hide);
        query.removeEventListener('change', settle);
        handle.stop();
      };
    }, [handle, motion, trigger, variant]);

    return (
      <svg ref={svg} {...rootProps(data, icon)}>
        {data.variants[variant].map((part) => {
          const track = motion?.parts.find((t) => t.part === part.id);
          const swap = motion?.overrides[variant]?.[part.id];
          const paths = swap ? swap.paths.map((d) => ({ d })) : part.paths;
          const group = (
            <g key={part.id} data-part={part.id} style={track && { transformBox: 'view-box', transformOrigin: `${track.pivot[0]}px ${track.pivot[1]}px` }}>
              {paths.map((p, i) => renderPath(p, i, icon))}
            </g>
          );
          if (!swap?.clip) return group;
          const id = `${clipId}${part.id}`;
          return (
            <g key={part.id} clipPath={`url(#${id})`}>
              <clipPath id={id}><path d={swap.clip} /></clipPath>
              {group}
            </g>
          );
        })}
      </svg>
    );
  });
  Icon.displayName = data.name;
  return Icon;
}
