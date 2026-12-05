package de.hitzler.tourwerk;

import android.Manifest;
import android.app.Activity;
import android.content.ClipData;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.FrameLayout;
import android.widget.Toast;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.Locale;

public class MainActivity extends Activity implements SensorEventListener {
  static final String HOST = "appassets.local";
  WebView web;
  ValueCallback<Uri[]> chooser;
  Uri camUri;
  GeolocationPermissions.Callback geoCb;
  String geoOrigin;
  SensorManager sm;
  boolean recording = false;
  android.speech.tts.TextToSpeech tts;
  boolean ttsReady = false;
  String ttsPending;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    final SharedPreferences sp = getSharedPreferences("steps", MODE_PRIVATE);
    TrackService.ui = this;
    recording = TrackService.running;
    StepJob.schedule(this);
    FrameLayout root = new FrameLayout(this);
    root.setBackgroundColor(Color.BLACK);
    web = new WebView(this);
    web.setBackgroundColor(Color.BLACK);
    root.addView(web, new FrameLayout.LayoutParams(-1, -1));
    setContentView(root);
    root.setOnApplyWindowInsetsListener((v, in) -> {
      int t, l, r, bo;
      if (Build.VERSION.SDK_INT >= 30) {
        android.graphics.Insets s = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
        android.graphics.Insets ime = in.getInsets(WindowInsets.Type.ime());
        t = s.top; l = s.left; r = s.right; bo = Math.max(s.bottom, ime.bottom);
      } else { t = in.getSystemWindowInsetTop(); l = in.getSystemWindowInsetLeft(); r = in.getSystemWindowInsetRight(); bo = in.getSystemWindowInsetBottom(); }
      v.setPadding(l, t, r, bo);
      return WindowInsets.CONSUMED;
    });
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setDatabaseEnabled(true);
    s.setGeolocationEnabled(true);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(true);
    s.setSupportZoom(false);
    s.setTextZoom(100);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
    web.addJavascriptInterface(new Bridge(), "TW");
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest rq) {
        Uri u = rq.getUrl();
        if (!HOST.equals(u.getHost())) return null;
        String p = u.getPath();
        if (p == null || p.equals("/") || p.isEmpty()) p = "/index.html";
        try {
          InputStream in = getAssets().open(p.substring(1));
          String ext = p.substring(p.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
          String mime = ext.equals("html") ? "text/html" : ext.equals("js") ? "text/javascript" : ext.equals("css") ? "text/css" : ext.equals("png") ? "image/png" : ext.equals("svg") ? "image/svg+xml" : "application/octet-stream";
          return new WebResourceResponse(mime, "utf-8", in);
        } catch (Exception e) { return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", null, null); }
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest rq) {
        if (HOST.equals(rq.getUrl().getHost())) return false;
        try { startActivity(new Intent(Intent.ACTION_VIEW, rq.getUrl())); } catch (Exception e) {}
        return true;
      }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback cb) {
        if (hasLoc()) cb.invoke(origin, true, false);
        else { geoCb = cb; geoOrigin = origin; requestPermissions(perms(), 10); }
      }
      @Override public void onPermissionRequest(PermissionRequest r) { r.deny(); }
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (chooser != null) chooser.onReceiveValue(null);
        chooser = cb;
        try {
          if (p.isCaptureEnabled()) {
            File dir = new File(getCacheDir(), "cam"); dir.mkdirs();
            String name = "foto-" + System.currentTimeMillis() + ".jpg";
            camUri = ShareProvider.uriFor("cam", name);
            Intent i = new Intent(android.provider.MediaStore.ACTION_IMAGE_CAPTURE);
            i.putExtra(android.provider.MediaStore.EXTRA_OUTPUT, camUri);
            i.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
            i.setClipData(ClipData.newRawUri("", camUri));
            startActivityForResult(i, 2);
          } else startActivityForResult(p.createIntent(), 1);
        } catch (Exception e) { chooser = null; cb.onReceiveValue(null); return false; }
        return true;
      }
    });
    sm = (SensorManager) getSystemService(Context.SENSOR_SERVICE);
    Sensor st = sm.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
    if (st != null && Build.VERSION.SDK_INT >= 29 && checkSelfPermission(Manifest.permission.ACTIVITY_RECOGNITION) != PackageManager.PERMISSION_GRANTED) st = null;
    if (st != null) sm.registerListener(this, st, SensorManager.SENSOR_DELAY_NORMAL);
    if (!sp.getBoolean("asked", false)) { sp.edit().putBoolean("asked", true).apply(); requestPermissions(perms(), 11); }
    web.loadUrl("https://" + HOST + "/index.html");
  }

  String[] perms() {
    ArrayList<String> l = new ArrayList<>();
    l.add(Manifest.permission.ACCESS_FINE_LOCATION); l.add(Manifest.permission.ACCESS_COARSE_LOCATION);
    if (Build.VERSION.SDK_INT >= 29) l.add(Manifest.permission.ACTIVITY_RECOGNITION);
    if (Build.VERSION.SDK_INT >= 33) l.add(Manifest.permission.POST_NOTIFICATIONS);
    return l.toArray(new String[0]);
  }
  boolean hasLoc() { return checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED || checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED; }

  @Override public void onRequestPermissionsResult(int code, String[] p, int[] r) {
    if (code == 12) { js("window.onHcPerm&&onHcPerm()"); return; }
    if (geoCb != null) { geoCb.invoke(geoOrigin, hasLoc(), false); geoCb = null; }
    if (code == 11 && sm != null) {
      Sensor st = sm.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
      if (st != null && (Build.VERSION.SDK_INT < 29 || checkSelfPermission(Manifest.permission.ACTIVITY_RECOGNITION) == PackageManager.PERMISSION_GRANTED)) sm.registerListener(this, st, SensorManager.SENSOR_DELAY_NORMAL);
    }
  }

  @Override protected void onActivityResult(int code, int res, Intent data) {
    super.onActivityResult(code, res, data);
    if (chooser == null) return;
    Uri[] out = null;
    if (code == 1) out = WebChromeClient.FileChooserParams.parseResult(res, data);
    else if (code == 2 && res == RESULT_OK && camUri != null) out = new Uri[]{camUri};
    chooser.onReceiveValue(out); chooser = null;
  }

  // ---- Schritte ----
  @Override public void onSensorChanged(SensorEvent e) { Steps.update(this, (long) e.values[0]); }
  @Override public void onAccuracyChanged(Sensor s, int a) {}

  // ---- Sprachausgabe (die WebView kann keine Web-Sprachausgabe) ----
  void speak(final String t) {
    runOnUiThread(() -> {
      if (tts == null) {
        ttsPending = t;
        tts = new android.speech.tts.TextToSpeech(getApplicationContext(), st -> {
          if (st != android.speech.tts.TextToSpeech.SUCCESS) { tts = null; return; }
          try {
            tts.setLanguage(Locale.GERMANY);
            tts.setAudioAttributes(new android.media.AudioAttributes.Builder().setUsage(android.media.AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE).setContentType(android.media.AudioAttributes.CONTENT_TYPE_SPEECH).build());
          } catch (Exception e) {}
          ttsReady = true;
          if (ttsPending != null) { tts.speak(ttsPending, android.speech.tts.TextToSpeech.QUEUE_FLUSH, null, "tw"); ttsPending = null; }
        });
      } else if (ttsReady) tts.speak(t, android.speech.tts.TextToSpeech.QUEUE_FLUSH, null, "tw");
      else ttsPending = t;
    });
  }

  // ---- Brücke zur Web-App ----
  class Bridge {
    @JavascriptInterface public void keepOn(boolean on) {
      runOnUiThread(() -> { if (on) getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); });
    }
    /** Ortungsdienst: mode 0 = nur Ortung (Navigation), 1 = Aufnahme fortsetzen, 2 = neue Aufnahme. */
    @JavascriptInterface public void track(boolean on, int mode) {
      recording = on;
      if (on && mode == 2) TrackService.clear(MainActivity.this);
      if (on) TrackService.logging = mode >= 1; else TrackService.flush();
      getSharedPreferences("trk", MODE_PRIVATE).edit().putBoolean("log", on && mode >= 1).apply();
      runOnUiThread(() -> {
        Intent i = new Intent(MainActivity.this, TrackService.class);
        try { if (on) startForegroundService(i); else stopService(i); } catch (Exception e) {}
      });
    }
    @JavascriptInterface public boolean trackActive() { return TrackService.running && TrackService.logging; }
    @JavascriptInterface public int fixCount() { return TrackService.count(MainActivity.this); }
    @JavascriptInterface public String fixes(int from) { return TrackService.since(MainActivity.this, from); }
    @JavascriptInterface public void trackClear() {
      TrackService.logging = false;
      getSharedPreferences("trk", MODE_PRIVATE).edit().putBoolean("log", false).apply();
      TrackService.clear(MainActivity.this);
    }
    /** Health Connect (ab Android 14): 0 = nicht verfügbar, 1 = nicht erlaubt, 2 = erlaubt. */
    @JavascriptInterface public int hcState() {
      if (Build.VERSION.SDK_INT < 34) return 0;
      try { if (getSystemService(android.health.connect.HealthConnectManager.class) == null) return 0; } catch (Throwable e) { return 0; }
      return checkSelfPermission(android.health.connect.HealthPermissions.READ_STEPS) == PackageManager.PERMISSION_GRANTED ? 2 : 1;
    }
    @JavascriptInterface public void hcAsk() {
      if (Build.VERSION.SDK_INT < 34) return;
      runOnUiThread(() -> { try { requestPermissions(new String[]{android.health.connect.HealthPermissions.READ_STEPS}, 12); } catch (Exception e) {} });
    }
    /** Schritte im Zeitraum (ms); Android führt Handy und Uhr selbst ohne Doppelzählung zusammen. Antwort über onHc(id, wert), -1 bei Fehler. */
    @JavascriptInterface public void hcSteps(long from, long to, String id) {
      final String cb = id.replaceAll("[^A-Za-z0-9]", "");
      if (Build.VERSION.SDK_INT < 34 || to <= from) { js("onHc('" + cb + "',-1)"); return; }
      try {
        android.health.connect.HealthConnectManager m = getSystemService(android.health.connect.HealthConnectManager.class);
        android.health.connect.AggregateRecordsRequest<Long> rq = new android.health.connect.AggregateRecordsRequest.Builder<Long>(
            new android.health.connect.TimeInstantRangeFilter.Builder().setStartTime(java.time.Instant.ofEpochMilli(from)).setEndTime(java.time.Instant.ofEpochMilli(to)).build())
          .addAggregationType(android.health.connect.datatypes.StepsRecord.STEPS_COUNT_TOTAL).build();
        m.aggregate(rq, getMainExecutor(), new android.os.OutcomeReceiver<android.health.connect.AggregateRecordsResponse<Long>, android.health.connect.HealthConnectException>() {
          @Override public void onResult(android.health.connect.AggregateRecordsResponse<Long> r) {
            Long v = r.get(android.health.connect.datatypes.StepsRecord.STEPS_COUNT_TOTAL);
            js("onHc('" + cb + "'," + (v == null ? 0 : v) + ")");
          }
          @Override public void onError(android.health.connect.HealthConnectException e) { js("onHc('" + cb + "',-1)"); }
        });
      } catch (Throwable e) { js("onHc('" + cb + "',-1)"); }
    }
    @JavascriptInterface public void say(String t) { speak(t); }
    @JavascriptInterface public void sayStop() { runOnUiThread(() -> { ttsPending = null; try { if (tts != null) tts.stop(); } catch (Exception e) {} }); }
    @JavascriptInterface public boolean canOverlay() { return android.provider.Settings.canDrawOverlays(MainActivity.this); }
    @JavascriptInterface public void askOverlay() {
      runOnUiThread(() -> { try { startActivity(new Intent(android.provider.Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getPackageName()))); } catch (Exception e) {} });
    }
    @JavascriptInterface public String deviceInfo() { return Build.MANUFACTURER + " " + Build.MODEL + " · Android " + Build.VERSION.RELEASE + " (API " + Build.VERSION.SDK_INT + ")"; }
    @JavascriptInterface public boolean canInstall() { return getPackageManager().canRequestPackageInstalls(); }
    @JavascriptInterface public void allowInstall() {
      runOnUiThread(() -> { try { startActivity(new Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName()))); } catch (Exception e) {} });
    }
    @JavascriptInterface public void installUpdate(String url, String sha, boolean reopen) {
      getSharedPreferences("upd", MODE_PRIVATE).edit().putBoolean("reopen", reopen).apply();
      new Thread(() -> {
        try {
          if (!url.startsWith("https://")) throw new Exception("Ungültige Adresse");
          java.net.HttpURLConnection c = (java.net.HttpURLConnection) new java.net.URL(url).openConnection();
          c.setConnectTimeout(15000); c.setReadTimeout(30000);
          if (c.getResponseCode() != 200) throw new Exception("HTTP " + c.getResponseCode());
          long len = c.getContentLengthLong(), got = 0; int last = -1;
          File f = new File(getCacheDir(), "update.apk");
          java.security.MessageDigest md = java.security.MessageDigest.getInstance("SHA-256");
          try (InputStream in = c.getInputStream(); FileOutputStream out = new FileOutputStream(f)) {
            byte[] buf = new byte[32768]; int n;
            while ((n = in.read(buf)) > 0) {
              out.write(buf, 0, n); md.update(buf, 0, n); got += n;
              int pc = len > 0 ? (int) (got * 100 / len) : -1;
              if (pc != last) { last = pc; js("onUpdProgress(" + pc + ")"); }
            }
          }
          StringBuilder hx = new StringBuilder(); for (byte x : md.digest()) hx.append(String.format("%02x", x));
          if (sha != null && !sha.isEmpty() && !sha.equalsIgnoreCase(hx.toString())) { f.delete(); throw new Exception("Prüfsumme stimmt nicht"); }
          android.content.pm.PackageInstaller pi = getPackageManager().getPackageInstaller();
          android.content.pm.PackageInstaller.SessionParams sp2 = new android.content.pm.PackageInstaller.SessionParams(android.content.pm.PackageInstaller.SessionParams.MODE_FULL_INSTALL);
          int id = pi.createSession(sp2);
          try (android.content.pm.PackageInstaller.Session se = pi.openSession(id)) {
            try (java.io.OutputStream os = se.openWrite("tourwerk.apk", 0, f.length()); InputStream is = new java.io.FileInputStream(f)) {
              byte[] buf = new byte[32768]; int n; while ((n = is.read(buf)) > 0) os.write(buf, 0, n); se.fsync(os);
            }
            android.app.PendingIntent pend = android.app.PendingIntent.getBroadcast(MainActivity.this, 1, new Intent(MainActivity.this, InstallReceiver.class).setPackage(getPackageName()), android.app.PendingIntent.FLAG_MUTABLE | android.app.PendingIntent.FLAG_UPDATE_CURRENT);
            se.commit(pend.getIntentSender());
          }
          js("onUpdProgress(101)");
        } catch (Exception e) { js("onUpdError(" + JSONObject.quote(String.valueOf(e.getMessage())) + ")"); }
      }).start();
    }
    @JavascriptInterface public long stepsTotal() { return Steps.lastTotal; }
    @JavascriptInterface public long stepsToday() { return Steps.today(MainActivity.this); }
    @JavascriptInterface public long stepsWeek() { return Steps.week(MainActivity.this); }
    @JavascriptInterface public void shareText(String title, String text) {
      runOnUiThread(() -> { Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text).putExtra(Intent.EXTRA_SUBJECT, title); startActivity(Intent.createChooser(i, null)); });
    }
    @JavascriptInterface public void shareFiles(String json, String title, String text) {
      try {
        File dir = new File(getCacheDir(), "share");
        File[] old = dir.listFiles(); if (old != null) for (File f : old) f.delete();
        dir.mkdirs();
        JSONArray a = new JSONArray(json);
        ArrayList<Uri> uris = new ArrayList<>(); String type = null; boolean same = true;
        for (int k = 0; k < a.length(); k++) {
          JSONObject o = a.getJSONObject(k);
          String n = o.getString("n").replaceAll("[^A-Za-z0-9._ -]", "_");
          FileOutputStream fo = new FileOutputStream(new File(dir, n));
          fo.write(Base64.decode(o.getString("d"), Base64.DEFAULT)); fo.close();
          uris.add(ShareProvider.uriFor("share", n));
          String t = o.optString("t", "application/octet-stream");
          if (type == null) type = t; else if (!type.equals(t)) same = false;
        }
        if (uris.isEmpty()) return;
        final String mime = same ? type : "*/*";
        runOnUiThread(() -> {
          Intent i;
          if (uris.size() == 1) { i = new Intent(Intent.ACTION_SEND).setType(mime).putExtra(Intent.EXTRA_STREAM, uris.get(0)); }
          else { i = new Intent(Intent.ACTION_SEND_MULTIPLE).setType(mime).putParcelableArrayListExtra(Intent.EXTRA_STREAM, uris); }
          if (text != null && !text.isEmpty()) i.putExtra(Intent.EXTRA_TEXT, text);
          if (title != null && !title.isEmpty()) i.putExtra(Intent.EXTRA_SUBJECT, title);
          i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
          ClipData cd = ClipData.newRawUri("", uris.get(0)); for (int k = 1; k < uris.size(); k++) cd.addItem(new ClipData.Item(uris.get(k)));
          i.setClipData(cd);
          try { startActivity(Intent.createChooser(i, null)); } catch (Exception e) { Toast.makeText(MainActivity.this, "Teilen nicht möglich", Toast.LENGTH_SHORT).show(); }
        });
      } catch (Exception e) { runOnUiThread(() -> Toast.makeText(MainActivity.this, "Teilen fehlgeschlagen", Toast.LENGTH_SHORT).show()); }
    }
  }

  @Override public void onBackPressed() {
    web.evaluateJavascript("(function(){try{return window.onBack?onBack():0}catch(e){return 0}})()", v -> { if (!"1".equals(v)) { if (recording) moveTaskToBack(true); else finish(); } });
  }
  void js(String code) { runOnUiThread(() -> web.evaluateJavascript("try{" + code + "}catch(e){}", null)); }
  @Override protected void onResume() { super.onResume(); web.onResume(); js("window.onResume&&window.onResume()"); }
  @Override protected void onPause() { super.onPause(); if (!recording) web.onPause(); }
  @Override protected void onDestroy() {
    if (TrackService.ui == this) TrackService.ui = null;
    if (sm != null) sm.unregisterListener(this);
    try { if (tts != null) tts.shutdown(); } catch (Exception e) {}
    super.onDestroy();
  }
}
