package de.hitzler.tourwerk;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.provider.Settings;

/** Nach einem Update aus der App heraus: Tourwerk wieder öffnen (oder per Benachrichtigung anbieten). */
public class UpdatedReceiver extends BroadcastReceiver {
  @Override public void onReceive(Context c, Intent i) {
    if (!Intent.ACTION_MY_PACKAGE_REPLACED.equals(i.getAction())) return;
    SharedPreferences sp = c.getSharedPreferences("upd", Context.MODE_PRIVATE);
    if (!sp.getBoolean("reopen", false)) return;
    sp.edit().putBoolean("reopen", false).apply();
    Intent open = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
    // Aus dem Hintergrund darf eine App sich nur mit der Erlaubnis „Über anderen Apps einblenden“ selbst öffnen
    if (Settings.canDrawOverlays(c)) { try { c.startActivity(open); return; } catch (Exception e) {} }
    try {
      NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
      nm.createNotificationChannel(new NotificationChannel("upd", "Updates", NotificationManager.IMPORTANCE_HIGH));
      PendingIntent pi = PendingIntent.getActivity(c, 2, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
      nm.notify(2, new Notification.Builder(c, "upd").setContentTitle("Tourwerk wurde aktualisiert").setContentText("Tippen, um Tourwerk zu öffnen")
        .setSmallIcon(android.R.drawable.stat_sys_download_done).setAutoCancel(true).setContentIntent(pi).build());
    } catch (Exception e) {}
  }
}
