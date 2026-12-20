Englishbek 1.1.1
Android Studio, Gradle 8.7, JDK 17, SDK 34. Run gradle assembleDebug.
The preview signing key is excluded. Builds signed with a different key cannot update the preview in place.

Darajalar > Yangilash reads Sanjarbek7364/Englishbek main/index.html over HTTPS.
For the existing website format, Feed.merge replaces the block from const levels up to const $ (levels, lessons and audio). Keep existing lesson IDs stable to preserve progress.
For full web UI changes, publish the revised src/main/assets/index.html as main/index.html with the englishbek-mobile-v1 marker, storage key, course data declarations and refresh handler preserved. The Android button uses the englishbek://refresh scheme. Native Android changes need a new APK.
Only publish trusted reviewed content. The app renders the website's JavaScript in a WebView. Network loading by WebView and local file access are disabled. Downloads run in the Android host. No native JavascriptInterface is exposed.
