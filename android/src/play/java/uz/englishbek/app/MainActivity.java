package uz.englishbek.app;
import android.app.Activity;

import android.content.Intent;
import java.io.*;
import android.widget.Toast;
import android.os.Bundle;
import android.webkit.*;
public class MainActivity extends Activity {
 private LessonVoice voice;
 private PermissionRequest mic;
 private void grantMic(){
  if(mic==null)return;
  if(checkSelfPermission("android.permission.RECORD_AUDIO")==0)mic.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
  else mic.deny();
  mic=null;
 }
 @Override public void onRequestPermissionsResult(int code,String[] names,int[] grants){
  super.onRequestPermissionsResult(code,names,grants);
  if(code==88)grantMic();
 }
 private WebView view;
 @Override public void onCreate(Bundle state){
  super.onCreate(state);
  view=new WebView(this);
  view.setBackgroundColor(0xff0c0e14);
  WebSettings s=view.getSettings();
  s.setJavaScriptEnabled(true);
  s.setDomStorageEnabled(true);
  s.setAllowFileAccess(false);
  s.setAllowContentAccess(false);
  s.setAllowFileAccessFromFileURLs(false);
  s.setAllowUniversalAccessFromFileURLs(false);
  s.setBlockNetworkLoads(false);
  view.setWebViewClient(new WebViewClient(){
   @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest request){
    android.net.Uri uri=request.getUrl();
    String path=uri.getPath();
    if("https".equals(uri.getScheme()) && "kpbwourlcuwtsxawabzx.supabase.co".equals(uri.getHost())
      && uri.getPort()==-1 && path!=null && (path.startsWith("/auth/v1/")||path.startsWith("/rest/v1/")))return null;
    if("data".equals(uri.getScheme())||"blob".equals(uri.getScheme())||HOME.equals(uri.toString())
      ||"file:///android_asset/dictionary.js".equals(uri.toString())
      ||"file:///android_asset/lessons.js".equals(uri.toString())
      ||uri.toString().matches("file:///android_asset/murphy/(section|data|audio-[0-9]{2,3})[.]js")
      ||"file:///android_asset/banner.jpeg".equals(uri.toString())||uri.toString().matches("file:///android_asset/tracks/[0-9]+[.]mp3"))return null;
    return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
   }
   @Override public boolean shouldOverrideUrlLoading(WebView w,String u){
    if(u.equals("englishbek://exam")){startActivity(new Intent(MainActivity.this,ExamActivity.class));return true;}
    return !u.equals(HOME) && !u.startsWith(HOME+"#");
   }
  });
  voice=new LessonVoice(this,view);view.addJavascriptInterface(voice,"LessonVoice");
  view.addJavascriptInterface(new Reminder.Bridge(this),"StudyReminder");
  view.setWebChromeClient(new WebChromeClient(){
   @Override public void onPermissionRequest(PermissionRequest r){
    if(!"file".equals(r.getOrigin().getScheme())||view.getUrl()==null||!view.getUrl().split("#")[0].equals(HOME)||mic!=null||
       !java.util.Arrays.asList(r.getResources()).contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE)){r.deny();return;}
    mic=r;
    if(checkSelfPermission("android.permission.RECORD_AUDIO")==0)grantMic();
    else requestPermissions(new String[]{"android.permission.RECORD_AUDIO"},88);
   }
   @Override public void onPermissionRequestCanceled(PermissionRequest r){if(mic==r)mic=null;}
  });
  setContentView(view);
  view.loadUrl(HOME);
 }
 private static final String HOME="file:///android_asset/index.html";
 @Override public void onBackPressed(){if(view.canGoBack())view.goBack();else super.onBackPressed();}
 @Override protected void onSaveInstanceState(Bundle b){super.onSaveInstanceState(b);view.saveState(b);}
 @Override protected void onPause(){if(voice!=null)voice.stop();view.loadUrl("javascript:if(typeof stopAudio==='function')stopAudio()");view.onPause();super.onPause();}
 @Override protected void onResume(){super.onResume();view.onResume();}
 @Override protected void onDestroy(){if(voice!=null)voice.close();view.destroy();super.onDestroy();}
}
