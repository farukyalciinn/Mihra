package com.farukyalcin.mihra;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * JS tarafı: Capacitor.Plugins.MihraWidget
 *  setData({data})      → vakit JSON'unu kaydeder ve widget'ları yeniler
 *  pin({size})          → "small" | "large" widget'ı ana ekrana eklemeyi önerir (Android 8+)
 *  status()             → {small, large, pin}
 */
@CapacitorPlugin(name = "MihraWidget")
public class WidgetPlugin extends Plugin {

    @PluginMethod
    public void setData(PluginCall call) {
        String d = call.getString("data");
        if (d == null) {
            call.reject("data gerekli");
            return;
        }
        Context c = getContext().getApplicationContext();
        WidgetUpdater.prefs(c).edit().putString("data", d).apply();
        WidgetUpdater.updateAll(c);
        call.resolve();
    }

    @PluginMethod
    public void pin(PluginCall call) {
        Context c = getContext();
        JSObject r = new JSObject();
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            r.put("ok", false);
            call.resolve(r);
            return;
        }
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        Class<?> k = "large".equals(call.getString("size", "small")) ? WidgetLarge.class : WidgetSmall.class;
        boolean ok = m.isRequestPinAppWidgetSupported() && m.requestPinAppWidget(new ComponentName(c, k), null, null);
        r.put("ok", ok);
        call.resolve(r);
    }

    @PluginMethod
    public void status(PluginCall call) {
        Context c = getContext();
        JSObject r = new JSObject();
        r.put("small", WidgetUpdater.ids(c, WidgetSmall.class).length);
        r.put("large", WidgetUpdater.ids(c, WidgetLarge.class).length);
        r.put("pin", Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && AppWidgetManager.getInstance(c).isRequestPinAppWidgetSupported());
        call.resolve(r);
    }
}
