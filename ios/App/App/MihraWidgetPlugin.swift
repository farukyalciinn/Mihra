import Foundation
import Capacitor
import WidgetKit

/// JS: Capacitor.Plugins.MihraWidget
///  setData({data}) → vakit JSON'unu App Group'a yazar ve widget'ları yeniler
///  pin()           → iOS'ta widget uygulamadan eklenemez; {ok:false}
///  status()        → eklenmiş widget sayısı
@objc(MihraWidgetPlugin)
public class MihraWidgetPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "MihraWidgetPlugin"
    public let jsName = "MihraWidget"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "setData", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "pin", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise)
    ]
    static let group = "group.com.farukyalcin.mihra"

    @objc func setData(_ call: CAPPluginCall) {
        guard let d = call.getString("data") else { call.reject("data gerekli"); return }
        guard let ud = UserDefaults(suiteName: Self.group) else { call.reject("App Group bulunamadı"); return }
        ud.set(d, forKey: "data")
        WidgetCenter.shared.reloadAllTimelines()
        call.resolve()
    }

    @objc func pin(_ call: CAPPluginCall) {
        call.resolve(["ok": false])
    }

    @objc func status(_ call: CAPPluginCall) {
        WidgetCenter.shared.getCurrentConfigurations { r in
            let n = (try? r.get().count) ?? 0
            call.resolve(["small": n, "large": 0, "pin": false])
        }
    }
}
