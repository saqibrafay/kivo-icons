<a href="https://saqibrafay.github.io/kivo-icons/"><img src="https://raw.githubusercontent.com/saqibrafay/kivo-icons/main/brand/readme/banner.svg" alt="Kivo Icons, with fifteen moving icons" width="100%"></a>

# Kivo Icons for React

**7,331 free icons in four styles, and 65 of them move.** Each part moves on its own: the bell swings, the lid lifts and the card slides into the wallet.

[**Browse every icon**](https://saqibrafay.github.io/kivo-icons/icons) · [Install](#install) · [Motion](#make-them-move) · [Options](#options) · [GitHub](https://github.com/saqibrafay/kivo-icons)

## Install

```sh
npm install @kivo-icons/react
```

Works with React 18 and newer. TypeScript types are included.

## Use an icon

```jsx
import { Wallet } from '@kivo-icons/react';

<Wallet size={32} variant="duotone" color="#881C3B" />
```

Leave out `color` and the icon takes the color of the text around it. Your app only ships the icons you import.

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

```jsx
import { Bell } from '@kivo-icons/react/motion';

<button>
  <Bell animation="ring" trigger="hover" /> Alerts
</button>
```

Inside a button or link, the whole button starts the motion. Motion works in the rounded style, and icons stay still for people who turn on reduced motion.

| Option | What it does | Default |
| --- | --- | --- |
| `animation` | The motion to play, from the list below | none |
| `trigger` | `hover` (also keyboard focus), `press`, `mount` or `manual` | `hover` |
| `duration` | Length of one play, in milliseconds | set per icon |
| `loop` | Keeps playing | `false` |

To start it from your own code, use `manual` and a ref:

```jsx
import { useRef } from 'react';
import { Heart } from '@kivo-icons/react/motion';

function Like() {
  const heart = useRef(null);
  return (
    <button onClick={() => heart.current?.play()}>
      <Heart ref={heart} animation="beat" trigger="manual" /> Like
    </button>
  );
}
```

In TypeScript, import the `MotionHandle` type too and write `useRef<MotionHandle>(null)`.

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
| `color` | Icon color | text color |
| `strokeWidth` | Line thickness, except in solid | `1.5` |
| `secondaryColor` | Second color in duotone | same as `color` |
| `secondaryOpacity` | Strength of the second color | set per icon |
| `label` | Name read out by screen readers | hidden from them |
| `dir` | `rtl` flips arrows and other directional icons | not flipped |

Anything else you pass, such as `className` or `onClick`, goes to the `<svg>`.

## Find your icon

<a href="https://saqibrafay.github.io/kivo-icons/icons"><img src="https://raw.githubusercontent.com/saqibrafay/kivo-icons/main/brand/readme/npm-wall.svg" alt="Sixty-four Kivo icons, from alerts and money to animals and weather" width="100%"></a>

[**Search all 7,331 icons**](https://saqibrafay.github.io/kivo-icons/icons). Each one has code to copy.

You can also import one icon by its own path:

```jsx
import Bell from '@kivo-icons/react/icons/Bell';
```

**Not using React?** Kivo also comes for [React Native and Expo](https://www.npmjs.com/package/@kivo-icons/react-native), and as [SVG, PNG and Android files](https://github.com/saqibrafay/kivo-icons#download-the-files) for any other language.

## Help and license

Found a wrong or missing icon? [Open an issue](https://github.com/saqibrafay/kivo-icons/issues).

Free for personal and commercial work under the MIT license.
