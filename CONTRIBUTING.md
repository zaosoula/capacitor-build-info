# Contributing

This guide provides instructions for contributing to this Capacitor plugin.

## Developing

### Local Setup

1. Fork and clone the repo.
1. Install the dependencies.

    ```shell
    npm install
    ```

1. Install SwiftLint if you're on macOS.

    ```shell
    brew install swiftlint
    ```

### Scripts

#### `npm run build`

Build the plugin web assets and generate plugin API documentation using [`@capacitor/docgen`](https://github.com/ionic-team/capacitor-docgen).

It will compile the TypeScript code from `src/` into ESM JavaScript in `dist/esm/`. These files are used in apps with bundlers when your plugin is imported.

Then, Rollup will bundle the code into a single file at `dist/plugin.js`. This file is used in apps without bundlers by including it as a script in `index.html`.

#### `npm run verify`

Build and validate the web and native projects.

This is useful to run in CI to verify that the plugin builds for all platforms.

#### `npm run lint` / `npm run fmt`

Check formatting and code quality, autoformat/autofix if possible.

This template is integrated with ESLint, Prettier, and SwiftLint. Using these tools is completely optional, but the [Capacitor Community](https://github.com/capacitor-community/) strives to have consistent code style and structure for easier cooperation.

## Publishing

Releases are published from GitHub Actions only (`.github/workflows/release.yml`), through npm trusted
publishing: no npm token exists anywhere, and every version carries provenance. To release:

```shell
npm version patch   # or minor / major: bumps package.json, commits, tags vX.Y.Z
git push --follow-tags
```

The tag runs the full CI (web, Android, iOS), checks that the tag matches `package.json`, publishes to npm
and creates the GitHub release with generated notes.

`npm publish` from a laptop is refused by `prepublishOnly`. The one exception is the very first version,
since npm only lets you set a trusted publisher on a package that exists:

```shell
ALLOW_LOCAL_PUBLISH=1 npm publish --provenance=false
```

Then on npmjs.com, in the package's settings: add the trusted publisher (GitHub Actions, repository
`ezyostudio/capacitor-build-info`, workflow `release.yml`, environment `npm-publish`), require two-factor
authentication and disallow tokens.

> **Note**: The [`files`](https://docs.npmjs.com/cli/v7/configuring-npm/package-json#files) array in `package.json` specifies which files get published. If you rename files/directories or add files elsewhere, you may need to update it.
