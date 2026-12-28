package com.curtarcade.theclaw;

import android.app.Activity;
import android.content.SharedPreferences;
import android.media.AudioManager;
import android.os.Build;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** Shows the built game full screen. The page is inside the app, so nothing is downloaded. */
public class MainActivity extends Activity {
  private WebView web;

  @Override protected void onCreate(Bundle state) {
    super.onCreate(state);
    setVolumeControlStream(AudioManager.STREAM_MUSIC);
    if (Build.VERSION.SDK_INT >= 28) {
      WindowManager.LayoutParams p = getWindow().getAttributes();
      p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
      getWindow().setAttributes(p);
    }
    web = new WebView(this);
    web.setBackgroundColor(getColor(R.color.plum));
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setUseWideViewPort(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setTextZoom(100); // A large system font would push the game's buttons off the screen.
    web.addJavascriptInterface(new Saves(getSharedPreferences("save", MODE_PRIVATE)), "ClawSaves");
    web.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
      // Android can stop the page's process to free memory. Start the game again from the save.
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
    });
    setContentView(web);
    fullScreen();
    web.loadUrl("file:///android_asset/index.html");
  }

  /** The page's storage. Android writes it to disk when the app leaves the screen, which a WebView does not promise. */
  static final class Saves {
    private final SharedPreferences file;
    Saves(SharedPreferences file) { this.file = file; }
    @JavascriptInterface public String get(String key) { return file.getString(key, null); }
    @JavascriptInterface public void set(String key, String value) { file.edit().putString(key, value).apply(); }
    @JavascriptInterface public void remove(String key) { file.edit().remove(key).apply(); }
  }

  @SuppressWarnings("deprecation") // The replacement needs Android 11, and this still works on every version.
  private void fullScreen() {
    web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
        | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }

  @Override public void onWindowFocusChanged(boolean focused) {
    super.onWindowFocusChanged(focused);
    if (focused) fullScreen();
  }

  // Android turns an unused gamepad B into Back. The game already heard that B, so it must not count twice.
  @Override public boolean dispatchKeyEvent(KeyEvent e) {
    if (e.getKeyCode() == KeyEvent.KEYCODE_BACK && (e.getFlags() & KeyEvent.FLAG_FALLBACK) != 0) return true;
    return super.dispatchKeyEvent(e);
  }

  /** Back leaves the current screen. On the arcade floor it leaves the app, and the game stays ready. */
  @SuppressWarnings("deprecation")
  @Override public void onBackPressed() {
    // No lambdas in this file: the packaging tool cannot convert them, and they would crash on the phone.
    web.evaluateJavascript("window.clawBack ? clawBack() : false", new ValueCallback<String>() {
      @Override public void onReceiveValue(String handled) { if (!"true".equals(handled)) moveTaskToBack(true); }
    });
  }

  // Pausing hides the page, so the game saves its place and stops its sound.
  @Override protected void onPause() { web.onPause(); super.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); }
  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
