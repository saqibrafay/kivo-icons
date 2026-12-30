# Examples

Each example reads `dist/kivo-icons-0.1.0/`. Run `npm run build:assets` first: it unpacks only Bell, Wallet and Heart there. Unpack a ZIP from `dist/` for the rest.
None of them needs network access.

| Folder | Run |
| --- | --- |
| `html` | Open `index.html` |
| `python` | `python report.py ../../dist/kivo-icons-0.1.0` (needs Pillow) |
| `java` | `java -cp ../../dist/kivo-icons-0.1.0 src/BellWindow.java` |
| `rust` | `cargo run` |
| `kotlin` | Copy `BellIcon.kt` and `android/drawable/kivo_bell.xml` into a Compose project |
| `expo-app` | `npm install`, then `npx expo start` |
