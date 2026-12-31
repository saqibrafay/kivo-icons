import { library, type Icon } from './library';
import type { Look } from './Browser';

export function snippets(icon: Icon, look: Look, inlineSvg: string): { id: string; name: string; note: string; code: string; install?: string }[] {
  const moving = look.moving;
  const C = icon.component;
  const props = (extra: string[] = []) => [
    look.variant !== 'rounded' && `variant="${look.variant}"`,
    `size={${look.size}}`,
    look.color && `color="${look.color}"`,
    look.variant !== 'solid' && look.stroke !== 1.5 && `strokeWidth={${look.stroke}}`,
    look.variant === 'duotone' && look.secondary && `secondaryColor="${look.secondary}"`,
    ...extra,
  ].filter(Boolean).join(' ');
  const m = icon.motions[0];
  const motion = (t: string) => moving ? [`animation="${m.id}"`, `trigger="${t}"`, ...(look.duration !== m.duration ? [`duration={${look.duration}}`] : [])] : [];
  const drawable = `${library.assetPrefix}_${icon.id.replaceAll('-', '_')}${look.variant === 'rounded' ? '' : `_${look.variant}`}`;
  const png = `png/${look.variant}/24/${icon.id}.png`;
  const entry = moving ? '/motion' : '';
  return [
    { id: 'react', name: 'React', note: 'Works with React 18 and later.', install: `npm install ${library.scope}/react`, code: `import { ${C} } from "${library.scope}/react${entry}"\n\n<${C} ${props(motion(look.trigger))} />` },
    { id: 'expo', name: 'Expo', note: 'Uses react-native-svg, plus Reanimated for motion.', install: `npx expo install ${library.scope}/react-native react-native-svg${moving ? ' react-native-reanimated react-native-worklets' : ''}`, code: `${entry ? `import { ${C} } from "${library.scope}/react-native${entry}"` : `import ${C} from "${library.scope}/react-native/icons/${C}"`}\n\n<${C} ${props(motion(look.trigger === 'manual' ? 'manual' : 'press'))} />` },
    { id: 'html', name: 'HTML', note: 'Inherits the text color of whatever surrounds it.', code: inlineSvg },
    { id: 'kotlin', name: 'Kotlin', note: `From the Android files. Copy android/drawable/${drawable}.xml into res/drawable.`, code: `Icon(\n    painter = painterResource(R.drawable.${drawable}),\n    contentDescription = "${title(icon)}",\n    modifier = Modifier.size(${look.size}.dp)\n)` },
    { id: 'python', name: 'Python', note: 'Run from the unpacked PNG files. Their color is fixed.', code: `from PIL import Image\n\nicon = Image.open("${png}").convert("RGBA")\npage.paste(icon, (24, 24), icon)` },
    { id: 'java', name: 'Java', note: 'Put the unpacked PNG folder under your resources directory.', code: `var icon = ImageIO.read(\n    App.class.getResource("/${png}"));\nlabel.setIcon(new ImageIcon(icon));` },
    { id: 'rust', name: 'Rust', note: 'Uses the unpacked PNG files. The path is relative to the source file.', code: `const ICON: &[u8] =\n    include_bytes!("../${png}");` },
  ];
}
const title = (i: Icon) => (i.id[0].toUpperCase() + i.id.slice(1)).replaceAll('-', ' ');
