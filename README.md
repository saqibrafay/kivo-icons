<picture><source media="(prefers-color-scheme: dark)" srcset="brand/logo-dark.svg"><img src="brand/logo.svg" alt="Kivo Icons" width="320"></picture>

Original MIT-licensed icons with moving parts. 7,331 icons in four styles, 15 of them animated.

[Website](https://saqibrafay.github.io/kivo-icons/) · [React package](https://www.npmjs.com/package/@kivo-icons/react) · [React Native package](https://www.npmjs.com/package/@kivo-icons/react-native)

```sh
npm install @kivo-icons/react                                 # React
npx expo install @kivo-icons/react-native react-native-svg    # Expo and React Native
```

To work on the icons:

```sh
npm install
npm run draw             # icons/: redraw everything in drawing/, or only the ids you add
npm run build:assets     # dist/: one ZIP each for SVG, fixed-color SVG, PNG and Android, plus checksums
npm run build:packages   # React and React Native packages (the second needs examples/expo-app installed)
npm run dev              # website at http://localhost:5199
npm test                 # source, motion, canvas, component and reproducibility tests
npm run test:package     # packed React install in an empty project
npm run sheet            # review/: contact sheets of the drawn icons at 16, 20, 24 and 32 px
```

| Folder | What it holds |
| --- | --- |
| `icons/` | Four SVGs and metadata per concept. Edit the first 100 here |
| `drawing/` | Shape descriptions and the generator for every icon after the first 100. Edit those here |
| `motion/` | Named timelines, pivots and keyframes. Edit motion here |
| `schema/` | JSON schemas for icons, motions and the catalog |
| `scripts/` | Validator, generator and tests |
| `runtime/` | Motion maths shared with React Native |
| `packages/` | Optional React and React Native components |
| `apps/web/` | The website: landing page (`index.html`) and library (`icons.html`, opened as `/icons`). The host has to answer `/icons` with `icons.html`: Netlify, Cloudflare Pages and GitHub Pages do, Vercel needs `cleanUrls` |
| `brand/` | Logo, colors, type sizes and the identity table (`identity.md`) |
| `naming-test/` | Page that asks people to name unlabeled icons, and a results page |
| `examples/` | HTML, Python, Java, Rust, Kotlin and Expo |

SVG sources allow only `svg > g[id] > path`. Anything else fails the build.

## Status

Done: 7,331 concepts, 29,324 drawings, 15 motions, generator, website, React and React Native packages.

Tested: every drawing in the React and React Native components renders like its source SVG (React Native through web stand-ins, not on a device), no drawing or motion leaves the canvas, all 29,324 Android drawables compile, and the Expo app bundles for Android and iOS.

`saudi-riyal` and `dirham` are our own drawings of the official currency signs, following the Saudi Central Bank's guide for font designers and the Central Bank of the UAE's guideline (version 1.0). `dirham` has no second tone in duotone, because the UAE rules out decorative changes. Those guides do not mention icon sets or a license: get written confirmation before a public release. The Omani rial is only a letter label (`label-omr`).

How the 7,331 are made up: 2,741 have their own drawing. The other 4,590 are put together from our own parts: 2,500 are an icon with an action sign (plus, check, off line and so on), letters, numbers, arrows and shapes, and 2,090 are a frame with a small sign inside, an object with a badge, a face, a sky or a file label. Only the first 100 have been reviewed one by one at every size.

In Expo and React Native, import still icons one by one: `import Home from '@kivo-icons/react-native/icons/Home'`. Metro keeps all 7,331 icons (about 28 MB) when they come from the package root.

Categories follow the subject, never one country or religion. `drawing/categories.txt` decides where each icon goes. Brand logos are left out because they are other companies' trademarks.

Still to check:

- Run the Expo app on an Android and an iOS device, with all 15 motions
- Compile the Rust example and run the Kotlin Compose one
- Ask five people to name the specialist icons without labels: send them `naming-test/icon-naming-test.html`, then paste their replies into `naming-test/results.html`. Run `npm run naming-test` after changing a drawing
- Ask knowledgeable people from each religion to review the Faith and worship icons
- Compare one Lottie export and one sprite sheet for Wallet
- Search trademark registries (see `docs/name-check.md`)
