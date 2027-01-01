package uz.englishbek.app;
import android.app.Activity;
import android.app.AlertDialog;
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
  view.addJavascriptInterface(new UpdateBridge(),"EnglishbekUpdates");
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
    if(u.equals("englishbek://refresh")){checkUpdate();return true;}
    if(u.equals("englishbek://ready")){accept();return true;}
    return !u.equals(HOME) && !u.startsWith(HOME+"#");
   }
   @Override public void onPageFinished(WebView w,String url){
    if(pending!=null && HOME.equals(url))
     w.loadUrl("javascript:if(document.getElementById('refresh')&&document.querySelector('.lessonrow')&&typeof updateDone==='function')location.href='englishbek://ready'");
    if(reset && HOME.equals(url)){w.clearHistory();reset=false;}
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
  cache=new File(getFilesDir(),"content-signed-v1.bin");
  new File(getFilesDir(),"content-v4.html").delete();
  try{contentKey=Feed.bytes(getAssets().open("content-public.der"),2048);}catch(IOException ignored){}

  showCurrent();
 }
 private byte[] contentKey;
 private File cache,pending;
 private boolean busy,reset,closed;
 private void showCurrent(){
  reset=true;
  if(contentKey==null||!cache.exists()){view.loadUrl(HOME);return;}
  {
   new Thread(new Runnable(){public void run(){
    try{
     final String html=Feed.read(cache,contentKey);
     runOnUiThread(new Runnable(){public void run(){if(!closed)show(html);}});
    }catch(IOException|OutOfMemoryError e){
     runOnUiThread(new Runnable(){public void run(){if(!closed){cache.delete();view.loadUrl(HOME);}}});
    }
   }}).start();
  }
 }
 private String asset(String name)throws IOException{
  try(Reader reader=new InputStreamReader(getAssets().open(name),"UTF-8")){
   StringBuilder result=new StringBuilder();
   char[] buf=new char[32768];int n;
   while((n=reader.read(buf))!=-1)result.append(buf,0,n);
   return result.toString();
  }
 }
 private void show(String html){
  try{
   int pos=html.lastIndexOf("const storageKey = 'englishbek-v1';");
   int start=html.lastIndexOf("render();",html.lastIndexOf("})();"));
   if(pos<0||start<=pos)throw new IOException();
   String suffix=html.substring(pos,start).replace("const storageKey =", "let storageKey =");
   html=html.substring(0,pos)+suffix+"\n"+asset("cloud.js")+"\n"+asset("profile.js")+"\n"+asset("entry.js")+"\n"+html.substring(start);
  }catch(IOException e){
   if(pending!=null){pending.delete();pending=null;busy=false;showCurrent();return;}
   toast("Profilni yuklab bo‘lmadi. Oflayn rejim.");
  }
  reset=true;
  view.loadDataWithBaseURL(HOME,html,"text/html","UTF-8",HOME);
 }
 public final class UpdateBridge {
  @JavascriptInterface public void check(){
   runOnUiThread(()->{if(!closed)checkUpdate();});
  }
 }
 private void message(String msg){
  busy=false;
  view.evaluateJavascript("window.updateDone && window.updateDone("+org.json.JSONObject.quote(msg)+")",null);
 }
 private boolean foreground,checking,manualRequested,promptOpen;
 @Override protected void onStart(){
  super.onStart();
  foreground=true;
  checkUpdate(true);
 }
 @Override protected void onStop(){
  foreground=false;
  super.onStop();
 }
 private void checkUpdate(){checkUpdate(false);}
 private void checkUpdate(boolean automatic){
  if(closed||isFinishing())return;
  if(checking){if(!automatic)manualRequested=true;return;}
  if(busy||promptOpen){
   if(!automatic)view.evaluateJavascript("window.updateDone && window.updateDone('Yangilash davom etmoqda.')",null);
   return;
  }
  checking=true;
  manualRequested=!automatic;
  busy=true;
  new Thread(()->{
   ApkUpdate.Release update=null;
   boolean failed=false;
   try{update=ApkUpdate.check(MainActivity.this);}catch(Exception e){failed=true;}
   final ApkUpdate.Release release=update;
   final boolean versionFailed=failed;
   runOnUiThread(()->{
    checking=false;
    busy=false;
    if(closed||isFinishing())return;
    if(!foreground){
     if(manualRequested)message("Tekshiruv yakunlandi.");
     return;
    }
    if(release==null){
     if(!manualRequested)return;
     if(versionFailed){
      message("Versiyani tekshirib bo‘lmadi.");
      new AlertDialog.Builder(this).setTitle("Yangilanish tekshirilmadi")
        .setMessage("Internet aloqasini tekshirib, qayta urinib ko‘ring.")
        .setPositiveButton("Qayta urinish",(d,w)->checkUpdate()).setNegativeButton("Yopish",null).show();
     }else refresh("Englishbek "+BuildConfig.VERSION_NAME+" — so‘nggi versiya.");
     return;
    }
    if(manualRequested)message("Yangi APK mavjud.");
    promptOpen=true;
    new AlertDialog.Builder(this).setTitle("Englishbek "+release.displayName)
     .setOnDismissListener(d->promptOpen=false)
     .setMessage("Yangi ilova versiyasi mavjud. Yuklash va o‘rnatishni boshlaysizmi?")
     .setNegativeButton("Keyinroq",(d,w)->message("Yangilash keyinga qoldirildi."))
     .setPositiveButton("Yangilash",(d,w)->downloadApk(release)).show();
   });
  }).start();
 }
 private void downloadApk(ApkUpdate.Release release){
  if(busy)return;
  busy=true;
  android.app.ProgressDialog progress=new android.app.ProgressDialog(this);
  progress.setTitle("Englishbek "+release.displayName);
  progress.setMessage("Yuklanmoqda va imzo tekshirilmoqda…");
  progress.setProgressStyle(android.app.ProgressDialog.STYLE_HORIZONTAL);
  progress.setMax(100);progress.setCancelable(false);progress.show();
  new Thread(()->{
   try{
    ApkUpdate.download(this,release,n->runOnUiThread(()->{if(!closed)progress.setProgress(n);}));
    runOnUiThread(()->{if(!closed){progress.dismiss();message("APK tayyor.");ApkUpdate.install(this);}});
   }catch(Exception e){
    runOnUiThread(()->{if(!closed){progress.dismiss();message("APK yuklanmadi yoki imzosi mos emas.");toast("Yangilanishni o‘rnatib bo‘lmadi. Qayta urinib ko‘ring.");}});
   }
  }).start();
 }
 private void refresh(String currentMessage){
  if(busy)return;
  if(contentKey==null){message(currentMessage);return;}
  busy=true;
  new Thread(new Runnable(){public void run(){
   File tmp=null;
   try{
    tmp=File.createTempFile("course-", ".tmp",getFilesDir());
    final File next=tmp;
    boolean changed=Feed.download(cache,next,contentKey);
    final String html=changed?Feed.read(next,contentKey):null;
    runOnUiThread(new Runnable(){public void run(){
     if(closed){next.delete();return;}
     if(html==null){next.delete();message(currentMessage);return;}
     pending=next;
     show(html);
     view.postDelayed(new Runnable(){public void run(){
      if(!closed && pending==next){next.delete();pending=null;busy=false;showCurrent();toast("Yangilanish ochilmadi. Oldingi nusxa saqlandi.");}
     }},45000);
    }});
   }catch(Feed.Invalid invalid){
    if(tmp!=null)tmp.delete();
    runOnUiThread(()->{if(!closed){cache.delete();busy=false;view.loadUrl(HOME);toast("Imzo tasdiqlanmadi. Ichki darslar ochildi.");}});
   }catch(IOException|OutOfMemoryError ex){
    if(tmp!=null)tmp.delete();
    runOnUiThread(new Runnable(){public void run(){
     if(!closed)message("Yangilab bo‘lmadi. Internet va bo‘sh xotirani tekshiring.");
    }});
   }
  }}).start();
 }
 private void toast(String text){Toast.makeText(this,text,Toast.LENGTH_LONG).show();}
 private void accept(){
  if(pending==null)return;
  if(pending.renameTo(cache))toast("Englishbek yangilandi.");
  else{pending.delete();showCurrent();toast("Yangilanishni saqlab bo‘lmadi.");}
  pending=null;busy=false;
 }
 private static final String HOME="file:///android_asset/index.html";
 @Override public void onBackPressed(){if(view.canGoBack())view.goBack();else super.onBackPressed();}
 @Override protected void onSaveInstanceState(Bundle b){super.onSaveInstanceState(b);view.saveState(b);}
 @Override protected void onPause(){if(voice!=null)voice.stop();view.loadUrl("javascript:if(typeof stopAudio==='function')stopAudio()");view.onPause();super.onPause();}
 @Override protected void onResume(){super.onResume();view.onResume();}
 @Override protected void onDestroy(){if(voice!=null)voice.close();closed=true;if(pending!=null)pending.delete();view.destroy();super.onDestroy();}
}
