package de.hitzler.tourwerk;

import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.webkit.JavascriptInterface;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import org.json.JSONObject;

/** Selbst-Update über GitHub und Umzugshinweis. Gibt es nur in der Direkt-Fassung; in der Oberfläche als „U“ erreichbar. */
class Updates {
  private final MainActivity act;
  private Updates(MainActivity a) { act = a; }
  static void attach(MainActivity a) {
    a.web.addJavascriptInterface(new Updates(a), "U");
    Umzug.schedule(a.getApplicationContext());
  }

  // ---- Umzug zu Google Play ----
  @JavascriptInterface public boolean moveSent() { return Umzug.sent(act); }
  @JavascriptInterface public void setMoveSent(boolean on) { Umzug.setSent(act, on); }
  @JavascriptInterface public String playLink() { return Umzug.PLAY_LINK; }
  @JavascriptInterface public boolean openPlay() {
    try { act.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(Umzug.PLAY_LINK))); return true; } catch (Exception e) { return false; }
  }
  @JavascriptInterface public boolean mail(String to, String subject, String body) {
    try {
      act.startActivity(new Intent(Intent.ACTION_SENDTO, Uri.parse("mailto:" + to + "?subject=" + Uri.encode(subject) + "&body=" + Uri.encode(body))));
      return true;
    } catch (Exception e) { return false; }
  }

  // ---- Updates ----
  @JavascriptInterface public boolean canOverlay() { return android.provider.Settings.canDrawOverlays(act); }
  @JavascriptInterface public void askOverlay() {
    act.runOnUiThread(() -> { try { act.startActivity(new Intent(android.provider.Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + act.getPackageName()))); } catch (Exception e) {} });
  }
  @JavascriptInterface public boolean canInstall() { return act.getPackageManager().canRequestPackageInstalls(); }
  @JavascriptInterface public void allowInstall() {
    act.runOnUiThread(() -> { try { act.startActivity(new Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + act.getPackageName()))); } catch (Exception e) {} });
  }
  @JavascriptInterface public void installUpdate(String url, String sha, boolean reopen) {
    act.getSharedPreferences("upd", Context.MODE_PRIVATE).edit().putBoolean("reopen", reopen).apply();
    new Thread(() -> {
      try {
        if (!url.startsWith("https://")) throw new Exception("Ungültige Adresse");
        java.net.HttpURLConnection c = (java.net.HttpURLConnection) new java.net.URL(url).openConnection();
        c.setConnectTimeout(15000); c.setReadTimeout(30000);
        if (c.getResponseCode() != 200) throw new Exception("HTTP " + c.getResponseCode());
        long len = c.getContentLengthLong(), got = 0; int last = -1;
        File f = new File(act.getCacheDir(), "update.apk");
        java.security.MessageDigest md = java.security.MessageDigest.getInstance("SHA-256");
        try (InputStream in = c.getInputStream(); FileOutputStream out = new FileOutputStream(f)) {
          byte[] buf = new byte[32768]; int n;
          while ((n = in.read(buf)) > 0) {
            out.write(buf, 0, n); md.update(buf, 0, n); got += n;
            int pc = len > 0 ? (int) (got * 100 / len) : -1;
            if (pc != last) { last = pc; act.js("onUpdProgress(" + pc + ")"); }
          }
        }
        StringBuilder hx = new StringBuilder(); for (byte x : md.digest()) hx.append(String.format("%02x", x));
        if (sha != null && !sha.isEmpty() && !sha.equalsIgnoreCase(hx.toString())) { f.delete(); throw new Exception("Prüfsumme stimmt nicht"); }
        android.content.pm.PackageInstaller pi = act.getPackageManager().getPackageInstaller();
        android.content.pm.PackageInstaller.SessionParams sp2 = new android.content.pm.PackageInstaller.SessionParams(android.content.pm.PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        int id = pi.createSession(sp2);
        try (android.content.pm.PackageInstaller.Session se = pi.openSession(id)) {
          try (java.io.OutputStream os = se.openWrite("tourwerk.apk", 0, f.length()); InputStream is = new java.io.FileInputStream(f)) {
            byte[] buf = new byte[32768]; int n; while ((n = is.read(buf)) > 0) os.write(buf, 0, n); se.fsync(os);
          }
          android.app.PendingIntent pend = android.app.PendingIntent.getBroadcast(act, 1, new Intent(act, InstallReceiver.class).setPackage(act.getPackageName()), android.app.PendingIntent.FLAG_MUTABLE | android.app.PendingIntent.FLAG_UPDATE_CURRENT);
          se.commit(pend.getIntentSender());
        }
        act.js("onUpdProgress(101)");
      } catch (Exception e) { act.js("onUpdError(" + JSONObject.quote(String.valueOf(e.getMessage())) + ")"); }
    }).start();
  }
}
