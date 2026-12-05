package com.ezyostudio.capacitor.buildinfo;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

import org.junit.Test;

public class BuildInfoTest {

    @Test
    public void debuggableIsDeveloperWhateverTheInstaller() {
        assertEquals("developer", BuildInfo.installSource(true, false, "com.android.vending"));
        assertEquals("developer", BuildInfo.installSource(true, false, null));
    }

    @Test
    public void emulatorIsDeveloper() {
        assertEquals("developer", BuildInfo.installSource(false, true, null));
    }

    @Test
    public void playInstallerIsPlayStore() {
        assertEquals("playstore", BuildInfo.installSource(false, false, "com.android.vending"));
    }

    @Test
    public void noInstallerOrPackageInstallerIsSideload() {
        assertEquals("sideload", BuildInfo.installSource(false, false, null));
        assertEquals("sideload", BuildInfo.installSource(false, false, ""));
        assertEquals("sideload", BuildInfo.installSource(false, false, "com.google.android.packageinstaller"));
    }

    @Test
    public void otherStoreIsOther() {
        assertEquals("other", BuildInfo.installSource(false, false, "com.amazon.venezia"));
    }

    @Test
    public void recognisesEmulators() {
        assertTrue(
            BuildInfo.isEmulator("google/sdk_gphone64_arm64/emu64a", "sdk_gphone64_arm64", "Google", "sdk_gphone64_arm64", "ranchu")
        );
        assertFalse(BuildInfo.isEmulator("google/husky/husky:15/AP4A", "Pixel 8 Pro", "Google", "husky", "husky"));
    }
}
