package com.tideline.duo;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import android.view.View;
public class Game extends Activity {
 WebView view;
 public void onCreate(Bundle state){
  super.onCreate(state);
  view=new WebView(this);
  view.setBackgroundColor(0xff09202b);
  setContentView(view);
  WebSettings s=view.getSettings();
  s.setJavaScriptEnabled(true);
  s.setDomStorageEnabled(true);
  s.setAllowFileAccess(false);
  s.setAllowContentAccess(false);
  s.setAllowFileAccessFromFileURLs(false);
  s.setAllowUniversalAccessFromFileURLs(false);
  s.setBlockNetworkLoads(true);
  view.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView w,String url){return true;}
  });
  view.loadUrl("file:///android_asset/index.html");
 }
 public void onWindowFocusChanged(boolean focus){
  super.onWindowFocusChanged(focus);
  if(focus)getWindow().getDecorView().setSystemUiVisibility(5894);
 }
 public void onBackPressed(){
  view.loadUrl("javascript:if(window.lake)lake.back()");
 }
 protected void onPause(){view.onPause();super.onPause();}
 protected void onResume(){super.onResume();view.onResume();}
 protected void onDestroy(){view.destroy();super.onDestroy();}
}

