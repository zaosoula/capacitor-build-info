package com.ezyostudio.capacitor.buildinfo

import com.getcapacitor.Logger

class BuildInfo {

    fun echo(value: String): String {
        Logger.info("Echo", value)

        return value
    }
}
