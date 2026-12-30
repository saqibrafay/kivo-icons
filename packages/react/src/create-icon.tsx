import { forwardRef, type SVGProps } from 'react';
import type { IconData, PathData, Variant } from './types.js';

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'ref' | 'dir'> {
  variant?: Variant;
  /** Width and height in pixels. */
  size?: number | string;
  color?: string;
  /** Second tone of the duotone style. Defaults to the main color. */
  secondaryColor?: string;
  secondaryOpacity?: number;
  /** Line weight of rounded, sharp and duotone, in 24 px units. */
  strokeWidth?: number;
  /** Text alternative. Without it the icon is hidden from assistive technology. */
  label?: string;
  /** Directional icons flip when this is "rtl". Other icons ignore it. */
  dir?: 'ltr' | 'rtl';
}

export function rootProps(data: IconData, { variant = 'rounded', size = 24, color, strokeWidth = 1.5, label, dir, secondaryColor: _c, secondaryOpacity: _o, style, ...rest }: IconProps) {
  const line = variant !== 'solid';
  const flip = data.mirror && dir === 'rtl';
  return {
    xmlns: 'http://www.w3.org/2000/svg',
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: line ? 'none' : 'currentColor',
    stroke: line ? 'currentColor' : 'none',
    ...(line && { strokeWidth, strokeLinecap: variant === 'sharp' ? 'square' : 'round', strokeLinejoin: variant === 'sharp' ? 'miter' : 'round' } as const),
    ...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true }),
    focusable: false,
    style: { ...(color && { color }), ...(flip && { transform: 'scaleX(-1)' }), ...style },
    ...rest,
  };
}

export function renderPath(p: PathData, key: number, { secondaryColor, secondaryOpacity = p.tone }: IconProps) {
  return (
    <path
      key={key}
      d={p.d}
      {...(p.tone && { fill: secondaryColor ?? 'currentColor', fillOpacity: secondaryOpacity, stroke: 'none' })}
      {...(p.filled && { fill: 'currentColor', stroke: 'none' })}
      {...(p.stroke && { fill: 'none', stroke: 'currentColor', strokeWidth: p.stroke, strokeLinecap: 'round', strokeLinejoin: 'round' })}
      {...(p.evenOdd && { fillRule: 'evenodd' })}
    />
  );
}

export function createIcon(data: IconData) {
  const Icon = forwardRef<SVGSVGElement, IconProps>((props, ref) => (
    <svg ref={ref} {...rootProps(data, props)}>
      {data.variants[props.variant ?? 'rounded'].map((part) => part.paths.map((p, i) => renderPath(p, i, props)))}
    </svg>
  ));
  Icon.displayName = data.name;
  return Icon;
}
