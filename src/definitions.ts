/**
 * Where the running binary came from.
 *
 * - `appstore`: downloaded from the App Store.
 * - `testflight`: installed through TestFlight.
 * - `playstore`: installed by Google Play (production or a testing track).
 * - `developer`: built and installed from a developer machine (Xcode,
 *   `devicectl`, `cap run`, Android Studio, `adb install` of a debuggable APK),
 *   or running in a simulator or emulator; on the web, a page served from a
 *   loopback address or from one of `developerHosts`.
 * - `adhoc`: iOS ad-hoc distribution (a profile listing devices, not debuggable).
 * - `enterprise`: iOS in-house (enterprise) distribution.
 * - `sideload`: Android APK installed by hand, not debuggable.
 * - `other`: Android app installed by another store (see `installer`).
 * - `unknown`: the platform cannot tell (any other web page).
 */
export type InstallSource =
  'appstore' | 'testflight' | 'playstore' | 'developer' | 'adhoc' | 'enterprise' | 'sideload' | 'other' | 'unknown';

export interface BuildInfoResult {
  /**
   * The binary was compiled in a debug configuration.
   *
   * iOS: the app was built with the `DEBUG` Swift flag (Xcode's Debug
   * configuration). Android: the app is debuggable (`FLAG_DEBUGGABLE`).
   * Web: `true` when the page is served from a loopback address or from one
   * of `developerHosts`.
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

export interface GetOptions {
  /**
   * Web only: extra hosts that count as a developer machine, on top of the
   * loopback addresses (`localhost`, `*.localhost`, `127.0.0.0/8`, `::1`).
   *
   * Each entry is an exact hostname (`dev.example.test`), a subdomain wildcard
   * (`*.example.test`, which does not match `example.test` itself) or an IPv4
   * range in CIDR notation (`192.168.1.0/24`). Invalid entries are ignored.
   * Native platforms ignore this option.
   */
  developerHosts?: string[];
}

export interface BuildInfoPlugin {
  /**
   * Everything the plugin knows about the running build, in one call.
   *
   * The result does not change while the app runs; call it once at startup.
   * Never use it to grant access or unlock features: see the README.
   */
  get(options?: GetOptions): Promise<BuildInfoResult>;
}
