# Performance

All numbers measured on 2026-12-05. Android figures come from a **release** build on the Android emulator
(`Medium_Phone_API_37`); iOS bundle figures come from a production `react-native bundle`.

## Bundle size

Production iOS bundle (`react-native bundle --dev false --minify true`):

| | Size |
|---|---:|
| Minified JS (Hermes source) | **1.95 MB** (1,952,247 B) |
| Gzipped | **491 KB** |
| Modules | 1,236 |

Breakdown by package (from the bundle's source map):

| Package | KB | Share |
|---|---:|---:|
| react-native | 731 | 38.4% |
| react-native-gesture-handler | 170 | 8.9% |
| react-native-svg (icons) | 149 | 7.8% |
| @reduxjs/toolkit (incl. RTK Query) | 118 | 6.2% |
| @react-navigation/core | 98 | 5.2% |
| @shopify/flash-list | 85 | 4.5% |
| **app code (`src/`)** | **82** | **4.3%** |
| @react-navigation/stack | 62 | 3.3% |
| @react-native/virtualized-lists | 57 | 3.0% |
| react-native-screens | 55 | 2.9% |
| @react-navigation/elements | 40 | 2.1% |
| @react-navigation/native | 27 | 1.4% |
| @react-navigation/bottom-tabs | 24 | 1.3% |
| everything else (incl. the 11 lucide icons) | 208 | 10.9% |

History:

| Change | Minified | Gzipped |
|---|---:|---:|
| Before icons and fonts | 1.78 MB | 455 KB |
| `lucide-react-native` imported from the package root | 3.82 MB | 725 KB |
| Icons imported one by one (`src/presentation/icons.ts`) | **1.95 MB** | **491 KB** |

Metro does not tree-shake, so importing from the package root pulled in all ~1,800 lucide icons (1.8 MB).
Importing each icon from its own file keeps only what the app renders.

How to reproduce:

```bash
npx react-native bundle --platform ios --dev false --minify true --entry-file index.js \
  --bundle-output /tmp/main.jsbundle --sourcemap-output /tmp/main.jsbundle.map --assets-dest /tmp/assets
```

## Startup (cached data)

Android release build, emulator, cold start, catalog already saved:

| Milestone | Time |
|---|---:|
| First native frame (`am start -W` TotalTime, 3 runs) | 0.75 – 0.95 s |
| JS running, hydrating from AsyncStorage | ~2.0 s |
| Breed list with 283 breeds on screen | ~3.0 – 3.2 s |

- The saved snapshot is 1.6 MB of JSON. It parses in ~7 ms on desktop Node and takes noticeably longer
  under emulated Hermes.
- While it loads, the list skeleton shows instead of a blank screen.
- Emulators are slower than current phones, so on-device time should land under the 3 s target. This still
  needs confirming on a physical device.

## Offline (verified)

`.maestro/offline-android.yaml` on the release build:
1. Loads online.
2. Enables airplane mode: the offline banner appears.
3. Kills the app and **cold-starts with no network**: all 283 breeds load from AsyncStorage, and filtering
   still works.

## Memory

Android release build, `dumpsys meminfo com.tripare`:

| State | Total PSS | Native heap |
|---|---:|---:|
| List open, idle | 140 MB | 56 MB |
| After scrolling all 283 cards down and partly back up | 189 MB | 103 MB |

The growth is decoded photos held in Fresco's in-memory bitmap cache. The 150 MB disk cache limit doesn't
apply to that memory cache. Capping it (Fresco `BitmapMemoryCacheParamsSupplier`) is the next step if
on-device numbers also exceed the 150 MB target.

## FPS during scroll

`dumpsys gfxinfo` while swiping through the whole list (25 swipes down, 10 up):

| App | Frames | Median frame | 90th pct |
|---|---:|---:|---:|
| Tripare | 623 | 150 ms | 250 ms |
| Android Settings (baseline, same swipes) | 220 | 133 ms | 150 ms |

The emulator uses software rendering (`ro.hardware.egl=emulation`). Even the system Settings app misses
every frame, so these numbers say nothing about the app's real frame rate. **60 fps must be measured on a
physical device:** use the in-app Perf Monitor (Dev Menu → Perf Monitor) or
`adb shell dumpsys gfxinfo com.tripare` after scrolling.

What the list does to stay smooth is described in
[DECISIONS.md › List performance](DECISIONS.md#list-performance-payload-richness-per-row).

## Still to capture on a device

- [ ] Profiler screenshot of the full 283-breed list render (React DevTools Profiler).
- [ ] Memory screenshot during scroll (Xcode Instruments / Android Studio profiler).
- [ ] FPS during scroll (Perf Monitor overlay).
