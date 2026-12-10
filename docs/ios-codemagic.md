# MİHRA iOS: Codemagic ile TestFlight

Mac gerekmez. Derleme Codemagic'in bulut Mac'inde yapılır, uygulama TestFlight'a yüklenir.
Aşağıdaki adımları bir kez yapman yeterli. Hesap, anahtar ve şifre adımlarını senin yapman gerekiyor.

## 1. Apple Developer (developer.apple.com › Certificates, Identifiers & Profiles)

1. **Identifiers › + › App Groups** → Description: `MIHRA`, Identifier: `group.com.farukyalcin.mihra` → Register.
2. **Identifiers › + › App IDs › App** → Description: `MIHRA`, Bundle ID (Explicit): `com.farukyalcin.mihra`
   → Capabilities listesinde **App Groups**'u işaretle → Register.
   Sonra bu kimliğe tıkla → App Groups yanındaki **Configure** → `group.com.farukyalcin.mihra`'yı seç → Save.
3. Aynısını widget için yap: Bundle ID `com.farukyalcin.mihra.widget`, **App Groups** işaretli, aynı grup seçili.

## 2. App Store Connect (appstoreconnect.apple.com)

1. **Uygulamalarım › + › Yeni Uygulama** → Platform: iOS, Ad: `MİHRA`, Dil: Türkçe,
   Paket Kimliği: `com.farukyalcin.mihra`, SKU: `mihra` → Oluştur.
2. Uygulamanın **Uygulama Bilgileri** sayfasındaki **Apple Kimliği** (10 haneli sayı) → `codemagic.yaml` içinde
   `APP_STORE_APPLE_ID: "BURAYA_APPLE_ID"` yerine yazılacak (bana söylemen yeterli).
3. **Kullanıcılar ve Erişim › Entegrasyonlar › App Store Connect API › Ekip Anahtarları › +**
   → Ad: `Codemagic`, Erişim: **App Manager** → Oluştur.
   **Issuer ID**, **Key ID**'yi not al ve **.p8 dosyasını indir** (yalnızca bir kez indirilebilir).

## 3. Codemagic (codemagic.io)

1. GitHub hesabınla giriş yap → **Add application** → `farukyalciinn/Mihra` deposunu seç → proje türü: **codemagic.yaml**.
2. **Team settings › Team integrations › Developer Portal › Connect** → adı tam olarak `MIHRA` yaz,
   Issuer ID, Key ID ve .p8 dosyasını gir.
3. **İmza anahtarı:** Bilgisayarında PowerShell'de şunu çalıştır (bir anahtar dosyası üretir):
   `ssh-keygen -t rsa -b 2048 -m PEM -f $HOME\mihra_cert_key -q -N '""'`
   Uygulamanın **Environment variables** bölümünde yeni değişken: Ad `CERTIFICATE_PRIVATE_KEY`,
   değer: `mihra_cert_key` dosyasının tüm içeriği, Grup: `mihra_ios`, **Secret** işaretli → Add.
   Bu dosyayı kimseyle paylaşma ve kaybetme; Codemagic sertifikayı bununla oluşturur.
4. **Start new build** → workflow: `MİHRA iOS → TestFlight` → Start.

## 4. Telefona kurulum

Derleme bitince (yaklaşık 15–20 dk) uygulama App Store Connect'e yüklenir, Apple birkaç dakika işler.
App Store Connect › MİHRA › **TestFlight › Dahili Test** → kendi Apple hesabını ekle.
iPhone'a **TestFlight** uygulamasını kur → MİHRA → Yükle.

## Widget'lar

- **Namaz Vakti:** sıradaki namaz, canlı geri sayım, vaktin çıkış saati, beş vakit (küçük/orta/büyük; kilit ekranı).
- **Günün Sözü:** Kur'an'dan ve hadislerden bir söz, uygulamadaki sıklıkla değişir.

Vakitleri uygulama widget'a gönderir (`group.com.farukyalcin.mihra`). Konum değişince uygulama açıldığında
vakitler ve widget kendiliğinden güncellenir.

## Teknik notlar

- Widget kodu: `ios/App/MihraWidget/`. Projeye eklenmesi derleme sırasında `scripts/ios-add-widget.rb` ile yapılır.
- Söz listesi değişirse: `node scripts/gen-ios-soz.js` (`ios/App/MihraWidget/Soz.swift` yeniden üretilir).
- Henüz yapılmadı: iOS bildirimlerinde ezan sesi (iOS mp3 kabul etmez; .caf dosyası gerekir).
