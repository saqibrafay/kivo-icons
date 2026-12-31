# Kivo Icons for React Native

Original MIT-licensed icons with moving parts: 7,331 icons in four styles (rounded, sharp, solid and duotone), 15 of them animated.

[See every icon](https://saqibrafay.github.io/kivo-icons/icons)

```sh
npx expo install @kivo-icons/react-native react-native-svg
```

Import icons one by one. Metro keeps all 7,331 icons when they come from the package root.

```jsx
import Home from '@kivo-icons/react-native/icons/Home';

<Home size={24} variant="solid" color="#881c3b" />
```

## Motion

Motion also needs `react-native-reanimated` and `react-native-worklets`.

```jsx
import { Bell } from '@kivo-icons/react-native/motion';

<Bell size={24} animation="ring" trigger="press" />
```

The package bundles for Android and iOS. It has not been run on a phone yet, so please [report what you find](https://github.com/saqibrafay/kivo-icons/issues).

## License

MIT
