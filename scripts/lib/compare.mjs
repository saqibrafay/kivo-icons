// Renders drawings through the packaged components and compares pixels with the source SVG.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import sharp from 'sharp';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadSource, STYLES } from './source.mjs';
import { toSvg } from './render.mjs';

export const { icons } = loadSource();
// React Native's drawing calls are plain SVG once Svg and Path are swapped for their web elements.
const stubs = {
  'react-native': 'export const I18nManager = { isRTL: false };',
  'react-native-svg': `import { createElement as h } from 'react';
    export const Svg = ({ width, height, viewBox, children }) => h('svg', { xmlns: 'http://www.w3.org/2000/svg', width, height, viewBox }, children);
    export const Path = (p) => h('path', p);`,
};
export async function load(entry) {
  const out = path.resolve(`node_modules/.kivo-${process.pid}-${entry.replace(/\W+/g, '-')}.mjs`);
  await build({
    entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', jsx: 'automatic', outfile: out, external: ['react', 'react/jsx-runtime'], logLevel: 'error',
    plugins: [{ name: 'stubs', setup(b) {
      b.onResolve({ filter: /^react-native(-svg)?$/ }, (a) => ({ path: a.path, namespace: 'stub' }));
      b.onLoad({ filter: /.*/, namespace: 'stub' }, (a) => ({ contents: stubs[a.path], resolveDir: process.cwd() }));
    } }],
  });
  try { return await import(pathToFileURL(out)); } finally { fs.rmSync(out); }
}
const pixels = (svg) => sharp(Buffer.from(svg)).resize(72, 72).ensureAlpha().extractChannel(3).raw().toBuffer();
export async function compare(lib, only = STYLES, list = icons, props = {}) {
  const jobs = list.flatMap((i) => only.map((s) => [i, s])), bad = [];
  for (let k = 0; k < jobs.length; k += 128) bad.push(...await Promise.all(jobs.slice(k, k + 128).map(async ([i, s]) => {
    const [a, b] = await Promise.all([pixels(toSvg(i.variants[s], s, { color: '#000000', size: 72 })), pixels(renderToStaticMarkup(createElement(lib[i.component], { variant: s, size: 72, color: '#000000', ...props })))]);
    return a.some((v, n) => Math.abs(v - b[n]) > 12) && `${i.id}/${s}`;
  })));
  return bad.filter(Boolean);
}
