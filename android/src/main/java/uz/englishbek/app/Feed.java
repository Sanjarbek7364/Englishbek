package uz.englishbek.app;
import java.io.*;
import java.net.*;
import java.security.*;
import java.security.spec.X509EncodedKeySpec;
import java.util.Arrays;
final class Feed {
 static final int MAX=32*1024*1024;
 static final String SERVER="https://raw.githubusercontent.com/Sanjarbek7364/Englishbek/main/";
 static final class Invalid extends IOException {
  Invalid(){super("Invalid signed course");}
 }
 static byte[] bytes(InputStream input,int max)throws IOException{
  try(InputStream in=input; ByteArrayOutputStream out=new ByteArrayOutputStream()){
   byte[] b=new byte[16384];int n;
   while((n=in.read(b))!=-1){
    if(out.size()+n>max)throw new Invalid();
    out.write(b,0,n);
   }
   return out.toByteArray();
  }
 }
 static byte[] get(String path,int max,String query)throws IOException{
  HttpURLConnection c=(HttpURLConnection)new URL(SERVER+path+query).openConnection();
  try{
   c.setConnectTimeout(12000);c.setReadTimeout(25000);c.setUseCaches(false);c.setInstanceFollowRedirects(false);
   int status=c.getResponseCode();
   if(status==404)throw new Invalid();
   if(status!=200)throw new IOException();
   return bytes(c.getInputStream(),max);
  }finally{c.disconnect();}
 }
 static String verify(byte[] html,byte[] signature,byte[] publicKey)throws Invalid{
  try{
   Signature verifier=Signature.getInstance("SHA256withRSA");
   verifier.initVerify(KeyFactory.getInstance("RSA").generatePublic(new X509EncodedKeySpec(publicKey)));
   verifier.update(html);
   if(!verifier.verify(signature))throw new Invalid();
  }catch(GeneralSecurityException e){throw new Invalid();}
  String web=new String(html,java.nio.charset.StandardCharsets.UTF_8);
  if(!web.trim().endsWith("</html>"))throw new Invalid();
  for(String key:new String[]{"/* englishbek-mobile-v1 */","englishbek://refresh","englishbek-v1","const levels = [","const lessons = [","const standaloneAudio =","const $ = (id)","const storageKey = 'englishbek-v1';","render();"})
   if(!web.contains(key))throw new Invalid();
  return web;
 }
 static String read(File file,byte[] publicKey)throws IOException{
  try(DataInputStream in=new DataInputStream(new FileInputStream(file))){
   int n=in.readInt();
   if(n<256||n>1024)throw new Invalid();
   byte[] signature=new byte[n];in.readFully(signature);
   return verify(bytes(in,MAX),signature,publicKey);
  }catch(EOFException e){throw new Invalid();}
 }
 static boolean download(File previous,File target,byte[] publicKey)throws IOException{
  String query="?t="+System.currentTimeMillis();
  byte[] sig=get("index.html.sig",1024,query);
  byte[] html=get("index.html",MAX,query);
  String web=verify(html,sig,publicKey);
  if(previous.exists()&&web.equals(read(previous,publicKey)))return false;
  try(FileOutputStream f=new FileOutputStream(target);DataOutputStream out=new DataOutputStream(f)){
   out.writeInt(sig.length);out.write(sig);out.write(html);out.flush();f.getFD().sync();
  }
  return true;
 }
}
