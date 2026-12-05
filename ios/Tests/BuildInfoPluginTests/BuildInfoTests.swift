import XCTest
@testable import BuildInfoPlugin

class BuildInfoTests: XCTestCase {
    private func source(simulator: Bool = false, profile: EmbeddedProfile?, sandbox: Bool = false) async -> String {
        await BuildInfo.installSource(simulator: simulator, profile: profile, sandbox: { sandbox })
    }

    func testSimulatorIsDeveloper() async {
        let result = await source(simulator: true, profile: nil, sandbox: false)
        XCTAssertEqual(result, "developer")
    }

    func testDebuggableProfileIsDeveloper() async {
        let profile = EmbeddedProfile(debuggable: true, listsDevices: true, allDevices: false)
        let result = await source(profile: profile)
        XCTAssertEqual(result, "developer")
    }

    func testDeviceListWithoutDebuggerIsAdHoc() async {
        let profile = EmbeddedProfile(debuggable: false, listsDevices: true, allDevices: false)
        let result = await source(profile: profile)
        XCTAssertEqual(result, "adhoc")
    }

    func testAllDevicesIsEnterprise() async {
        let profile = EmbeddedProfile(debuggable: false, listsDevices: false, allDevices: true)
        let result = await source(profile: profile)
        XCTAssertEqual(result, "enterprise")
    }

    func testNoProfileInSandboxIsTestFlight() async {
        let result = await source(profile: nil, sandbox: true)
        XCTAssertEqual(result, "testflight")
    }

    func testNoProfileInProductionIsAppStore() async {
        let result = await source(profile: nil, sandbox: false)
        XCTAssertEqual(result, "appstore")
    }

    func testParsesProfileWrappedInSignature() {
        let plist = """
        <?xml version="1.0" encoding="UTF-8"?>
        <!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
        <plist version="1.0"><dict>
        <key>Entitlements</key><dict><key>get-task-allow</key><true/></dict>
        <key>ProvisionedDevices</key><array><string>00008140-0000000000000000</string></array>
        </dict></plist>
        """
        var data = Data([0x30, 0x82, 0x01, 0x00])  // CMS header bytes before the plist
        data.append(Data(plist.utf8))
        data.append(Data([0x00, 0xA0]))  // signature bytes after it
        XCTAssertEqual(
            EmbeddedProfile(data: data),
            EmbeddedProfile(debuggable: true, listsDevices: true, allDevices: false)
        )
    }

    func testRejectsDataWithoutPlist() {
        XCTAssertNil(EmbeddedProfile(data: Data([0x00, 0x01, 0x02])))
    }
}
