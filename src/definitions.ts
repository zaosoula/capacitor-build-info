/**
 * Where the running binary came from.
 *
 * - `appstore`: downloaded from the App Store.
 * - `testflight`: installed through TestFlight.
 * - `playstore`: installed by Google Play (production or a testing track).
 * - `developer`: built and installed from a developer machine (Xcode,
 *   `devicectl`, `cap run`, Android Studio, `adb install` of a debuggable APK),
 *   or running in a simulator or emulator; on the web, a page served from
 *   localhost or a private network address.
 * - `adhoc`: iOS ad-hoc distribution (a profile listing devices, not debuggable).
 * - `enterprise`: iOS in-house (enterprise) distribution.
 * - `sideload`: Android APK installed by hand, not debuggable.
 * - `other`: Android app installed by another store (see `installer`).
 * - `unknown`: the platform cannot tell (a web page on a public host).
 */
export type InstallSource =
  'appstore' | 'testflight' | 'playstore' | 'developer' | 'adhoc' | 'enterprise' | 'sideload' | 'other' | 'unknown';

export interface BuildInfoResult {
  /**
   * The binary was compiled in a debug configuration.
   *
   * iOS: the app was built with the `DEBUG` Swift flag (Xcode's Debug
   * configuration). Android: the app is debuggable (`FLAG_DEBUGGABLE`).
   * Web: `true` when the page is served from localhost or a private network address.
   */
  debug: boolean;
  /** Running in the iOS simulator or an Android emulator. */
  simulator: boolean;
  /** Where the running binary came from. */
  installSource: InstallSource;
  /**
   * Android only: the package name of the app that installed this one
   * (`com.android.vending` for Google Play), when there is one.
   */
  installer?: string;
  /** User-facing version: `CFBundleShortVersionString` / `versionName`. */
  version: string;
  /** Build number: `CFBundleVersion` / `versionCode`. */
  build: string;
}

export interface BuildInfoPlugin {
  /**
   * Everything the plugin knows about the running build, in one call.
   *
   * The result does not change while the app runs; call it once at startup.
   */
  get(): Promise<BuildInfoResult>;
}
