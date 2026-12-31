<a href="https://saqibrafay.github.io/kivo-icons/"><img src="brand/readme/banner.svg" alt="Kivo Icons, with fifteen moving icons" width="100%"></a>

<h3 align="center">7,331 free icons in four styles, for every programming language</h3>

<p align="center">
  <a href="https://saqibrafay.github.io/kivo-icons/icons"><b>Browse the icons</b></a> &nbsp;·&nbsp;
  <a href="#install">Install</a> &nbsp;·&nbsp;
  <a href="#make-them-move">Motion</a> &nbsp;·&nbsp;
  <a href="#download-the-files">Downloads</a>
</p>

## Install

**React**

```sh
npm install @kivo-icons/react
```

**Expo and React Native**

```sh
npx expo install @kivo-icons/react-native react-native-svg
```

## Use an icon

```jsx
import { Wallet } from '@kivo-icons/react';

<Wallet size={32} variant="duotone" color="#881C3B" />
```

Leave out `color` and the icon takes the color of the text around it. In React Native, import still icons one at a time so your app stays small:

```jsx
import Wallet from '@kivo-icons/react-native/icons/Wallet';
```

## Any other language

If your language can open an SVG or PNG file, it can use Kivo. [Download the files](#download-the-files), then:

| Language | Use |
| --- | --- |
| HTML and CSS | Paste the SVG into the page. It takes the color of your text |
| Vue, Svelte, Angular and others | The same SVG, inside your own component |
| Kotlin and Java on Android | The Android drawables, in `res/drawable` |
| Python, Java, Rust, C#, Go, PHP and others | The PNG files, or SVG if your toolkit reads it |

Ready-made examples for HTML, Python, Java, Rust, Kotlin and Expo are in [examples](examples). Every icon on the [website](https://saqibrafay.github.io/kivo-icons/icons) also has code to copy.

## Four styles

Every icon comes in all four. Change one with `variant`.

<table>
<tr>
<td align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="brand/readme/rounded-dark.svg"><img src="brand/readme/rounded-light.svg" alt="Six icons in the rounded style" width="200"></picture><br><b>Rounded</b></td>
<td align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="brand/readme/sharp-dark.svg"><img src="brand/readme/sharp-light.svg" alt="Six icons in the sharp style" width="200"></picture><br><b>Sharp</b></td>
<td align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="brand/readme/solid-dark.svg"><img src="brand/readme/solid-light.svg" alt="Six icons in the solid style" width="200"></picture><br><b>Solid</b></td>
<td align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="brand/readme/duotone-dark.svg"><img src="brand/readme/duotone-light.svg" alt="Six icons in the duotone style" width="200"></picture><br><b>Duotone</b></td>
</tr>
</table>

## Make them move

The banner above is made of real Kivo motions. The bell swings, the lid lifts and the card slides into the wallet, because each part moves on its own.

```jsx
import { Bell } from '@kivo-icons/react/motion';

<Bell size={32} animation="ring" trigger="hover" />
```

65 icons move so far, all in the rounded style. They stay still for people who turn on reduced motion. In React Native, motion also needs `react-native-reanimated` and `react-native-worklets`.

## Something for every screen

<a href="https://saqibrafay.github.io/kivo-icons/icons"><picture><source media="(prefers-color-scheme: dark)" srcset="brand/readme/wall-dark.svg"><img src="brand/readme/wall-light.svg" alt="Sixty-four Kivo icons, from alerts and money to animals and weather" width="100%"></picture></a>

<p align="center"><a href="https://saqibrafay.github.io/kivo-icons/icons"><b>Search all 7,331 icons</b></a></p>

## Download the files

No npm needed. Each ZIP holds every icon in all four styles.

| File | Best for |
| --- | --- |
| [SVG](https://saqibrafay.github.io/kivo-icons/downloads/kivo-icons-0.2.0-svg.zip) | Websites. Takes the color of your text |
| [Fixed-color SVG](https://saqibrafay.github.io/kivo-icons/downloads/kivo-icons-0.2.0-svg-fixed-color.zip) | Figma and other design tools |
| [PNG](https://saqibrafay.github.io/kivo-icons/downloads/kivo-icons-0.2.0-png.zip) | Documents, slides and desktop apps |
| [Android](https://saqibrafay.github.io/kivo-icons/downloads/kivo-icons-0.2.0-android.zip) | Kotlin and Java apps, as vector drawables |

## Company logos

Kivo has no company logos, such as GitHub or WhatsApp. They belong to their companies, so an MIT license can't cover them. Find them on [Simple Icons](https://simpleicons.org/) or the company's own brand page.

## Help and license

Found a wrong or missing icon? [Open an issue](https://github.com/saqibrafay/kivo-icons/issues). To change the icons yourself, read [CONTRIBUTING.md](CONTRIBUTING.md), which also lists what has been tested.

Free for personal and commercial work under the [MIT license](LICENSE).
