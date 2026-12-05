package de.hitzler.tourwerk;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import android.webkit.MimeTypeMap;
import java.io.File;
import java.io.FileNotFoundException;

/** Gibt Dateien aus dem Cache-Ordner (share/, cam/) an andere Apps frei. */
public class ShareProvider extends ContentProvider {
  static final String AUTH = "de.hitzler.tourwerk.share";
  static Uri uriFor(String dir, String name) {
    return new Uri.Builder().scheme("content").authority(AUTH).appendPath(dir).appendPath(name).build();
  }
  private File fileFor(Uri u) throws FileNotFoundException {
    try {
      File base = getContext().getCacheDir().getCanonicalFile();
      File f = new File(base, u.getPath().substring(1)).getCanonicalFile();
      if (!f.getPath().startsWith(base.getPath() + File.separator)) throw new FileNotFoundException("path");
      return f;
    } catch (java.io.IOException e) { throw new FileNotFoundException(e.getMessage()); }
  }
  @Override public boolean onCreate() { return true; }
  @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) {
    try {
      File f = fileFor(u);
      MatrixCursor c = new MatrixCursor(new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE});
      c.addRow(new Object[]{f.getName(), f.length()});
      return c;
    } catch (Exception e) { return null; }
  }
  @Override public String getType(Uri u) {
    String n = u.getLastPathSegment(), ext = n == null ? "" : n.substring(n.lastIndexOf('.') + 1).toLowerCase();
    if (ext.equals("gpx")) return "application/gpx+xml";
    String m = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
    return m != null ? m : "application/octet-stream";
  }
  @Override public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException {
    File f = fileFor(u);
    if (mode.contains("w") && f.getParentFile() != null) f.getParentFile().mkdirs();
    return ParcelFileDescriptor.open(f, ParcelFileDescriptor.parseMode(mode));
  }
  @Override public Uri insert(Uri u, ContentValues v) { return null; }
  @Override public int delete(Uri u, String s, String[] a) { return 0; }
  @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
