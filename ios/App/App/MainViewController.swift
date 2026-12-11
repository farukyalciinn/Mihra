import UIKit
import Capacitor

/// Uygulamaya özel eklentileri (widget köprüsü) Capacitor'a tanıtır
/// ve sayfanın parmakla/çift dokunmayla yakınlaşmasını kapatır.
class MainViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(MihraWidgetPlugin())
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        guard let sv = webView?.scrollView else { return }
        sv.minimumZoomScale = 1
        sv.maximumZoomScale = 1
        sv.bouncesZoom = false
        sv.pinchGestureRecognizer?.isEnabled = false
    }
}
