import mark from '../../../brand/mark.svg?raw';
import changes from '../../../icons/list-check/rounded.svg?raw';
import license from '../../../icons/certificate/rounded.svg?raw';
import letters from '../../../icons/text/rounded.svg?raw';
import { library, LOGOS, mb, npm } from './library';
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

// GitHub's and npm's own logos. They only label links to those two sites and are not part of the library.
const github = '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z"/></svg>';
const npmLogo = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M1.763 0C.786 0 0 .786 0 1.763v20.474C0 23.214.786 24 1.763 24h20.474c.977 0 1.763-.786 1.763-1.763V1.763C24 .786 23.214 0 22.237 0zM5.13 5.323l13.837.019-.009 13.836h-3.464l.01-10.382h-3.456L12.04 19.17H5.113z"/></svg>';
const project: [string, string, string][] = [
  ['GitHub', 'https://github.com/saqibrafay/kivo-icons', github],
  ['npm', npm('react'), npmLogo],
  ['What changed', 'changelog.txt', changes],
  ['MIT license', 'license.txt', license],
  ['Font licenses', 'font-licenses.txt', letters],
];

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
      <p>Company logos? Try <a href={LOGOS}>Simple Icons</a></p>
      <nav aria-label="Project">{project.map(([text, href, icon]) => <a key={text} href={href}><span aria-hidden="true" dangerouslySetInnerHTML={{ __html: icon }} />{text}</a>)}</nav>
    </div>
  </footer>
);
