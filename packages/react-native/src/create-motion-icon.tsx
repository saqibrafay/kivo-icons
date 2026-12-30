import { forwardRef, useCallback, useEffect, useId, useImperativeHandle, type ReactNode } from 'react';
import { AppState, Platform, Pressable } from 'react-native';
import Animated, { Easing, useAnimatedProps, useReducedMotion, useSharedValue, withRepeat, withTiming, type SharedValue } from 'react-native-reanimated';
import { ClipPath, Defs, G, Path, Svg } from 'react-native-svg';
import { renderPath, svgProps, type IconProps } from './create-icon.js';
import { sampleMatrix } from './generated/sample.js';
import type { IconData, MotionData, TrackData, Variant } from './types.js';

export type Trigger = 'press' | 'mount' | 'manual';
export interface MotionHandle {
  play(): void;
  stop(): void;
  /** Holds the pose at progress 0 to 1. */
  seek(progress: number): void;
}
interface MotionOnly<M extends string> {
  animation: M;
  /** Inside your own Pressable, use "manual" and call play() from its onPress. */
  trigger?: Trigger;
  duration?: number;
  loop?: boolean;
}
type Still = { animation?: undefined; trigger?: undefined; duration?: undefined; loop?: undefined };
export type MotionIconProps<M extends string, S extends Variant> =
  | (Omit<IconProps, 'variant'> & { variant?: S } & MotionOnly<M>)
  | (IconProps & Still);

const AnimatedG = Animated.createAnimatedComponent(G);
// react-native-svg takes a native matrix on iOS and Android, and a transform on web.
const WEB = Platform.OS === 'web';

function MovingPart({ track, progress, children }: { track: TrackData; progress: SharedValue<number>; children: ReactNode }) {
  const animatedProps = useAnimatedProps(() => {
    const m = sampleMatrix(track, progress.get());
    return (WEB ? { transform: `matrix(${m.join(' ')})` } : { matrix: m }) as object;
  });
  return <AnimatedG animatedProps={animatedProps}>{children}</AnimatedG>;
}

export function createMotionIcon<M extends string, S extends Variant>(data: IconData, motions: Record<M, MotionData>) {
  const Icon = forwardRef<MotionHandle, MotionIconProps<M, S>>((props, ref) => {
    const { animation, trigger = 'press', duration, loop = false, ...icon } = props as IconProps & Partial<MotionOnly<M>>;
    const variant = icon.variant ?? 'rounded';
    const motion = animation && motions[animation];
    const ms = duration ?? motion?.duration ?? 0;
    const progress = useSharedValue(0);
    const reduced = useReducedMotion();
    const clipId = useId().replace(/[^a-zA-Z0-9]/g, '');

    // Assigning a shared value also cancels whatever animation it was running.
    const stop = useCallback(() => { progress.set(0); }, [progress]);
    const play = useCallback(() => {
      stop();
      if (reduced || !ms) return;
      const run = withTiming(1, { duration: ms, easing: Easing.linear });
      progress.set(loop ? withRepeat(run, -1) : run);
    }, [loop, ms, progress, reduced, stop]);
    const seek = useCallback((p: number) => { progress.set(Math.min(Math.max(p, 0), 1)); }, [progress]);
    useImperativeHandle(ref, () => ({ play, stop, seek }), [play, stop, seek]);

    useEffect(() => {
      if (trigger === 'mount') play();
      const sub = AppState.addEventListener('change', (s) => { if (s !== 'active') stop(); });
      return () => { sub.remove(); stop(); };
    }, [play, stop, trigger]);

    const art = (
      <Svg {...svgProps(data, icon)}>
        {data.variants[variant].map((part) => {
          const track = motion?.parts.find((t) => t.part === part.id);
          const swap = motion?.overrides[variant]?.[part.id];
          const paths = (swap ? swap.paths.map((d) => ({ d })) : part.paths).map((p, i) => renderPath(p, i, icon));
          if (!track) return <G key={part.id}>{paths}</G>;
          const moving = <MovingPart key={part.id} track={track} progress={progress}>{paths}</MovingPart>;
          if (!swap?.clip) return moving;
          const id = `${clipId}${part.id}`;
          return (
            <G key={part.id} clipPath={`url(#${id})`}>
              <Defs><ClipPath id={id}><Path d={swap.clip} /></ClipPath></Defs>
              {moving}
            </G>
          );
        })}
      </Svg>
    );
    if (!motion || trigger !== 'press') return art;
    const slop = Math.max(0, (48 - (icon.size ?? 24)) / 2);
    return <Pressable onPress={play} hitSlop={slop} accessible={!!icon.label} accessibilityRole="button" accessibilityLabel={icon.label}>{art}</Pressable>;
  });
  Icon.displayName = data.name;
  return Icon;
}
