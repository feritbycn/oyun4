package com.kuzey.birlik;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebView;
public class MainActivity extends Activity {
 private WebView game;
 @Override public void onCreate(Bundle data){
  super.onCreate(data);
  game=new WebView(this);
  game.getSettings().setJavaScriptEnabled(true);
  game.getSettings().setDomStorageEnabled(true);
  game.getSettings().setAllowFileAccess(false);
  setContentView(game);
  game.loadUrl("file:///android_asset/index.html");
 }
 @Override public void onBackPressed(){game.evaluateJavascript("typeof geri==='function'&&geri()",v->{if(!"true".equals(v))finish();});}
 @Override protected void onPause(){game.evaluateJavascript("if(typeof state!=='undefined'&&state==='play')pause()",null);game.onPause();super.onPause();}
 @Override protected void onResume(){super.onResume();game.onResume();}
}
