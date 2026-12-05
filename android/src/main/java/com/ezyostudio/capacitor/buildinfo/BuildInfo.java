package com.ezyostudio.capacitor.buildinfo;

import android.content.Context;
import android.content.pm.ApplicationInfo;
import android.content.pm.InstallSourceInfo;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.os.Build;

public class BuildInfo {

    static final String PLAY_STORE = "com.android.vending";

    /** Decides the install source from facts gathered on the device. */
    static String installSource(boolean debug, boolean emulator, String installer) {
        if (emulator || debug) return "developer";
        if (installer == null || installer.isEmpty()) return "sideload";
        if (PLAY_STORE.equals(installer)) return "playstore";
        // The system package installer handles APKs opened by hand.
        if ("com.google.android.packageinstaller".equals(installer) || "com.android.packageinstaller".equals(installer)) {
            return "sideload";
        }
        return "other";
    }

    /** Emulator heuristics shared by the common Android emulators. */
    static boolean isEmulator(String fingerprint, String model, String manufacturer, String product, String hardware) {
        return (
            fingerprint.startsWith("generic") ||
            fingerprint.startsWith("unknown") ||
            fingerprint.contains("emulator") ||
            model.contains("google_sdk") ||
            model.contains("Emulator") ||
            model.contains("Android SDK built for") ||
            manufacturer.contains("Genymotion") ||
            product.contains("sdk_gphone") ||
            product.contains("emulator") ||
            product.contains("simulator") ||
            hardware.contains("goldfish") ||
            hardware.contains("ranchu")
        );
    }

    boolean isDebug(Context context) {
        return (context.getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
    }

    boolean isEmulator() {
        return isEmulator(
            nonNull(Build.FINGERPRINT),
            nonNull(Build.MODEL),
            nonNull(Build.MANUFACTURER),
            nonNull(Build.PRODUCT),
            nonNull(Build.HARDWARE)
        );
    }

    @SuppressWarnings("deprecation")
    String installer(Context context) {
        PackageManager pm = context.getPackageManager();
        String name = context.getPackageName();
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                InstallSourceInfo info = pm.getInstallSourceInfo(name);
                return info.getInstallingPackageName();
            }
            return pm.getInstallerPackageName(name);
        } catch (Exception e) {
            return null;
        }
    }

    @SuppressWarnings("deprecation")
    String[] versionAndBuild(Context context) {
        try {
            PackageInfo info = context.getPackageManager().getPackageInfo(context.getPackageName(), 0);
            long code = Build.VERSION.SDK_INT >= Build.VERSION_CODES.P ? info.getLongVersionCode() : info.versionCode;
            return new String[] { info.versionName == null ? "" : info.versionName, String.valueOf(code) };
        } catch (PackageManager.NameNotFoundException e) {
            return new String[] { "", "" };
        }
    }

    private static String nonNull(String value) {
        return value == null ? "" : value;
    }
}
