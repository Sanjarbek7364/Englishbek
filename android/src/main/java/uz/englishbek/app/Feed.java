package uz.englishbek.app;
import java.io.*;
import java.net.*;
import java.security.*;
import java.util.Arrays;
final class Feed {
 static byte[] copy(InputStream source,File target)throws IOException{
  try(InputStream in=source;FileOutputStream out=target==null?null:new FileOutputStream(target)){
   MessageDigest digest;
   try{digest=MessageDigest.getInstance("SHA-256");}catch(NoSuchAlgorithmException e){throw new IOException(e);}
   byte[] buf=new byte[65536];
   int n;
   while((n=in.read(buf))!=-1){
    digest.update(buf,0,n);
    if(out!=null)out.write(buf,0,n);
   }
   if(out!=null)out.getFD().sync();
   return digest.digest();
  }
 }
 static boolean download(InputStream previous,File target,boolean bundled)throws IOException{
  byte[] old;
  if(bundled){
   old=new byte[32];
   try(DataInputStream in=new DataInputStream(previous)){in.readFully(old);}
  }else old=copy(previous,null);
  HttpURLConnection c=(HttpURLConnection)new URL("https://raw.githubusercontent.com/Sanjarbek7364/Englishbek/main/index.html?t="+System.currentTimeMillis()).openConnection();
  try{
   c.setConnectTimeout(20000);c.setReadTimeout(60000);c.setUseCaches(false);c.setInstanceFollowRedirects(false);
   if(c.getResponseCode()!=200)throw new IOException();
   return !Arrays.equals(old,copy(c.getInputStream(),target));
  }finally{c.disconnect();}
 }
 static String read(File file)throws IOException{
  // Read directly into one exact-sized array, without growing a byte buffer.
  long size=file.length();
  if(size>Integer.MAX_VALUE)throw new IOException();
  char[] data=new char[(int)size];
  int used=0;
  try(Reader in=new InputStreamReader(new FileInputStream(file),"UTF-8")){
   while(used<data.length){
    int n=in.read(data,used,data.length-used);
    if(n<0)break;
    used+=n;
   }
  }
  String web=new String(data,0,used);
  int end=web.length();
  while(end>0 && Character.isWhitespace(web.charAt(end-1)))end--;
  if(!web.startsWith("</html>",end-7))throw new IOException();
  for(String key:new String[]{"/* englishbek-mobile-v1 */","englishbek://refresh","englishbek-v1","const levels = [","const lessons = [","const standaloneAudio =","const $ = (id)"})
   if(!web.contains(key))throw new IOException();
  return web;
 }
}
