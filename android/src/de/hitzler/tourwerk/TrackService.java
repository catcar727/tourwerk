package de.hitzler.tourwerk;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Build;
import android.os.Bundle;
import android.os.IBinder;
import android.os.PowerManager;

/** Vordergrunddienst: hält die Aufzeichnung (GPS + Prozess) bei gesperrtem Bildschirm am Leben. */
public class TrackService extends Service {
  private PowerManager.WakeLock wl;
  private LocationManager lm;
  private final LocationListener ll = new LocationListener() {
    @Override public void onLocationChanged(Location l) {}
    @Override public void onStatusChanged(String p, int s, Bundle b) {}
    @Override public void onProviderEnabled(String p) {}
    @Override public void onProviderDisabled(String p) {}
  };
  @Override public IBinder onBind(Intent i) { return null; }
  @Override public int onStartCommand(Intent in, int flags, int id) {
    NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
    nm.createNotificationChannel(new NotificationChannel("rec", "Aufzeichnung", NotificationManager.IMPORTANCE_LOW));
    PendingIntent pi = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE);
    Notification n = new Notification.Builder(this, "rec").setContentTitle("Tourwerk").setContentText("Aufzeichnung läuft …")
      .setSmallIcon(android.R.drawable.ic_menu_mylocation).setOngoing(true).setContentIntent(pi).build();
    try {
      if (Build.VERSION.SDK_INT >= 29) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION);
      else startForeground(1, n);
    } catch (Exception e) { stopSelf(); return START_NOT_STICKY; }
    if (wl == null) {
      wl = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "tourwerk:rec");
      wl.acquire(12 * 60 * 60 * 1000L);
    }
    try {
      lm = (LocationManager) getSystemService(LOCATION_SERVICE);
      lm.requestLocationUpdates(LocationManager.GPS_PROVIDER, 2000, 0, ll);
    } catch (Exception e) {}
    return START_NOT_STICKY;
  }
  @Override public void onDestroy() {
    try { if (lm != null) lm.removeUpdates(ll); } catch (Exception e) {}
    if (wl != null && wl.isHeld()) wl.release();
    super.onDestroy();
  }
}
