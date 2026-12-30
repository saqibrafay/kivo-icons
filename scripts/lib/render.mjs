import { ROOT } from './source.mjs';
const str = (o) => Object.entries(o).map(([k, v]) => ` ${k}="${v}"`).join('');

export function toSvg(parts, style, { color = 'currentColor', secondary, secondaryOpacity, size = 24 } = {}) {
  const body = parts.map((p) => `<g id="${p.id}">${p.paths.map((a) => {
    const { d, 'data-tone': tone, ...rest } = a;
    const out = { ...rest };
    if (tone) {
      // Inline themeable files read a CSS variable and fall back to the main color.
      if (color === 'currentColor') { delete out.fill; out.style = 'fill:var(--kivo-secondary,currentColor)'; }
      else out.fill = secondary ?? color;
      if (secondaryOpacity != null) out['fill-opacity'] = secondaryOpacity;
    }
    for (const k of ['fill', 'stroke']) if (out[k] === 'currentColor') out[k] = color;
    return `<path${str(out)} d="${d}"/>`;
  }).join('')}</g>`).join('');
  const root = Object.fromEntries(Object.entries(ROOT[style]).map(([k, v]) => [k, v === 'currentColor' ? color : v]));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24"${str(root)}>${body}</svg>\n`;
}

export function toVectorDrawable(parts, style, { mirrored }) {
  const paths = parts.map((p) => `    <group android:name="${p.id.replaceAll('-', '_')}">\n${p.paths.map((a) => {
    const e = { ...ROOT[style], ...a };
    const at = [`android:pathData="${a.d}"`];
    if (e.fill !== 'none') {
      at.push('android:fillColor="#FF000000"');
      if (e['fill-opacity']) at.push(`android:fillAlpha="${e['fill-opacity']}"`);
      if (e['fill-rule']) at.push('android:fillType="evenOdd"');
    }
    if (e.stroke !== 'none') at.push('android:strokeColor="#FF000000"', `android:strokeWidth="${e['stroke-width']}"`, `android:strokeLineCap="${e['stroke-linecap']}"`, `android:strokeLineJoin="${e['stroke-linejoin']}"`);
    return `        <path\n            ${at.join('\n            ')} />`;
  }).join('\n')}\n    </group>`).join('\n');
  return `<vector xmlns:android="http://schemas.android.com/apk/res/android"\n    android:width="24dp"\n    android:height="24dp"\n    android:viewportWidth="24"\n    android:viewportHeight="24"${mirrored ? '\n    android:autoMirrored="true"' : ''}>\n${paths}\n</vector>\n`;
}

/** The short form used by the components and the website. */
export const compact = (parts) => parts.map((p) => ({ id: p.id, paths: p.paths.map((a) => ({ d: a.d, ...(a['data-tone'] ? { tone: +a['fill-opacity'] } : a.fill === 'currentColor' && { filled: 1 }), ...(a['stroke-width'] && { stroke: +a['stroke-width'] }), ...(a['fill-rule'] && { evenOdd: 1 }) })) }));
