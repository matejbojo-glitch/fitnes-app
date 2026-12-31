package io.github.matejbojoglitch.trening;

import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.os.Handler;
import android.os.Looper;
import androidx.core.content.pm.PackageInfoCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

/**
 * Zamenja spletno vsebino aplikacije brez nove namestitve. Prenesena vsebina začne veljati ob naslednjem zagonu.
 * Dokler se pravilno ne zažene (ready), ostane prejšnja na telefonu; po neuspehu se aplikacija vrne nanjo.
 */
@CapacitorPlugin(name = "Posodobitve")
public class Posodobitve extends Plugin {

    private static final String SOURCE = "https://github.com/matejbojo-glitch/fitnes-app/releases/download/";
    private static final long MAX = 60_000_000, WAIT = 30_000;
    // Prenos ima svoj zaklep, da ne zadrži zagona.
    private static final Object LOCK = new Object();
    // now = vsebina v uporabi (0 = iz namestitve), old = zadnja delujoča, next = pripravljena, bad = zavrnjena.
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Runnable late = () -> {
        SharedPreferences p = prefs(getContext());
        if (p.getInt("now", 0) == 0 || p.getBoolean("ok", false)) return;
        p.edit().putInt("tries", 99).commit();
        getActivity().recreate();
    };

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("posodobitve", Context.MODE_PRIVATE);
    }

    private static File root(Context c) {
        return new File(c.getFilesDir(), "vsebina");
    }

    private static File dir(Context c, int version) {
        return new File(root(c), String.valueOf(version));
    }

    private static boolean usable(Context c, int version) {
        return version == 0 || new File(dir(c, version), "index.html").isFile();
    }

    private static int apk(Context c) {
        try {
            PackageInfo i = c.getPackageManager().getPackageInfo(c.getPackageName(), 0);
            return (int) PackageInfoCompat.getLongVersionCode(i);
        } catch (PackageManager.NameNotFoundException e) {
            throw new IllegalStateException(e);
        }
    }

    private static void delete(File f) {
        File[] l = f.listFiles();
        if (l != null) for (File x : l) delete(x);
        f.delete();
    }

    /** Pred zagonom izbere vsebino. Vrne mapo ali null za vsebino iz namestitve. */
    static synchronized String start(Context c) {
        SharedPreferences p = prefs(c);
        int apk = apk(c);
        if (p.getInt("apk", -1) != apk) {
            // Nova namestitev ima svojo, novejšo vsebino.
            delete(root(c));
            p.edit().clear().putInt("apk", apk).commit();
            return null;
        }
        int now = p.getInt("now", 0), old = p.getInt("old", 0), next = p.getInt("next", 0), bad = p.getInt("bad", 0), tries = p.getInt("tries", 0);
        boolean ok = now == 0 || p.getBoolean("ok", false);
        if (!usable(c, now) || (!ok && tries >= 2)) {
            bad = now;
            now = usable(c, old) ? old : 0;
            ok = true;
        }
        if (next != 0 && next != bad && usable(c, next)) {
            if (ok) old = now;
            now = next;
            ok = false;
            tries = 0;
        }
        if (!ok) tries++;
        p.edit().putInt("now", now).putInt("old", ok ? 0 : old).putInt("next", 0).putInt("bad", bad).putInt("tries", tries).putBoolean("ok", ok).commit();
        File[] l = root(c).listFiles();
        if (l != null) for (File f : l) if (!f.getName().equals(String.valueOf(now)) && (ok || !f.getName().equals(String.valueOf(old)))) delete(f);
        return now == 0 ? null : dir(c, now).getPath();
    }

    @Override
    protected void handleOnResume() {
        handler.postDelayed(late, WAIT);
    }

    @Override
    protected void handleOnPause() {
        handler.removeCallbacks(late);
    }

    @Override
    protected void handleOnDestroy() {
        handler.removeCallbacks(late);
    }

    @PluginMethod
    public void state(PluginCall call) {
        try {
            SharedPreferences p = prefs(getContext());
            ApplicationInfo i = getContext().getPackageManager().getApplicationInfo(getContext().getPackageName(), PackageManager.GET_META_DATA);
            int now = p.getInt("now", 0);
            call.resolve(new JSObject().put("current", now == 0 ? apk(getContext()) : now).put("core", i.metaData.getString("jedro")).put("next", p.getInt("next", 0)).put("bad", p.getInt("bad", 0)));
        } catch (PackageManager.NameNotFoundException e) {
            call.reject(e.getMessage());
        }
    }

    /** Vsebina se je pravilno zagnala. */
    @PluginMethod
    public void ready(PluginCall call) {
        prefs(getContext()).edit().putBoolean("ok", true).putInt("tries", 0).commit();
        call.resolve();
    }

    /** Takoj preklopi na pripravljeno vsebino. */
    @PluginMethod
    public void apply(PluginCall call) {
        call.resolve();
        if (prefs(getContext()).getInt("next", 0) != 0) handler.post(() -> getActivity().recreate());
    }

    @PluginMethod
    public void download(PluginCall call) {
        int version = call.getInt("version", 0);
        String url = call.getString("url", ""), sha = call.getString("sha256", "");
        boolean debug = (getContext().getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
        if (version <= 0 || sha.length() != 64 || !(url.startsWith(SOURCE) || (debug && url.startsWith("http://localhost:8099/")))) {
            call.reject("Neveljavna posodobitev.");
            return;
        }
        new Thread(() -> {
            try {
                synchronized (LOCK) {
                    fetch(getContext(), version, url, sha);
                }
                call.resolve();
            } catch (Exception e) {
                call.reject("Prenos ni uspel: " + e.getMessage());
            }
        }).start();
    }

    private static void fetch(Context c, int version, String url, String sha) throws Exception {
        SharedPreferences p = prefs(c);
        if (p.getInt("now", 0) == version || p.getInt("bad", 0) == version || p.getInt("next", 0) == version) return;
        File zip = new File(c.getCacheDir(), "vsebina.zip"), tmp = new File(root(c), "prenos");
        try {
            HttpURLConnection h = (HttpURLConnection) new URL(url).openConnection();
            h.setConnectTimeout(20_000);
            h.setReadTimeout(30_000);
            MessageDigest d = MessageDigest.getInstance("SHA-256");
            try {
                if (h.getResponseCode() != 200) throw new IOException("odgovor " + h.getResponseCode());
                try (InputStream in = h.getInputStream(); OutputStream out = new FileOutputStream(zip)) {
                    copy(in, out, d, MAX);
                }
            } finally {
                h.disconnect();
            }
            StringBuilder hex = new StringBuilder();
            for (byte b : d.digest()) hex.append(String.format("%02x", b & 0xff));
            if (!hex.toString().equalsIgnoreCase(sha)) throw new IOException("datoteka ni prava");
            delete(tmp);
            unzip(zip, tmp);
            if (!new File(tmp, "index.html").isFile()) throw new IOException("vsebina ni popolna");
            File to = dir(c, version);
            delete(to);
            if (!tmp.renameTo(to)) throw new IOException("shranjevanje ni uspelo");
            p.edit().putInt("next", version).commit();
        } finally {
            zip.delete();
            delete(tmp);
        }
    }

    private static void unzip(File zip, File to) throws IOException {
        String base = to.getCanonicalPath() + File.separator;
        long left = MAX;
        try (ZipInputStream z = new ZipInputStream(new FileInputStream(zip))) {
            for (ZipEntry e; (e = z.getNextEntry()) != null; ) {
                File f = new File(to, e.getName());
                if (!(f.getCanonicalPath() + File.separator).startsWith(base)) throw new IOException("neveljavna pot");
                if (e.isDirectory()) {
                    f.mkdirs();
                    continue;
                }
                f.getParentFile().mkdirs();
                try (OutputStream out = new FileOutputStream(f)) {
                    left -= copy(z, out, null, left);
                }
            }
        }
    }

    private static long copy(InputStream in, OutputStream out, MessageDigest d, long max) throws IOException {
        byte[] b = new byte[65536];
        long all = 0;
        for (int n; (n = in.read(b)) > 0; ) {
            if ((all += n) > max) throw new IOException("datoteka je prevelika");
            if (d != null) d.update(b, 0, n);
            out.write(b, 0, n);
        }
        return all;
    }
}
