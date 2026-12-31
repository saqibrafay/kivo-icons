<a href="https://saqibrafay.github.io/kivo-icons/"><img src="https://raw.githubusercontent.com/saqibrafay/kivo-icons/main/brand/readme/banner.svg" alt="Kivo Icons, with fifteen moving icons" width="100%"></a>

# Kivo Icons for React Native and Expo

**7,331 free icons in four styles, and 65 of them move.** Each part moves on its own: the bell swings, the lid lifts and the card slides into the wallet.

[**Browse every icon**](https://saqibrafay.github.io/kivo-icons/icons) · [Install](#install) · [Motion](#make-them-move) · [Options](#options) · [GitHub](https://github.com/saqibrafay/kivo-icons)

## Install

```sh
npx expo install @kivo-icons/react-native react-native-svg
```

Needs React Native 0.76 or newer. TypeScript types are included.

## Use an icon

```jsx
import Wallet from '@kivo-icons/react-native/icons/Wallet';

<Wallet size={32} variant="duotone" color="#881C3B" />
```

Import still icons one at a time, as above. If you import from `@kivo-icons/react-native` itself, your app carries all 7,331 icons.

## Four styles

<img src="https://raw.githubusercontent.com/saqibrafay/kivo-icons/main/brand/readme/npm-styles.svg" alt="The same six icons in rounded, sharp, solid and duotone" width="100%">

```jsx
<Wallet variant="rounded" />
<Wallet variant="sharp" />
<Wallet variant="solid" />
<Wallet variant="duotone" secondaryColor="#FFA9BF" />
```

## Make them move

<img src="https://raw.githubusercontent.com/saqibrafay/kivo-icons/main/brand/readme/npm-motion.svg" alt="All 65 animated Kivo icons, moving" width="100%">

Motion needs two more packages:

```sh
npx expo install react-native-reanimated react-native-worklets
```

```jsx
import { Bell } from '@kivo-icons/react-native/motion';

<Bell size={32} animation="ring" trigger="press" label="Alerts" />
```

Motion works in the rounded style, and icons stay still for people who turn on reduced motion.

| Option | What it does | Default |
| --- | --- | --- |
| `animation` | The motion to play, from the list below | none |
| `trigger` | `press`, `mount` or `manual` | `press` |
| `duration` | Length of one play, in milliseconds | set per icon |
| `loop` | Keeps playing | `false` |

Inside your own button, use `manual` and a ref:

```jsx
import { useRef } from 'react';
import { Pressable } from 'react-native';
import { Heart } from '@kivo-icons/react-native/motion';

function Like() {
  const heart = useRef(null);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Like" onPress={() => heart.current?.play()}>
      <Heart ref={heart} animation="beat" trigger="manual" />
    </Pressable>
  );
}
```

In TypeScript, import the `MotionHandle` type too and write `useRef<MotionHandle>(null)`.

The package bundles for Android and iOS, but the motions have not been tried on a real phone yet. Please [tell us what you find](https://github.com/saqibrafay/kivo-icons/issues).

### All 65 animations

| Icon | `animation` | Icon | `animation` | Icon | `animation` |
| --- | --- | --- | --- | --- | --- |
| Airplane | `take-off` | Download | `drop` | PortfolioAllocation | `rebalance` |
| AlarmClock | `alarm` | Edit | `write` | PrayerBeads | `sway` |
| ArrowRight | `nudge` | FaceSmile | `giggle` | QiblaCompass | `seek` |
| AutoRickshaw | `ride` | Gift | `peek` | Refresh | `spin` |
| BankTransfer | `exchange` | Headphones | `beat` | Rocket | `launch` |
| Bell | `ring` | Heart | `beat` | Search | `look` |
| Bookmark | `save` | Home | `hop` | Send | `fly` |
| Calendar | `turn-page` | Hourglass | `flip` | Settings | `turn` |
| Call | `buzz` | Image | `sunrise` | Shield | `guard` |
| Camera | `shutter` | Key | `jiggle` | ShoppingBag | `swing` |
| Candle | `flicker` | Lock | `latch` | Sparkles | `twinkle` |
| Car | `bounce` | Login | `enter` | Star | `twirl` |
| Cart | `roll` | Logout | `leave` | Stopwatch | `run` |
| ChartBar | `grow` | Mail | `open` | Sun | `shine` |
| Check | `pop` | MapPin | `land` | ThumbsUp | `cheer` |
| ChevronDown | `nudge` | MarketOrder | `tick` | Trash | `lid-lift` |
| CircleCheck | `confirm` | Menu | `ripple` | Trophy | `wobble` |
| Clock | `tick` | Message | `typing` | Upload | `lift` |
| Cloud | `drift` | Microphone | `speak` | User | `greet` |
| CoffeeCup | `steam` | Moon | `rock` | Wallet | `card-slide` |
| Copy | `duplicate` | Phone | `vibrate` | Wifi | `signal` |
| CreditCard | `swipe` | Play | `press` |  |  |

## Options

| Option | What it does | Default |
| --- | --- | --- |
| `variant` | `rounded`, `sharp`, `solid` or `duotone` | `rounded` |
| `size` | Width and height | `24` |
| `color` | Icon color | black |
| `strokeWidth` | Line thickness, except in solid | `1.5` |
| `secondaryColor` | Second color in duotone | same as `color` |
| `secondaryOpacity` | Strength of the second color | set per icon |
| `label` | Name read out by screen readers | hidden from them |
| `dir` | `ltr` or `rtl`, for arrows and other directional icons | your app's direction |
| `style`, `testID` | Passed to the icon | none |

## Find your icon

<a href="https://saqibrafay.github.io/kivo-icons/icons"><img src="https://raw.githubusercontent.com/saqibrafay/kivo-icons/main/brand/readme/npm-wall.svg" alt="Sixty-four Kivo icons, from alerts and money to animals and weather" width="100%"></a>

[**Search all 7,331 icons**](https://saqibrafay.github.io/kivo-icons/icons). Each one has code to copy.

**Building for the web?** Use [Kivo Icons for React](https://www.npmjs.com/package/@kivo-icons/react). There are also [SVG, PNG and Android files](https://github.com/saqibrafay/kivo-icons#download-the-files) for any other language.

## Help and license

Found a wrong or missing icon? [Open an issue](https://github.com/saqibrafay/kivo-icons/issues).

Free for personal and commercial work under the MIT license.
