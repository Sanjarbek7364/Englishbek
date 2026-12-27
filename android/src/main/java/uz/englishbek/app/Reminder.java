package uz.englishbek.app;
import android.app.*;
import android.content.*;
import android.os.Build;
import android.webkit.JavascriptInterface;
import java.util.Calendar;

public class Reminder extends BroadcastReceiver {
 private static final String CHANNEL="daily";
 private static void schedule(Context c,String time){
  AlarmManager alarm=c.getSystemService(AlarmManager.class);
  PendingIntent task=PendingIntent.getBroadcast(c,12,new Intent(c,Reminder.class).setAction("uz.englishbek.app.DAILY"),PendingIntent.FLAG_IMMUTABLE);
  alarm.cancel(task);
  if(time.isEmpty())return;
  Calendar when=Calendar.getInstance();
  when.set(Calendar.HOUR_OF_DAY,Integer.parseInt(time.substring(0,2)));
  when.set(Calendar.MINUTE,Integer.parseInt(time.substring(3)));
  when.set(Calendar.SECOND,0);
  if(when.getTimeInMillis()<=System.currentTimeMillis())when.add(Calendar.DAY_OF_YEAR,1);
  alarm.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,when.getTimeInMillis(),task);
 }
 public static class Bridge {
  final Activity activity;
  Bridge(Activity a){activity=a;}
  @JavascriptInterface public boolean set(String time){
   if(!time.isEmpty()&&!time.matches("([01][0-9]|2[0-3]):[0-5][0-9]"))return false;
   if(!time.isEmpty()&&Build.VERSION.SDK_INT>=33&&activity.checkSelfPermission("android.permission.POST_NOTIFICATIONS")!=0){
    activity.runOnUiThread(()->activity.requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"},89));return false;
   }
   activity.getSharedPreferences(CHANNEL,0).edit().putString("time",time).apply();
   schedule(activity,time);return true;
  }
 }
 @Override public void onReceive(Context c,Intent intent){
  String t=c.getSharedPreferences(CHANNEL,0).getString("time","");
  if(t.isEmpty())return;
  schedule(c,t);
  if(!"uz.englishbek.app.DAILY".equals(intent.getAction()))return;
  NotificationManager manager=c.getSystemService(NotificationManager.class);
  if(Build.VERSION.SDK_INT>=33&&c.checkSelfPermission("android.permission.POST_NOTIFICATIONS")!=0)return;
  if(Build.VERSION.SDK_INT>=26)manager.createNotificationChannel(new NotificationChannel(CHANNEL,"Dars vaqti",NotificationManager.IMPORTANCE_DEFAULT));
  Notification.Builder b=Build.VERSION.SDK_INT>=26?new Notification.Builder(c,CHANNEL):new Notification.Builder(c);
  manager.notify(12,b.setSmallIcon(android.R.drawable.ic_dialog_info).setContentTitle("Englishbek").setContentText("Bugungi rejangizni davom ettiring.").setAutoCancel(true).setContentIntent(PendingIntent.getActivity(c,13,new Intent(c,MainActivity.class),PendingIntent.FLAG_IMMUTABLE)).build());
 }
}
