package de.hitzler.tourwerk;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Build;
import android.os.Bundle;
import android.os.IBinder;
import android.os.PowerManager;
import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.File;
import java.io.FileReader;
import java.io.FileWriter;
import java.util.ArrayList;

/**
 * Vordergrunddienst: zeichnet die GPS-Positionen selbst auf (auch bei gesperrtem Bildschirm),
 * sichert sie laufend in files/track.jsonl und reicht sie an die Oberfläche weiter.
 * Modus 0 = nur Ortung (Navigation), 1 = Aufnahme fortsetzen, 2 = neue Aufnahme.
 */
public class TrackService extends Service implements SensorEventListener {
  static volatile boolean running = false, logging = false;
  static volatile MainActivity ui;
  /** Alle Positionen der laufenden Aufnahme als JSON-Text; Index + 1 = laufende Nummer. */
  static final ArrayList<String> fixes = new ArrayList<>();
  private static BufferedWriter out;
  private static boolean loaded = false;

  static File file(Context c) { return new File(c.getFilesDir(), "track.jsonl"); }
  static synchronized void clear(Context c) {
    fixes.clear(); loaded = true;
    try { if (out != null) out.close(); } catch (Exception e) {}
    out = null; file(c).delete();
  }
  /** Nach einem Neustart der App: gesicherte Positionen wieder einlesen. */
  static synchronized void load(Context c) {
    if (loaded) return; loaded = true;
    File f = file(c); if (!f.exists()) return;
    try (BufferedReader r = new BufferedReader(new FileReader(f))) {
      String l; while ((l = r.readLine()) != null) if (l.startsWith("[") && l.endsWith("]")) fixes.add(l);
    } catch (Exception e) {}
  }
  static synchronized int count(Context c) { load(c); return fixes.size(); }
  /** Positionen mit Nummer > from, höchstens 5000 je Aufruf. */
  static synchronized String since(Context c, int from) {
    load(c);
    StringBuilder b = new StringBuilder("[");
    int end = Math.min(fixes.size(), Math.max(0, from) + 5000);
    for (int i = Math.max(0, from); i < end; i++) { if (b.length() > 1) b.append(','); b.append(fixes.get(i)); }
    return b.append(']').toString();
  }
  private static synchronized String add(Context c, String body) {
    load(c);
    String line = "[" + (fixes.size() + 1) + "," + body + "]";
    fixes.add(line);
    try {
      if (out == null) out = new BufferedWriter(new FileWriter(file(c), true));
      out.write(line); out.newLine();
      if (fixes.size() % 5 == 0) out.flush();
    } catch (Exception e) {}
    return line;
  }
  static synchronized void flush() { try { if (out != null) out.flush(); } catch (Exception e) {} }

  private PowerManager.WakeLock wl;
  private LocationManager lm;
  private SensorManager sm;
  private double press = 0; // geglätteter Luftdruck in hPa (0 = kein Sensor)

  private static String num(double v, double f) { return Double.toString(Math.round(v * f) / f); }
  private final LocationListener ll = new LocationListener() {
    @Override public void onLocationChanged(Location l) {
      Double alt = null;
      if (Build.VERSION.SDK_INT >= 34 && l.hasMslAltitude()) alt = l.getMslAltitudeMeters();
      else if (l.hasAltitude()) alt = l.getAltitude();
      String body = num(l.getLatitude(), 1e6) + "," + num(l.getLongitude(), 1e6) + ","
        + (alt == null ? "null" : num(alt, 10)) + "," + (l.hasAccuracy() ? num(l.getAccuracy(), 10) : "999") + ","
        + (l.hasSpeed() ? num(l.getSpeed(), 100) : "null") + "," + (l.hasBearing() ? num(l.getBearing(), 10) : "null") + ","
        + l.getTime() + "," + (l.hasVerticalAccuracy() ? num(l.getVerticalAccuracyMeters(), 10) : "null") + ","
        + (press > 0 ? num(SensorManager.getAltitude(SensorManager.PRESSURE_STANDARD_ATMOSPHERE, (float) press), 10) : "null");
      String line = logging ? add(TrackService.this, body) : "[0," + body + "]";
      MainActivity a = ui;
      if (a != null) a.js("window.onFix&&onFix(" + line + ")");
    }
    @Override public void onStatusChanged(String p, int s, Bundle b) {}
    @Override public void onProviderEnabled(String p) {}
    @Override public void onProviderDisabled(String p) {}
  };
  @Override public void onSensorChanged(SensorEvent e) { double p = e.values[0]; press = press == 0 ? p : press + (p - press) * 0.05; }
  @Override public void onAccuracyChanged(Sensor s, int a) {}

  @Override public IBinder onBind(Intent i) { return null; }
  @Override public int onStartCommand(Intent in, int flags, int id) {
    // Ohne Intent hat Android den Dienst nach einem Abbruch selbst neu gestartet: Zustand aus den Einstellungen
    if (in == null) logging = getSharedPreferences("trk", MODE_PRIVATE).getBoolean("log", false);
    NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
    nm.createNotificationChannel(new NotificationChannel("rec", "Aufzeichnung", NotificationManager.IMPORTANCE_LOW));
    PendingIntent pi = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE);
    Notification n = new Notification.Builder(this, "rec").setContentTitle("Tourwerk").setContentText(logging ? "Aufzeichnung läuft …" : "Navigation läuft …")
      .setSmallIcon(android.R.drawable.ic_menu_mylocation).setOngoing(true).setContentIntent(pi).build();
    try {
      if (Build.VERSION.SDK_INT >= 29) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION);
      else startForeground(1, n);
    } catch (Exception e) { running = false; stopSelf(); return START_NOT_STICKY; }
    running = true;
    if (wl == null) {
      wl = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "tourwerk:rec");
      wl.acquire(24 * 60 * 60 * 1000L);
    }
    if (lm == null) try {
      lm = (LocationManager) getSystemService(LOCATION_SERVICE);
      lm.requestLocationUpdates(LocationManager.GPS_PROVIDER, 1000, 0, ll);
    } catch (Exception e) { lm = null; }
    if (sm == null) try {
      sm = (SensorManager) getSystemService(SENSOR_SERVICE);
      Sensor p = sm.getDefaultSensor(Sensor.TYPE_PRESSURE);
      if (p != null) sm.registerListener(this, p, 1000000); // 1 Hz reicht für Höhenmeter
    } catch (Exception e) {}
    return START_STICKY;
  }
  @Override public void onDestroy() {
    running = false;
    try { if (lm != null) lm.removeUpdates(ll); } catch (Exception e) {}
    try { if (sm != null) sm.unregisterListener(this); } catch (Exception e) {}
    if (wl != null && wl.isHeld()) wl.release();
    flush();
    super.onDestroy();
  }
}
