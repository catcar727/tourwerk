package de.hitzler.tourwerk;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Handler;
import android.os.Looper;

/** Liest den Schrittzähler etwa jede halbe Stunde ab, damit die Tageswerte auch stimmen, wenn die App nicht geöffnet wird. */
public class StepJob extends JobService {
  static void schedule(Context c) {
    try {
      JobScheduler js = (JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
      if (js.getPendingJob(7) != null) return;
      js.schedule(new JobInfo.Builder(7, new ComponentName(c, StepJob.class)).setPeriodic(30 * 60 * 1000L).setPersisted(true).build());
    } catch (Exception e) {}
  }
  @Override public boolean onStartJob(final JobParameters p) {
    final SensorManager sm = (SensorManager) getSystemService(SENSOR_SERVICE);
    final Sensor s = sm == null ? null : sm.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
    if (s == null) return false;
    final Handler h = new Handler(Looper.getMainLooper());
    final boolean[] done = {false};
    final SensorEventListener l = new SensorEventListener() {
      @Override public void onSensorChanged(SensorEvent e) {
        if (done[0]) return; done[0] = true;
        Steps.update(StepJob.this, (long) e.values[0]);
        sm.unregisterListener(this); jobFinished(p, false);
      }
      @Override public void onAccuracyChanged(Sensor x, int a) {}
    };
    try { sm.registerListener(l, s, SensorManager.SENSOR_DELAY_NORMAL); } catch (Exception e) { return false; }
    h.postDelayed(() -> { if (!done[0]) { done[0] = true; sm.unregisterListener(l); jobFinished(p, false); } }, 8000);
    return true;
  }
  @Override public boolean onStopJob(JobParameters p) { return false; }
}
