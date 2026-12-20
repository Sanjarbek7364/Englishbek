package uz.englishbek.app;
import android.app.Activity;
import java.io.*;
import android.widget.Toast;
import android.os.Bundle;
import android.webkit.*;
public class MainActivity extends Activity {
 private WebView view;
 @Override public void onCreate(Bundle state){
  super.onCreate(state);
  view=new WebView(this);
  view.setBackgroundColor(0xfff6f7f2);
  WebSettings s=view.getSettings();
  s.setJavaScriptEnabled(true);
  s.setDomStorageEnabled(true);
  s.setAllowFileAccess(false);
  s.setAllowContentAccess(false);
  s.setAllowFileAccessFromFileURLs(false);
  s.setAllowUniversalAccessFromFileURLs(false);
  s.setBlockNetworkLoads(true);
  view.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView w,String u){
    if(u.equals("englishbek://refresh")){refresh();return true;}
    if(u.equals("englishbek://ready")){accept();return true;}
    return !u.equals(HOME) && !u.startsWith(HOME+"#");
   }
   @Override public void onPageFinished(WebView w,String url){
    if(pending!=null && HOME.equals(url))
     w.loadUrl("javascript:if(document.getElementById('refresh')&&document.querySelector('.lessonrow')&&typeof updateDone==='function')location.href='englishbek://ready'");
    if(reset && HOME.equals(url)){w.clearHistory();reset=false;}
   }
  });
  setContentView(view);
  cache=new File(getFilesDir(),"content-v2.html");
  if(cache.exists())try{current=Feed.read(new FileInputStream(cache));}catch(IOException ignored){}
  show(current);
 }
 private File cache;
 private String current,pending;
 private boolean busy,reset,closed;
 private void show(String html){
  reset=true;
  if(html==null)view.loadUrl(HOME);
  else view.loadDataWithBaseURL(HOME,html,"text/html","UTF-8",HOME);
 }
 private void message(String msg){
  busy=false;
  view.loadUrl("javascript:if(typeof updateDone==='function')updateDone('"+msg+"')");
 }
 private void refresh(){
  if(busy)return;
  busy=true;
  final String prev=current;
  new Thread(new Runnable(){public void run(){
   try{
    String base=prev!=null?prev:Feed.read(getAssets().open("index.html"));
    final String next=Feed.merge(base,Feed.download());
    final boolean same=next.equals(base);
    runOnUiThread(new Runnable(){public void run(){
     if(closed)return;
     if(same){message("Yangi o‘zgarishlar yo‘q.");return;}
     pending=next;
     show(next);
     view.postDelayed(new Runnable(){public void run(){
      if(!closed && pending==next){pending=null;busy=false;show(current);toast("Yangilanish ochilmadi. Oldingi nusxa saqlandi.");}
     }},10000);
    }});
   }catch(Exception ex){runOnUiThread(new Runnable(){public void run(){
    if(!closed)message("Yangilab bo‘lmadi. Internetni tekshirib, qayta urining.");
   }});}
  }}).start();
 }
 private void toast(String text){Toast.makeText(this,text,Toast.LENGTH_LONG).show();}
 private void accept(){
  if(pending==null)return;
  File tmp=new File(getFilesDir(),"content.tmp");
  try{
   try(FileOutputStream out=new FileOutputStream(tmp)){out.write(pending.getBytes("UTF-8"));out.getFD().sync();}
   if(!tmp.renameTo(cache))throw new IOException();
   current=pending;toast("Englishbek yangilandi.");
  }catch(IOException e){show(current);toast("Yangilanishni saqlab bo‘lmadi.");}
  pending=null;busy=false;
 }
 private static final String HOME="file:///android_asset/index.html";
 @Override public void onBackPressed(){if(view.canGoBack())view.goBack();else super.onBackPressed();}
 @Override protected void onSaveInstanceState(Bundle b){super.onSaveInstanceState(b);view.saveState(b);}
 @Override protected void onPause(){view.loadUrl("javascript:if(typeof stopAudio==='function')stopAudio()");view.onPause();super.onPause();}
 @Override protected void onResume(){super.onResume();view.onResume();}
 @Override protected void onDestroy(){closed=true;view.destroy();super.onDestroy();}
}
