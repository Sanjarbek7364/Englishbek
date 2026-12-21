Englishbek 1.2.0
Android Studio, Gradle 8.7, JDK 17, SDK 34. Run gradle assembleDebug.
The preview signing key is excluded. Builds signed with a different key cannot update the preview in place.

Darajalar > Yangilash reads Sanjarbek7364/Englishbek main/index.html over HTTPS.
Downloads stream to private temporary storage. The previous 12 MiB cap is removed. Full mobile HTML must fit WebView and device memory. The app checks the content markers before display and replaces the cache only after the course screen loads. Keep lesson IDs stable.
For full web UI changes, publish the revised src/main/assets/index.html as main/index.html with the englishbek-mobile-v1 marker, storage key, course data declarations and refresh handler preserved. The Android button uses the englishbek://refresh scheme. Native Android changes need a new APK.
Only publish trusted reviewed content. The app renders the website's JavaScript in a WebView. Network loading by WebView and local file access are disabled. Downloads run in the Android host. No native JavascriptInterface is exposed.
