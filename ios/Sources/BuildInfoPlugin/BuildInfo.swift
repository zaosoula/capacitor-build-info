import Foundation
import StoreKit

/// What the provisioning profile embedded in the app says about how it was signed.
/// App Store and TestFlight builds carry no profile at all.
struct EmbeddedProfile: Equatable {
    /// `get-task-allow`: a debugger may attach, so the build is a development build.
    let debuggable: Bool
    /// The profile lists device UDIDs (development or ad hoc).
    let listsDevices: Bool
    /// The profile runs on any device (enterprise / in-house).
    let allDevices: Bool

    /// Parses the plist that sits inside the signed (CMS) `embedded.mobileprovision`.
    init?(data: Data) {
        guard
            let start = data.range(of: Data("<?xml".utf8)),
            let end = data.range(of: Data("</plist>".utf8), in: start.lowerBound..<data.endIndex)
        else { return nil }
        let xml = data.subdata(in: start.lowerBound..<end.upperBound)
        guard
            let plist = try? PropertyListSerialization.propertyList(from: xml, format: nil) as? [String: Any]
        else { return nil }
        let entitlements = plist["Entitlements"] as? [String: Any] ?? [:]
        debuggable = entitlements["get-task-allow"] as? Bool ?? false
        listsDevices = !((plist["ProvisionedDevices"] as? [Any]) ?? []).isEmpty
        allDevices = plist["ProvisionsAllDevices"] as? Bool ?? false
    }

    init(debuggable: Bool, listsDevices: Bool, allDevices: Bool) {
        self.debuggable = debuggable
        self.listsDevices = listsDevices
        self.allDevices = allDevices
    }
}

@objc public class BuildInfo: NSObject {
    /// `true` when this code was compiled with the `DEBUG` flag. CocoaPods and
    /// Swift Package Manager build the plugin with the app's configuration, so
    /// this follows the app's Debug / Release choice.
    var debug: Bool {
        #if DEBUG
        return true
        #else
        return false
        #endif
    }

    var simulator: Bool {
        #if targetEnvironment(simulator)
        return true
        #else
        return false
        #endif
    }

    var version: String {
        Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? ""
    }

    var build: String {
        Bundle.main.object(forInfoDictionaryKey: "CFBundleVersion") as? String ?? ""
    }

    func embeddedProfile() -> EmbeddedProfile? {
        guard
            let url = Bundle.main.url(forResource: "embedded", withExtension: "mobileprovision"),
            let data = try? Data(contentsOf: url)
        else { return nil }
        return EmbeddedProfile(data: data)
    }

    /// Decides the install source from facts gathered on the device.
    /// `sandbox` is only consulted when there is no profile (App Store vs TestFlight).
    static func installSource(simulator: Bool, profile: EmbeddedProfile?, sandbox: () async -> Bool) async -> String {
        if simulator { return "developer" }
        if let profile {
            if profile.debuggable { return "developer" }
            if profile.allDevices { return "enterprise" }
            if profile.listsDevices { return "adhoc" }
            return "developer"
        }
        return await sandbox() ? "testflight" : "appstore"
    }

    /// TestFlight installs run against the StoreKit sandbox; App Store ones in production.
    /// The receipt's file name answers instantly and offline, so it goes first; StoreKit 2's
    /// `AppTransaction` (at most 2 s) only runs when the system gives no receipt location.
    func isSandbox() async -> Bool {
        if let receipt = Bundle.main.appStoreReceiptURL {
            return receipt.lastPathComponent == "sandboxReceipt"
        }
        if #available(iOS 16.0, *) {
            if let environment = await appTransactionEnvironment(timeout: 2) {
                return environment == .sandbox || environment == .xcode
            }
        }
        return false
    }

    @available(iOS 16.0, *)
    private func appTransactionEnvironment(timeout: TimeInterval) async -> AppStore.Environment? {
        await withTaskGroup(of: AppStore.Environment?.self) { group in
            group.addTask {
                guard let result = try? await AppTransaction.shared else { return nil }
                switch result {
                case .verified(let transaction), .unverified(let transaction, _):
                    return transaction.environment
                }
            }
            group.addTask {
                try? await Task.sleep(nanoseconds: UInt64(timeout * 1_000_000_000))
                return nil
            }
            let first = await group.next() ?? nil
            group.cancelAll()
            return first
        }
    }

    func get() async -> [String: Any] {
        let source = await Self.installSource(
            simulator: simulator,
            profile: embeddedProfile(),
            sandbox: { await self.isSandbox() }
        )
        return [
            "debug": debug,
            "simulator": simulator,
            "installSource": source,
            "version": version,
            "build": build
        ]
    }
}
