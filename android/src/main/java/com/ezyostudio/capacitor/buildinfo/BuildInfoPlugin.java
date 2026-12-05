package com.ezyostudio.capacitor.buildinfo;

import android.content.Context;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "BuildInfo")
public class BuildInfoPlugin extends Plugin {

    private final BuildInfo implementation = new BuildInfo();

    @PluginMethod
    public void get(PluginCall call) {
        Context context = getContext();
        boolean debug = implementation.isDebug(context);
        boolean emulator = implementation.isEmulator();
        String installer = implementation.installer(context);
        String[] versionAndBuild = implementation.versionAndBuild(context);

        JSObject ret = new JSObject();
        ret.put("debug", debug);
        ret.put("simulator", emulator);
        ret.put("installSource", BuildInfo.installSource(debug, emulator, installer));
        if (installer != null) ret.put("installer", installer);
        ret.put("version", versionAndBuild[0]);
        ret.put("build", versionAndBuild[1]);
        call.resolve(ret);
    }
}
