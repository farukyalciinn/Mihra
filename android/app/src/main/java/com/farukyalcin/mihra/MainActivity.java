package com.farukyalcin.mihra;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(WallpaperPlugin.class);
        registerPlugin(WidgetPlugin.class);
        super.onCreate(savedInstanceState);
        // Telefonun yazı boyutu ayarı yalnızca yazıyı büyütüp düzeni taşırıyordu.
        // Boyut, uygulamadaki Ayarlar > Görünüm'den bütün ekranla birlikte ayarlanır.
        if (bridge != null && bridge.getWebView() != null) bridge.getWebView().getSettings().setTextZoom(100);
    }
}
