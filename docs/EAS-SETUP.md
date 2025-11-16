# EAS Build & Signing Setup

This document describes steps to configure EAS (Expo Application Services) for building and signing your Android and iOS apps.

## 1. Prerequisites

- An Expo account
- An Apple Developer account (for iOS builds)
- A Google Play Console / keystore (for Android)
- `eas` CLI installed: `npm i -g eas-cli`

## 2. Login and initialize EAS

1. Run `eas login` and follow prompts or `EAS_TOKEN` based login on CI.
2. Run `eas build:configure` to set up EAS with your project (creates `eas.json` if missing and updates config).

## 3. Configure identifiers in `app.json`

- Set `expo.ios.bundleIdentifier` and `expo.android.package`.
- Choose a unique reversed-domain string like `com.mycompany.cricketauction`.

## 4. Android signing

- EAS can generate a keystore for you automatically during `eas build` — choose 'Let EAS manage my credentials' when asked.
- Or use your own keystore: generate a keystore with `keytool -genkey -v -keystore my-release-key.jks -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000`
- Upload keystore using `eas credentials` or via the EAS web console.

## 5. iOS signing

- EAS can manage Apple Credentials (recommended): it uses your Apple Developer account to create provisioning profiles and certificates.
- Or upload your own signing assets via `eas credentials`.

## 6. CI and EAS

- Add `EAS_TOKEN` as a secret to your GitHub repository.
  - Create a token with `eas login` and then `eas token:create`.
  - Add token in GitHub -> Settings -> Secrets -> Actions -> `EAS_TOKEN`.
- Workflows can then run `eas build` with `EAS_TOKEN` env.

## 7. Debugging builds

- Use `eas build --profile development --platform android` to generate a dev client for Android.
- Use `eas build --profile development --platform ios` for iOS simulator builds (requires Apple credentials).

## 8. Publishing updates

- Use `eas update --branch production --message "release notes"` to publish OTA updates after a build.

---

For more EAS options see https://docs.expo.dev/eas/build-reference/
