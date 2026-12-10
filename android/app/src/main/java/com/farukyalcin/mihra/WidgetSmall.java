package com.farukyalcin.mihra;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;

/** Küçük widget (2×1): sıradaki namaz ve geri sayım. Vakit alarmları da bu sınıfa gelir. */
public class WidgetSmall extends AppWidgetProvider {
    @Override
    public void onReceive(Context c, Intent i) {
        String a = i.getAction();
        if (WidgetUpdater.ACTION_TICK.equals(a) || Intent.ACTION_TIME_CHANGED.equals(a)
                || Intent.ACTION_TIMEZONE_CHANGED.equals(a) || Intent.ACTION_DATE_CHANGED.equals(a)
                || Intent.ACTION_BOOT_COMPLETED.equals(a) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)) {
            WidgetUpdater.updateAll(c);
            return;
        }
        super.onReceive(c, i);
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        WidgetUpdater.updateAll(c);
    }

    @Override
    public void onDisabled(Context c) {
        WidgetUpdater.updateAll(c);
    }
}
