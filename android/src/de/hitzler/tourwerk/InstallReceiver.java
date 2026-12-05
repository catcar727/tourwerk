package de.hitzler.tourwerk;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.os.Build;
import android.widget.Toast;

/** Empfängt das Ergebnis der Update-Installation und öffnet bei Bedarf die Android-Bestätigung. */
public class InstallReceiver extends BroadcastReceiver {
  @Override public void onReceive(Context c, Intent i) {
    int st = i.getIntExtra(PackageInstaller.EXTRA_STATUS, -1);
    if (st == PackageInstaller.STATUS_PENDING_USER_ACTION) {
      Intent a = Build.VERSION.SDK_INT >= 33 ? i.getParcelableExtra(Intent.EXTRA_INTENT, Intent.class) : (Intent) i.getParcelableExtra(Intent.EXTRA_INTENT);
      if (a != null) { a.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); c.startActivity(a); }
    } else if (st != PackageInstaller.STATUS_SUCCESS) {
      Toast.makeText(c, "Update nicht installiert: " + i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE), Toast.LENGTH_LONG).show();
    }
  }
}
