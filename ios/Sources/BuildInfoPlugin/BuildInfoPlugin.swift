import Foundation
import Capacitor

@objc(BuildInfoPlugin)
public class BuildInfoPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "BuildInfoPlugin"
    public let jsName = "BuildInfo"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "get", returnType: CAPPluginReturnPromise)
    ]
    private let implementation = BuildInfo()

    @objc func get(_ call: CAPPluginCall) {
        Task {
            call.resolve(await implementation.get())
        }
    }
}
