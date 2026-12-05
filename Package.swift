// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "EzyostudioCapacitorBuildInfo",
    platforms: [.iOS(.v16)],
    products: [
        .library(
            name: "EzyostudioCapacitorBuildInfo",
            targets: ["BuildInfoPlugin"])
    ],
    dependencies: [
        .package(name: "capacitor-ios", path: "example-app/node_modules/@capacitor/ios")
    ],
    targets: [
        .target(
            name: "BuildInfoPlugin",
            dependencies: [
                .product(name: "Capacitor", package: "capacitor-ios")
            ],
            path: "ios/Sources/BuildInfoPlugin"),
        .testTarget(
            name: "BuildInfoPluginTests",
            dependencies: ["BuildInfoPlugin"],
            path: "ios/Tests/BuildInfoPluginTests")
    ]
)