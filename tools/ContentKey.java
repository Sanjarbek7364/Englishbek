import java.io.*;
import java.nio.file.*;
import java.security.*;
import java.security.cert.Certificate;
import java.util.Arrays;
public class ContentKey {
 public static void main(String[] args) throws Exception {
  Path home=Path.of(System.getProperty("user.home"),".englishbek");
  Path vault=home.resolve("content.p12");
  if(args.length!=1||!Files.isRegularFile(vault))throw new IOException("Run setup-content.cmd first");
  char[] pass=System.console().readPassword("Content key password: ");
  try {
   KeyStore ks=KeyStore.getInstance("PKCS12");
   try(InputStream input=Files.newInputStream(vault)){ks.load(input,pass);}
   Certificate cert=ks.getCertificate("content");
   if(args[0].equals("export")){
    Files.write(home.resolve("content-public.der"),cert.getPublicKey().getEncoded());
    System.out.println(home.resolve("content-public.der"));return;
   }
   Path page=Path.of(args[0]);
   byte[] data=Files.readAllBytes(page);
   Signature s=Signature.getInstance("SHA256withRSA");
   s.initSign((PrivateKey)ks.getKey("content",pass));s.update(data);
   byte[] sig=s.sign();
   s.initVerify(cert);s.update(data);
   if(!s.verify(sig))throw new SignatureException();
   Files.write(Path.of(page+".sig"),sig);
  } finally {Arrays.fill(pass,'\0');}
 }
}
