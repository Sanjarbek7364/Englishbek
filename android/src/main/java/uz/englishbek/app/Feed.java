package uz.englishbek.app;
import java.io.*;
import java.net.*;
final class Feed {
 static String read(InputStream stream) throws IOException {
  try(InputStream in=stream; ByteArrayOutputStream out=new ByteArrayOutputStream()){
   byte[] buf=new byte[16384]; int n;
   while((n=in.read(buf))!=-1){
    if(out.size()+n>12582912)throw new IOException();
    out.write(buf,0,n);
   }
   return out.toString("UTF-8");
  }
 }
 static String download() throws IOException {
  HttpURLConnection c=(HttpURLConnection)new URL("https://raw.githubusercontent.com/Sanjarbek7364/Englishbek/main/index.html?t="+System.currentTimeMillis()).openConnection();
  try {
   c.setConnectTimeout(9000); c.setReadTimeout(15000);c.setUseCaches(false);c.setInstanceFollowRedirects(false);
   if(c.getResponseCode()!=200)throw new IOException();
   return read(c.getInputStream());
  }finally{c.disconnect();}
 }
 static String merge(String local,String web)throws IOException{
  String start="const levels = [",end="const $ = (id)";
  int a=web.indexOf(start),b=web.indexOf(end),i=local.indexOf(start),j=local.indexOf(end);
  if(a<0||b<=a||i<0||j<=i||!web.contains("englishbek-v1")||!web.trim().endsWith("</html>")||!web.contains("const standaloneAudio =")||!web.contains("const lessons = ["))throw new IOException();
  if(web.contains("/* englishbek-mobile-v1 */") && web.contains("englishbek://refresh"))return web;
  return local.substring(0,i)+web.substring(a,b)+local.substring(j);
 }
}
