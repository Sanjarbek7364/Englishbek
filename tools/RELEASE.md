# Integer Android releases (41 and later)

The distributed 2.3.1 APK is versionCode 25. The Android source checked in at
the time of this migration is older (2.2.3 / 17). **Do not release a rebuilt
older source tree as version 41.** First recover the complete 2.3.1 source and
merge the Murphy integration, preserving the authentication, admin, profile,
wallet and update features. Keep the package `uz.englishbek.app.words` and sign
with the existing direct-release certificate and private key. Do not commit
the signing key or passwords.

For the actual APK, set both versionCode and versionName to 41. For legacy
clients the update metadata uses a wire alias `41.0.0` and corresponding
`updates/41.0.0/` part paths; the APK itself has versionName `41`. Newer
clients use `displayName` for the prompt, legacy clients may show 41.0.0
before installing. Confirm the transition on an installed 2.3.1 device.

After testing the signed APK, run from the repository root with the Android
SDK build tools on PATH:

    python3 tools/publish_direct.py path/to/Englishbek-41.apk

The publisher checks the certificate, package, monotonically increasing
version code, direct-install permission, release build, and all 20 Murphy
audio packs. The check is not a substitute for testing on a phone. Only
commit version.json together with every generated part after verifying the
APK; never commit a placeholder manifest or an unsigned APK.

    python3 tests/publish_direct_test.py
