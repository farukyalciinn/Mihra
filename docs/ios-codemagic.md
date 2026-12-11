# MİHRA iOS: Codemagic ile TestFlight

Mac gerekmez. Derleme Codemagic'in bulut Mac'inde yapılır, uygulama yalnızca TestFlight'a yüklenir
(`submit_to_testflight: false`; App Store incelemesine gönderim yok).

## Kurulu olanlar

- **Apple Developer:** App ID `com.farukyalcin.mihra` ve `com.farukyalcin.mihra.widget` (ikisinde de App Group
  `group.com.farukyalcin.mihra`), App Store dağıtım profilleri `mihra_appstore_profile` ve `mihra_widget_appstore_profile`.
- **App Store Connect:** uygulama Apple Kimliği `6845841035`; TestFlight iç test grubu "MIHRA Test".
- **Codemagic:** uygulama depoya herkese açık HTTPS adresiyle bağlı; App Store Connect entegrasyonu `revora_asc`,
  dağıtım sertifikası `revore_distribution` (Code signing identities). Profiller adlarıyla `codemagic.yaml`'da.

## Yeni sürüm yüklemek

Codemagic › Mihra › **Start new build** › dal `main`, workflow `MİHRA iOS → TestFlight` › Start.
GitHub'a gönderim kendiliğinden derleme başlatmaz. Derleme numarası TestFlight'taki son numaradan bir fazla olur.
Bitince Apple birkaç dakika işler; iPhone'daki TestFlight uygulamasından güncellenir.

## Teknik notlar

- Widget kodu `ios/App/MihraWidget/`; projeye derleme sırasında `scripts/ios-add-widget.rb` ekler
  (widget hedefi, App Group yetkisi, gizlilik bildirimleri ve bildirim sesleri).
- Söz listesi değişirse: `node scripts/gen-ios-soz.js` (`Soz.swift` yeniden üretilir).
- Bildirim sesleri `audio/` içindedir (ezan 15 sn, melodi ve klasik 12 sn, wav); aynı dosyalar
  `ios/App/App/` ve `android/app/src/main/res/raw/` içine kopyalanır.
