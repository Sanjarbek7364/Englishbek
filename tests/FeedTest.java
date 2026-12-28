package uz.englishbek.app;
import java.security.*;
import java.io.*;
import java.nio.file.*;
public class FeedTest {
 public static void main(String[] args)throws Exception{
  KeyPairGenerator gen=KeyPairGenerator.getInstance("RSA");
  gen.initialize(3072);
  KeyPair key=gen.generateKeyPair();
  byte[] pub=key.getPublic().getEncoded();
  byte[] data=Files.readAllBytes(Paths.get("index.html"));
  Signature signer=Signature.getInstance("SHA256withRSA");
  signer.initSign(key.getPrivate());signer.update(data);byte[] signature=signer.sign();
  Feed.verify(data,signature,pub);
  File cache=File.createTempFile("test-course",".bin");
  try{
   for(int i=0;i<3;i++){
    if(i==1)data[40]^=1;
    if(i==2){data[40]^=1;signature[0]^=1;}
    try(DataOutputStream out=new DataOutputStream(new FileOutputStream(cache))){
     out.writeInt(signature.length);out.write(signature);out.write(data);
    }
    try{Feed.read(cache,pub);if(i!=0)throw new AssertionError();}
    catch(Feed.Invalid expected){if(i==0)throw expected;}
   }
   try{Feed.verify(data,signature,gen.generateKeyPair().getPublic().getEncoded());throw new AssertionError();}
   catch(Feed.Invalid expected){}
  }finally{cache.delete();}
  System.out.println("Signature, modified body, modified cache signature and wrong key PASS");
 }
}
