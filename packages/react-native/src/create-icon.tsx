import { I18nManager, type StyleProp, type ViewStyle } from 'react-native';
import { Path, Svg } from 'react-native-svg';
import type { IconData, PathData, Variant } from './types.js';

export interface IconProps {
  variant?: Variant;
  size?: number;
  color?: string;
  /** Second tone of the duotone style. Defaults to the main color. */
  secondaryColor?: string;
  secondaryOpacity?: number;
  strokeWidth?: number;
  /** Text alternative. Without it the icon is hidden from screen readers. */
  label?: string;
  /** Overrides the app direction for directional icons. */
  dir?: 'ltr' | 'rtl';
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function svgProps(data: IconData, { size = 24, label, dir, style, testID }: IconProps) {
  const rtl = dir ? dir === 'rtl' : I18nManager.isRTL;
  return {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    testID,
    accessible: !!label,
    accessibilityRole: label ? ('image' as const) : undefined,
    accessibilityLabel: label,
    accessibilityElementsHidden: !label,
    importantForAccessibility: label ? ('yes' as const) : ('no-hide-descendants' as const),
    style: [data.mirror && rtl ? { transform: [{ scaleX: -1 }] } : null, style],
  };
}

export function renderPath(p: PathData, key: number, { variant = 'rounded', color = '#000000', secondaryColor, secondaryOpacity = p.tone, strokeWidth = 1.5 }: IconProps) {
  const line = p.stroke ? true : variant !== 'solid' && !p.tone && !p.filled;
  const sharp = variant === 'sharp' && !p.stroke;
  return (
    <Path
      key={key}
      d={p.d}
      fill={line ? 'none' : p.tone ? (secondaryColor ?? color) : color}
      fillOpacity={p.tone ? secondaryOpacity : 1}
      fillRule={p.evenOdd ? 'evenodd' : 'nonzero'}
      stroke={line ? color : 'none'}
      strokeWidth={p.stroke ?? strokeWidth}
      strokeLinecap={sharp ? 'square' : 'round'}
      strokeLinejoin={sharp ? 'miter' : 'round'}
    />
  );
}

export function createIcon(data: IconData) {
  function Icon(props: IconProps) {
    return <Svg {...svgProps(data, props)}>{data.variants[props.variant ?? 'rounded'].map((part) => part.paths.map((p, i) => renderPath(p, i, props)))}</Svg>;
  }
  Icon.displayName = data.name;
  return Icon;
}
