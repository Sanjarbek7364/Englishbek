package uz.englishbek.app;

import android.Manifest;
import android.app.Activity;
import android.content.pm.PackageManager;
import android.media.MediaPlayer;
import android.media.MediaRecorder;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.File;

public class ExamActivity extends Activity {
    private volatile boolean foreground;
    private MediaPlayer player;
    private MediaRecorder recorder;
    private WebView web;
    private static final String EXAM = "file:///android_asset/exam/index.html";

    private File file(int question) {
        return new File(getFilesDir(), "mock-" + question + ".m4a");
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(0xff10141e);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setBlockNetworkLoads(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return true;
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return true;
            }
        });
        web.addJavascriptInterface(new Bridge(), "ExamAndroid");
        setContentView(web);
        web.loadUrl(EXAM);
    }

    private synchronized boolean end() {
        if (recorder == null) return false;
        try {
            recorder.stop();
            return true;
        } catch (RuntimeException e) {
            return false;
        } finally {
            recorder.release();
            recorder = null;
        }
    }

    private synchronized void silence() {
        if (player != null) {
            player.release();
            player = null;
        }
    }

    public class Bridge {
        @JavascriptInterface public boolean allowed() {
            return checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
        }
        @JavascriptInterface public void request() {
            runOnUiThread(() -> requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 7));
        }
        @JavascriptInterface public boolean record(int question) {
            synchronized (ExamActivity.this) {
                if (question < 0 || question > 7 || !foreground || !allowed()) return false;
                silence();
                end();
                try {
                    recorder = new MediaRecorder();
                    recorder.setAudioSource(MediaRecorder.AudioSource.MIC);
                    recorder.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4);
                    recorder.setAudioEncoder(MediaRecorder.AudioEncoder.AAC);
                    recorder.setAudioSamplingRate(44100);
                    recorder.setAudioEncodingBitRate(96000);
                    recorder.setMaxDuration(125000);
                    recorder.setOutputFile(file(question).getAbsolutePath());
                    recorder.prepare();
                    recorder.start();
                    return true;
                } catch (Exception e) {
                    end();
                    return false;
                }
            }
        }
        @JavascriptInterface public boolean stop() { return end(); }
        @JavascriptInterface public void stopPlay() { silence(); }
        @JavascriptInterface public void play(int question) {
            synchronized (ExamActivity.this) {
                if (question < 0 || question > 7 || !foreground) return;
                silence();
                try {
                    player = new MediaPlayer();
                    player.setDataSource(file(question).getAbsolutePath());
                    player.prepare();
                    player.start();
                } catch (Exception e) {
                    silence();
                    runOnUiThread(() -> web.evaluateJavascript("notice('Yozuv ochilmadi')", null));
                }
            }
        }
        @JavascriptInterface public void clear() {
            synchronized (ExamActivity.this) {
                silence();
                end();
                for (int i = 0; i < 8; i++) file(i).delete();
            }
        }
        @JavascriptInterface public void exit() { runOnUiThread(() -> finish()); }
    }

    @Override public void onBackPressed() {
        web.evaluateJavascript("if(typeof back==='function')back();else ExamAndroid.exit()", null);
    }
    @Override protected void onPause() {
        foreground = false;
        end();
        silence();
        web.evaluateJavascript("if(window.interrupted)interrupted();if(typeof audio!=='undefined'&&audio)audio.pause()", null);
        web.onPause();
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        foreground = true;
        web.onResume();
        web.evaluateJavascript("if(document.getElementById('player'))player()", null);
    }
    @Override protected void onDestroy() {
        end();
        silence();
        web.removeJavascriptInterface("ExamAndroid");
        web.destroy();
        super.onDestroy();
    }
}
