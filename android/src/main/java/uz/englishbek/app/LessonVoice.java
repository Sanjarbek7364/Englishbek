package uz.englishbek.app;
import android.speech.tts.*;
import android.webkit.*;
import android.app.Activity;
import android.os.Bundle;
import java.util.Locale;

final class LessonVoice {
 private final Activity host;
 private final WebView page;
 private TextToSpeech engine;
 private boolean loaded, failed, closed;
 private String pending;
 private int serial;
 LessonVoice(Activity a,WebView w){
  host=a;page=w;
  engine=new TextToSpeech(a,status->page.post(()->{
   if(closed)return;
   failed=status!=TextToSpeech.SUCCESS || (engine.setLanguage(Locale.US)<0 && engine.setLanguage(Locale.UK)<0);
   loaded=true;
   if(!failed){
    engine.setPitch(1.01f);engine.setSpeechRate(.86f);
    engine.setOnUtteranceProgressListener(new UtteranceProgressListener(){
     public void onStart(String id){}
     public void onDone(String id){finish(id,true);}
     public void onError(String id){finish(id,false);}
    });
   }
   if(pending!=null)play(pending);
  }));
 }
 private void finish(String id,boolean ok){
  page.post(()->{if(!closed&&id.equals(""+serial))page.evaluateJavascript(ok?"window.coach?.listen()":"notify('Inglizcha ovozni telefon sozlamalaridan o‘rnating.')",null);});
 }
 private void play(String text){
  if(closed)return;
  if(!loaded){pending=text;return;}
  pending=null;
  Bundle b=new Bundle();b.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME,.72f);
  String id=""+(++serial);
  if(failed||engine.speak(text,TextToSpeech.QUEUE_FLUSH,b,id)==TextToSpeech.ERROR)finish(id,false);
 }
 @JavascriptInterface public void speak(String text){if(text!=null&&text.length()<600)host.runOnUiThread(()->play(text));}
 @JavascriptInterface public void stop(){host.runOnUiThread(()->{serial++;pending=null;if(!closed&&loaded)engine.stop();});}
 void close(){closed=true;engine.shutdown();}
}
