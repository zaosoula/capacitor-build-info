# @ezyostudio/capacitor-build-info

Tell a debug, developer, TestFlight, App Store or Play Store build apart at runtime, in one call.

```ts
import { BuildInfo } from '@ezyostudio/capacitor-build-info';

const info = await BuildInfo.get();
// { debug: true, simulator: false, installSource: 'developer', version: '2.0.0', build: '1' }

if (info.debug || info.installSource === 'developer') {
  // e.g. skip over-the-air updates on builds installed from Xcode or Android Studio
}
```

## Why

Some behaviour must differ between a build a developer installs and the one users get: over-the-air
updates, analytics, crash reporting, review prompts, sandbox payments. On iOS, "debug" only exists at
compile time (`#if DEBUG`), so the web layer cannot see it without a native call. This plugin makes that
call and also works out where the binary came from.

## How it decides

| Field | iOS | Android |
| --- | --- | --- |
| `debug` | compiled with the `DEBUG` flag (Xcode Debug configuration) | `ApplicationInfo.FLAG_DEBUGGABLE` |
| `simulator` | `targetEnvironment(simulator)` (Apple silicon too) | emulator build fingerprints |
| `installSource` | simulator or debuggable profile (`get-task-allow`) → `developer`; device list → `adhoc`; all devices → `enterprise`; no profile → receipt environment (StoreKit 2 `AppTransaction` when there is no receipt location): sandbox → `testflight`, production → `appstore` | debuggable or emulator → `developer`; installer `com.android.vending` → `playstore`; no installer or the system package installer → `sideload`; any other store → `other` (`installer` holds its package name) |
| `version` / `build` | `CFBundleShortVersionString` / `CFBundleVersion` | `versionName` / `versionCode` |

On the web, only a page served from a loopback address (`localhost`, `*.localhost`, `127.0.0.0/8`, `::1`)
returns `debug: true` and `installSource: 'developer'`; any other page returns `debug: false` and
`installSource: 'unknown'`. To count more hosts, list them (exact names, `*.subdomain` wildcards or IPv4
CIDR ranges from `/8` to `/32`); native platforms ignore the option:

```ts
await BuildInfo.get({ developerHosts: ['*.local', '192.168.1.0/24'] });
```

Requires Capacitor 8 or later, iOS 15+, Android API 24+. `get()` answers instantly and offline; it only
waits on StoreKit (at most 2 seconds) on the rare devices that give no receipt location.


## Not a security control

Every field describes the device the code runs on, and that device belongs to the user. On a jailbroken or
rooted phone, in a repackaged app, or in a browser console, any of them can be forged. Use the result for
convenience only: skip over-the-air updates, show a developer menu, tag analytics. Never use it to grant
access, unlock paid features or decide anything a server should decide; check those on the server.

The plugin takes no input on native platforms, makes no network request of its own (on iOS, StoreKit may
contact Apple), stores nothing, asks for no permission and has no runtime dependency.

## Install

To use npm

```bash
npm install @ezyostudio/capacitor-build-info
```

To use yarn

```bash
yarn add @ezyostudio/capacitor-build-info
```

Sync native files

```bash
npx cap sync
```

## API

<docgen-index>

* [`get(...)`](#get)
* [Interfaces](#interfaces)
* [Type Aliases](#type-aliases)

</docgen-index>

<docgen-api>
<!--Update the source file JSDoc comments and rerun docgen to update the docs below-->

### get(...)

```typescript
get(options?: GetOptions | undefined) => Promise<BuildInfoResult>
```

Everything the plugin knows about the running build, in one call.

The result does not change while the app runs; call it once at startup.
Never use it to grant access or unlock features: see the README.

| Param         | Type                                              |
| ------------- | ------------------------------------------------- |
| **`options`** | <code><a href="#getoptions">GetOptions</a></code> |

**Returns:** <code>Promise&lt;<a href="#buildinforesult">BuildInfoResult</a>&gt;</code>

--------------------


### Interfaces


#### BuildInfoResult

| Prop                | Type                                                    | Description                                                                                                                                                                                                                                                                          |
| ------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **`debug`**         | <code>boolean</code>                                    | The binary was compiled in a debug configuration. iOS: the app was built with the `DEBUG` Swift flag (Xcode's Debug configuration). Android: the app is debuggable (`FLAG_DEBUGGABLE`). Web: `true` when the page is served from a loopback address or from one of `developerHosts`. |
| **`simulator`**     | <code>boolean</code>                                    | Running in the iOS simulator or an Android emulator.                                                                                                                                                                                                                                 |
| **`installSource`** | <code><a href="#installsource">InstallSource</a></code> | Where the running binary came from.                                                                                                                                                                                                                                                  |
| **`installer`**     | <code>string</code>                                     | Android only: the package name of the app that installed this one (`com.android.vending` for Google Play), when there is one.                                                                                                                                                        |
| **`version`**       | <code>string</code>                                     | User-facing version: `CFBundleShortVersionString` / `versionName`.                                                                                                                                                                                                                   |
| **`build`**         | <code>string</code>                                     | Build number: `CFBundleVersion` / `versionCode`.                                                                                                                                                                                                                                     |


#### GetOptions

| Prop                 | Type                  | Description                                                                                                                                                                                                                                                                                                                                                                                                     |
| -------------------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`developerHosts`** | <code>string[]</code> | Web only: extra hosts that count as a developer machine, on top of the loopback addresses (`localhost`, `*.localhost`, `127.0.0.0/8`, `::1`). Each entry is an exact hostname (`dev.example.test`), a subdomain wildcard (`*.example.test`, which does not match `example.test` itself) or an IPv4 range in CIDR notation (`192.168.1.0/24`). Invalid entries are ignored. Native platforms ignore this option. |


### Type Aliases


#### InstallSource

Where the running binary came from.

- `appstore`: downloaded from the App Store.
- `testflight`: installed through TestFlight.
- `playstore`: installed by Google Play (production or a testing track).
- `developer`: built and installed from a developer machine (Xcode,
  `devicectl`, `cap run`, Android Studio, `adb install` of a debuggable APK),
  or running in a simulator or emulator; on the web, a page served from a
  loopback address or from one of `developerHosts`.
- `adhoc`: iOS ad-hoc distribution (a profile listing devices, not debuggable).
- `enterprise`: iOS in-house (enterprise) distribution.
- `sideload`: Android APK installed by hand, not debuggable.
- `other`: Android app installed by another store (see `installer`).
- `unknown`: the platform cannot tell (any other web page).

<code>'appstore' | 'testflight' | 'playstore' | 'developer' | 'adhoc' | 'enterprise' | 'sideload' | 'other' | 'unknown'</code>

</docgen-api>
