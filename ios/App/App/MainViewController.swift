import UIKit
import Capacitor

/// Uygulamaya özel eklentileri (widget köprüsü) Capacitor'a tanıtır.
class MainViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(MihraWidgetPlugin())
    }
}
