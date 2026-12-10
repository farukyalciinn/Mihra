package com.farukyalcin.mihra;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;

/** Geniş widget (4×2): sıradaki namaz, geri sayım, içinde bulunulan vakit ve günün beş vakti. */
public class WidgetLarge extends AppWidgetProvider {
    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        WidgetUpdater.updateAll(c);
    }

    @Override
    public void onDisabled(Context c) {
        WidgetUpdater.updateAll(c);
    }
}
