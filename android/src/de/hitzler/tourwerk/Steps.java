package de.hitzler.tourwerk;

import android.content.Context;
import android.content.SharedPreferences;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

/** Tagesschritte aus dem Schrittzähler des Handys (zählt seit dem letzten Neustart des Geräts hoch). */
final class Steps {
  static volatile long lastTotal = 0;
  static String day(long t) { return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date(t)); }
  /** Zuwachs seit der letzten Ablesung dem heutigen Tag gutschreiben; nach einem Geräte-Neustart beginnt der Zähler bei 0. */
  static synchronized void update(Context c, long t) {
    lastTotal = t;
    SharedPreferences sp = c.getSharedPreferences("steps", Context.MODE_PRIVATE);
    String today = day(System.currentTimeMillis()), ld = sp.getString("ld", "");
    long lt = sp.getLong("lt", -1);
    long delta = lt < 0 ? 0 : (t >= lt ? t - lt : t);
    if (delta > 60000) delta = 0; // unplausibler Sprung
    long cur = today.equals(ld) ? sp.getLong("d_" + today, 0) : 0;
    sp.edit().putLong("d_" + today, cur + delta).putString("ld", today).putLong("lt", t).apply();
  }
  static long today(Context c) { return c.getSharedPreferences("steps", Context.MODE_PRIVATE).getLong("d_" + day(System.currentTimeMillis()), 0); }
  static long week(Context c) {
    SharedPreferences sp = c.getSharedPreferences("steps", Context.MODE_PRIVATE);
    Calendar k = Calendar.getInstance();
    int back = (k.get(Calendar.DAY_OF_WEEK) + 5) % 7; long sum = 0;
    for (int i = 0; i <= back; i++) { sum += sp.getLong("d_" + day(k.getTimeInMillis()), 0); k.add(Calendar.DAY_OF_YEAR, -1); }
    return sum;
  }
}
