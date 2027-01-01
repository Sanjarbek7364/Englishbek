package uz.englishbek.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.widget.Toast;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.*;
import java.net.*;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.Locale;

final class ApkUpdate {
    static final String SERVER = "https://raw.githubusercontent.com/Sanjarbek7364/Englishbek/main/";
    static final long MAX_APK_BYTES = 100L * 1024 * 1024;
    static final String CACHE_APK = "englishbek-update.apk";

    static final class Release {
        final int code;
        final String name, displayName, packageName, sha256;
        final long size;
        final String[] parts;
        Release(JSONObject j) throws Exception {
            code = j.getInt("versionCode");
            name = j.getString("versionName");
            displayName = j.optString("displayName", name);
            packageName = j.getString("packageName");
            sha256 = j.getString("sha256").toLowerCase(Locale.US);
            size = j.getLong("size");
            JSONArray a = j.getJSONArray("parts");
            if (code < 1 || !name.matches("[0-9]+[.][0-9]+[.][0-9]+") ||
                (!displayName.equals(name) && !(displayName.equals(Integer.toString(code)) && name.equals(displayName + ".0.0"))) ||
                !sha256.matches("[a-f0-9]{64}") || size < 1 || size > MAX_APK_BYTES ||
                a.length() < 1 || a.length() > 100) throw new IOException("Invalid update metadata");
            parts = new String[a.length()];
            for (int i=0; i<a.length(); i++) {
                String part = a.getString(i);
                if (!part.equals(String.format(Locale.US, "updates/%s/part-%03d.bin", name, i)))
                    throw new IOException("Invalid update path");
                parts[i] = part;
            }
        }
    }

    static HttpURLConnection open(String path) throws IOException {
        try {return connect(path);} catch(IOException first){return connect(path);}
    }
    static HttpURLConnection connect(String path) throws IOException {
        if ("version.json".equals(path)) path += "?t="+System.currentTimeMillis();
        HttpURLConnection c = (HttpURLConnection)new URL(SERVER + path).openConnection();
        c.setConnectTimeout(7000);
        c.setReadTimeout(12000);
        c.setUseCaches(false);
        c.setInstanceFollowRedirects(false);
        if (c.getResponseCode() != 200) {
            c.disconnect();
            throw new IOException("Update unavailable");
        }
        return c;
    }

    static Release check(Activity activity) throws Exception {
        HttpURLConnection c = open("version.json");
        try (InputStream in = c.getInputStream(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            byte[] b = new byte[4096];
            int n;
            while ((n = in.read(b)) != -1) {
                if (out.size() + n > 32768) throw new IOException("Metadata too large");
                out.write(b, 0, n);
            }
            JSONObject j = new JSONObject(out.toString("UTF-8"));
            PackageInfo current = activity.getPackageManager().getPackageInfo(activity.getPackageName(), 0);
            if (!activity.getPackageName().equals(j.getString("packageName")) || j.getInt("versionCode") < current.versionCode)
                throw new IOException("Stale or unrelated manifest");
            if (j.getInt("versionCode") == current.versionCode) return null;
            Release release = new Release(j);
            if (!activity.getPackageName().equals(release.packageName)) return null;
            return release;
        } finally { c.disconnect(); }
    }

    static boolean sameSigner(Signature[] a, Signature[] b) {
        if (a == null || b == null || a.length == 0 || a.length != b.length) return false;
        for (Signature signature : a) if (!Arrays.asList(b).contains(signature)) return false;
        return true;
    }

    interface Progress {void report(int percent);}
    static void download(Activity a, Release release,Progress progress) throws Exception {
        File target = new File(a.getCacheDir(), CACHE_APK);
        File tmp = new File(a.getCacheDir(), "englishbek-update.tmp.apk");
        boolean ok = false;
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            long count = 0;
            try (FileOutputStream out = new FileOutputStream(tmp)) {
                int last=-1;
                for (String part : release.parts) {
                    HttpURLConnection c = open(part);
                    try (InputStream in = c.getInputStream()) {
                        byte[] b = new byte[65536];
                        int n;
                        while ((n = in.read(b)) != -1) {
                            count += n;
                            if (count > release.size) throw new IOException("Size mismatch");
                            digest.update(b, 0, n);
                            out.write(b, 0, n);
                            int pct=(int)(count*100/release.size);
                            if(pct!=last){progress.report(pct);last=pct;}
                        }
                    } finally { c.disconnect(); }
                }
                out.getFD().sync();
            }
            StringBuilder hash = new StringBuilder();
            for (byte value : digest.digest()) hash.append(String.format(Locale.US,"%02x",value & 0xff));
            if (count != release.size || !release.sha256.equals(hash.toString()))
                throw new IOException("File integrity check failed");
            PackageManager pm = a.getPackageManager();
            PackageInfo installed = pm.getPackageInfo(a.getPackageName(), PackageManager.GET_SIGNATURES);
            PackageInfo update = pm.getPackageArchiveInfo(tmp.getAbsolutePath(), PackageManager.GET_SIGNATURES);
            if (update == null || !a.getPackageName().equals(update.packageName) ||
                update.versionCode != release.code || update.versionCode <= installed.versionCode ||
                !sameSigner(installed.signatures, update.signatures))
                throw new IOException("Package or signing certificate mismatch");
            if (target.exists() && !target.delete()) throw new IOException("Cache unavailable");
            if (!tmp.renameTo(target)) throw new IOException("Cache unavailable");
            ok = true;
        } finally { if (!ok) tmp.delete(); }
    }

    static void install(Activity a) {
        if (Build.VERSION.SDK_INT >= 26 && !a.getPackageManager().canRequestPackageInstalls()) {
            new AlertDialog.Builder(a).setTitle("O‘rnatishga ruxsat")
                .setMessage("Android sozlamalarida Englishbek uchun ilova o‘rnatishga ruxsat bering. So‘ng Yangilash tugmasini qayta bosing.")
                .setNegativeButton("Bekor",null)
                .setPositiveButton("Sozlamalarni ochish",(d,w)->{
                    try { a.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                            Uri.parse("package:" + a.getPackageName()))); }
                    catch (Exception e) { Toast.makeText(a,"Sozlamalarni qo‘lda oching.",Toast.LENGTH_LONG).show(); }
                }).show();
            return;
        }
        Uri uri = Uri.parse("content://" + a.getPackageName() + ".updates/apk");
        Intent i = new Intent(Intent.ACTION_VIEW);
        i.setDataAndType(uri,"application/vnd.android.package-archive");
        i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        try { a.startActivity(i); }
        catch (Exception e) { Toast.makeText(a,"O‘rnatish oynasi ochilmadi.",Toast.LENGTH_LONG).show(); }
    }
}

