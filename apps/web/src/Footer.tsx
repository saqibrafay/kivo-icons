import mark from '../../../brand/mark.svg?raw';
import { library, mb, npm } from './library';
import { Logo } from './Logo';
import { ArrowRight, Download } from './ui';

const NAMED = ['Arrows', 'Devices', 'Faith and worship', 'Food and drink', 'Money and payments', 'Transport and logistics'];
const columns: [string, [string, string, string?][]][] = [
  ['Library', [['All icons', 'icons'], ['Animated icons', 'icons?motion=1'], ['Sharp style', 'icons?style=sharp'], ['Solid style', 'icons?style=solid'], ['Duotone style', 'icons?style=duotone']]],
  ['Categories', [...NAMED.map((c): [string, string] => [c, `icons?category=${encodeURIComponent(c)}`]), [`All ${library.categories.length} categories`, 'icons']]],
  ['Use it with', [['React', './#platforms'], ...['Expo', 'HTML', 'Kotlin', 'Python', 'Java', 'Rust'].map((p): [string, string] => [p, `./#platforms-${p.toLowerCase()}`])]],
  ['Download', [['SVG', library.zips.svg.url, mb(library.zips.svg)], ['Fixed-color SVG', library.zips['svg-fixed-color'].url, mb(library.zips['svg-fixed-color'])], ['PNG', library.zips.png.url, mb(library.zips.png)], ['Android', library.zips.android.url, mb(library.zips.android)]]],
];
// The mark sits behind the message in a deeper shade of the same red.
const shade = mark.replace(/fill="#[0-9a-f]{6}"/gi, 'fill="currentColor"');

export const Footer = () => (
  <footer>
    <div className="foot-call">
      <div className="foot-mark" aria-hidden="true" dangerouslySetInnerHTML={{ __html: shade }} />
      <p className="foot-line">Free icons for work, travel, food and faith.</p>
      <p>{library.total.toLocaleString('en')} icons, four styles, MIT license. Use them in anything you make.</p>
      <div className="actions">
        <a className="solid-button" href="icons">Browse all icons<ArrowRight size={20} /></a>
        <a className="line-button" href={library.zips.svg.url} download><Download size={20} />All SVG files, {mb(library.zips.svg)}</a>
      </div>
    </div>
    <div className="foot-links">
      {columns.map(([name, links]) => (
        <nav key={name} aria-label={name}>
          <h2>{name}</h2>
          <ul>{links.map(([text, href, size]) => <li key={text}><a href={href} download={size ? true : undefined}>{text}{size && <span>{size}</span>}</a></li>)}</ul>
        </nav>
      ))}
    </div>
    <div className="foot-end">
      <a className="foot-logo" href="#top"><Logo /><span className="sr-only">, back to top</span></a>
      <p>Version {library.version}</p>
      <p>Made by Claude Opus 5.6</p>
      <nav aria-label="Project"><a href="https://github.com/saqibrafay/kivo-icons">GitHub</a><a href={npm('react')}>npm</a><a href="changelog.txt">What changed</a><a href="license.txt">MIT license</a><a href="font-licenses.txt">Font licenses</a></nav>
    </div>
  </footer>
);
