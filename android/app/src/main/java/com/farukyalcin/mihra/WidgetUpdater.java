package com.farukyalcin.mihra;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Build;
import android.os.SystemClock;
import android.view.View;
import android.widget.RemoteViews;
import java.util.Calendar;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Ana ekran widget'larını çizer. Vakitler uygulama tarafından (WidgetPlugin.setData) SharedPreferences'a yazılır:
 * {"city":"…","days":{"2026-12-11":["06:03","07:30","12:30","15:00","17:21","18:42"],…}}
 * Sıra: imsak, güneş, öğle, ikindi, akşam, yatsı. Geri sayımı Chronometer kendisi yürütür;
 * widget yalnızca vakit değişince (AlarmManager) yeniden çizilir.
 */
public class WidgetUpdater {
    static final String PREFS = "mihra_widget";
    static final String ACTION_TICK = "com.farukyalcin.mihra.WIDGET_TICK";
    static final String[] NAMES = {"Sabah", "Öğle", "İkindi", "Akşam", "Yatsı"};
    static final int[] PRAYER_IDX = {0, 2, 3, 4, 5};
    static final int GOLD = Color.parseColor("#E7C98B"), CREAM = Color.parseColor("#F4EFE1"), MINT = Color.parseColor("#9FC9B8");

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    /** Günün 6 vakti (dakika olarak) veya yoksa null */
    static int[] day(JSONObject days, Calendar d) {
        String k = String.format(Locale.US, "%04d-%02d-%02d", d.get(Calendar.YEAR), d.get(Calendar.MONTH) + 1, d.get(Calendar.DAY_OF_MONTH));
        JSONArray a = days.optJSONArray(k);
        if (a == null || a.length() < 6) return null;
        int[] r = new int[6];
        for (int i = 0; i < 6; i++) {
            String s = a.optString(i, "");
            String[] p = s.trim().split(":");
            if (p.length < 2) return null;
            try {
                r[i] = Integer.parseInt(p[0].trim()) * 60 + Integer.parseInt(p[1].trim().substring(0, 2));
            } catch (Exception e) {
                return null;
            }
        }
        return r;
    }

    static long at(Calendar base, int dayOffset, int minutes) {
        Calendar c = (Calendar) base.clone();
        c.set(Calendar.HOUR_OF_DAY, 0);
        c.set(Calendar.MINUTE, 0);
        c.set(Calendar.SECOND, 0);
        c.set(Calendar.MILLISECOND, 0);
        c.add(Calendar.DAY_OF_MONTH, dayOffset);
        c.add(Calendar.MINUTE, minutes);
        return c.getTimeInMillis();
    }

    static String hm(int m) {
        return String.format(Locale.US, "%02d:%02d", m / 60, m % 60);
    }

    /** Widget'ta gösterilecek her şey */
    static class State {
        boolean ok;
        String city = "", next = "", nextTime = "", cur = "", note = "";
        long nextAt, refreshAt;
        int[] today;
        int nextIdx = -1;
    }

    static State compute(Context c) {
        State s = new State();
        long now = System.currentTimeMillis();
        Calendar n = Calendar.getInstance();
        try {
            JSONObject o = new JSONObject(prefs(c).getString("data", "{}"));
            s.city = o.optString("city", "");
            JSONObject days = o.optJSONObject("days");
            if (days == null) return s;
            Calendar tm = (Calendar) n.clone();
            tm.add(Calendar.DAY_OF_MONTH, 1);
            Calendar ys = (Calendar) n.clone();
            ys.add(Calendar.DAY_OF_MONTH, -1);
            int[] t = day(days, n), t2 = day(days, tm), t0 = day(days, ys);
            if (t == null) return s;
            s.today = t;
            int mins = n.get(Calendar.HOUR_OF_DAY) * 60 + n.get(Calendar.MINUTE);
            // Sıradaki namaz
            for (int i = 0; i < 5; i++) {
                if (at(n, 0, t[PRAYER_IDX[i]]) > now) {
                    s.nextIdx = i;
                    s.next = NAMES[i];
                    s.nextTime = hm(t[PRAYER_IDX[i]]);
                    s.nextAt = at(n, 0, t[PRAYER_IDX[i]]);
                    break;
                }
            }
            if (s.nextIdx < 0) {
                int f = t2 != null ? t2[0] : t[0];
                s.nextIdx = 0;
                s.next = NAMES[0];
                s.nextTime = hm(f);
                s.nextAt = at(n, 1, f);
            }
            // İçinde bulunulan vakit ve çıkış saati
            if (mins >= t[0] && mins < t[1]) s.cur = "Sabah vakti · çıkar " + hm(t[1]) + " (güneş)";
            else if (mins >= t[1] && mins < t[2]) s.cur = "Sabah vakti çıktı · Öğle " + hm(t[2]);
            else if (mins >= t[2] && mins < t[3]) s.cur = "Öğle vakti · çıkar " + hm(t[3]);
            else if (mins >= t[3] && mins < t[4]) s.cur = "İkindi vakti · çıkar " + hm(t[4]);
            else if (mins >= t[4] && mins < t[5]) s.cur = "Akşam vakti · çıkar " + hm(t[5]);
            else if (mins >= t[5]) s.cur = "Yatsı vakti · çıkar " + hm(t2 != null ? t2[0] : t[0]) + " (imsak)";
            else s.cur = "Yatsı vakti · çıkar " + hm(t[0]) + " (imsak)";
            // Bir sonraki yeniden çizim: bugünün kalan vakitlerinden ilki ya da gece yarısı
            long r = at(n, 1, 0);
            for (int i = 0; i < 6; i++) {
                long x = at(n, 0, t[i]);
                if (x > now && x < r) r = x;
            }
            s.refreshAt = r + 1000;
            if (t2 == null) s.note = "Vakitleri yenilemek için MİHRA’yı aç";
            s.ok = true;
        } catch (Exception e) {
            s.ok = false;
        }
        return s;
    }

    static PendingIntent openApp(Context c) {
        Intent i = new Intent(c, MainActivity.class);
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        return PendingIntent.getActivity(c, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void chrono(RemoteViews v, int id, long target) {
        long left = Math.max(0, target - System.currentTimeMillis());
        v.setChronometer(id, SystemClock.elapsedRealtime() + left, null, true);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) v.setChronometerCountDown(id, true);
    }

    static RemoteViews small(Context c, State s) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_small);
        v.setOnClickPendingIntent(R.id.w_root, openApp(c));
        if (!s.ok) {
            v.setTextViewText(R.id.w_next, "MİHRA");
            v.setTextViewText(R.id.w_cur, "Vakitler için uygulamayı aç");
            v.setViewVisibility(R.id.w_cd, View.GONE);
            return v;
        }
        v.setViewVisibility(R.id.w_cd, View.VISIBLE);
        v.setTextViewText(R.id.w_next, s.next + " · " + s.nextTime);
        chrono(v, R.id.w_cd, s.nextAt);
        v.setTextViewText(R.id.w_cur, s.note.isEmpty() ? s.cur : s.note);
        return v;
    }

    static final int[] CELL_N = {R.id.w_n0, R.id.w_n1, R.id.w_n2, R.id.w_n3, R.id.w_n4};
    static final int[] CELL_T = {R.id.w_t0, R.id.w_t1, R.id.w_t2, R.id.w_t3, R.id.w_t4};

    static RemoteViews large(Context c, State s) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_large);
        v.setOnClickPendingIntent(R.id.w_root, openApp(c));
        v.setTextViewText(R.id.w_city, s.city.isEmpty() ? "MİHRA" : "MİHRA · " + s.city);
        if (!s.ok) {
            v.setTextViewText(R.id.w_next, "Vakitler yok");
            v.setTextViewText(R.id.w_cur, "Konum ve vakitler için MİHRA’yı aç");
            v.setViewVisibility(R.id.w_cd, View.GONE);
            v.setViewVisibility(R.id.w_row, View.GONE);
            return v;
        }
        v.setViewVisibility(R.id.w_cd, View.VISIBLE);
        v.setViewVisibility(R.id.w_row, View.VISIBLE);
        v.setTextViewText(R.id.w_next, s.next + " · " + s.nextTime);
        chrono(v, R.id.w_cd, s.nextAt);
        v.setTextViewText(R.id.w_cur, s.note.isEmpty() ? s.cur : s.cur + " · " + s.note);
        for (int i = 0; i < 5; i++) {
            boolean on = i == s.nextIdx;
            v.setTextViewText(CELL_T[i], hm(s.today[PRAYER_IDX[i]]));
            v.setTextColor(CELL_N[i], on ? GOLD : MINT);
            v.setTextColor(CELL_T[i], on ? GOLD : CREAM);
        }
        return v;
    }

    static int[] ids(Context c, Class<?> k) {
        return AppWidgetManager.getInstance(c).getAppWidgetIds(new ComponentName(c, k));
    }

    /** Bütün MİHRA widget'larını yeniden çizer ve bir sonraki vakit için alarm kurar */
    static void updateAll(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        State s = compute(c);
        int[] a = ids(c, WidgetSmall.class), b = ids(c, WidgetLarge.class);
        for (int id : a) m.updateAppWidget(id, small(c, s));
        for (int id : b) m.updateAppWidget(id, large(c, s));
        if (a.length + b.length == 0) {
            cancel(c);
            return;
        }
        schedule(c, s.ok ? s.refreshAt : System.currentTimeMillis() + 30 * 60 * 1000L);
    }

    static PendingIntent tick(Context c) {
        Intent i = new Intent(c, WidgetSmall.class).setAction(ACTION_TICK);
        return PendingIntent.getBroadcast(c, 7, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void schedule(Context c, long when) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        PendingIntent p = tick(c);
        boolean exact = Build.VERSION.SDK_INT < Build.VERSION_CODES.S || am.canScheduleExactAlarms();
        try {
            if (exact) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, when, p);
            else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, when, p);
        } catch (SecurityException e) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, when, p);
        }
    }

    static void cancel(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am != null) am.cancel(tick(c));
    }
}
