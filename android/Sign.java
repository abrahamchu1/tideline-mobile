import com.android.apksig.*;
import java.io.*;
import java.security.*;
import java.security.cert.X509Certificate;
import java.util.*;
public class Sign {
 public static void main(String[] args)throws Exception {
  char[] pwd=System.getenv("TIDEKEY").toCharArray();
  KeyStore store=KeyStore.getInstance("PKCS12");
  String p12=System.getenv("TIDELINE_P12");
  if(p12==null)p12="tideline.p12";
  try(InputStream in=new FileInputStream(p12)){store.load(in,pwd);}
  ApkSigner.SignerConfig cfg=new ApkSigner.SignerConfig.Builder("tideline",(PrivateKey)store.getKey("tideline",pwd),Collections.singletonList((X509Certificate)store.getCertificate("tideline"))).build();
  File out=new File("../Tideline-Duo-1.11.apk");
  new ApkSigner.Builder(Collections.singletonList(cfg)).setInputApk(new File("unsigned.apk")).setOutputApk(out).setMinSdkVersion(24).setV4SigningEnabled(false).build().sign();
  ApkVerifier.Result result=new ApkVerifier.Builder(out).build().verify();
  System.out.println("Verified: "+result.isVerified()+" v2: "+result.isVerifiedUsingV2Scheme()+" v3: "+result.isVerifiedUsingV3Scheme()+" errors: "+result.getErrors());
  if(!result.isVerified())throw new Exception();
 }
}





