/* ---- Widget ----
   Android uygulaması: yerel ana ekran widget'ları (WidgetSmall / WidgetLarge, java). Vakitler buradan gönderilir.
   iPhone: Scriptable betiği (ana ekran ve kilit ekranı). Betik vakitleri kendisi Diyanet'ten / Aladhan'dan yeniler.
   App Store sürümünde bunun yerini WidgetKit alacak (Mac ve Xcode gerekir). */
const WG=NATIVE&&Capacitor.Plugins.MihraWidget?Capacitor.Plugins.MihraWidget:null;
const hm5=s=>{const m=/(\d+):(\d+)/.exec(s||'');return m?m[1].padStart(2,'0')+':'+m[2]:''};
// Bugünden itibaren elde olan günler: {"YYYY-MM-DD":[imsak,güneş,öğle,ikindi,akşam,yatsı]}
function wgDays(n=45){const o={},d0=new Date();for(let i=-1;i<n;i++){const d=new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()+i),x=dayTimes(d);if(!x)continue;const t=x.t,a=[t.Fajr,t.Sunrise,t.Dhuhr,t.Asr,t.Maghrib,t.Isha].map(hm5);if(a.every(Boolean))o[d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())]=a}return o}
let wgT;function widgetSync(){if(!WG)return;clearTimeout(wgT);wgT=setTimeout(()=>{try{const days=wgDays();if(Object.keys(days).length)WG.setData({data:JSON.stringify({city:(S.auto&&S.ilce&&S.ilce!==S.city?S.ilce+', ':'')+(S.city||''),hours:S.wp.hours||2,days})}).catch(()=>{})}catch(e){}},400)}
if(WG)document.addEventListener('visibilitychange',()=>{if(!document.hidden)widgetSync()});

// iPhone: Scriptable betiği. Ayarlar betiğin içine gömülür; vakitler haftada bir kendiliğinden yenilenir.
function wgScript(){const cfg={city:S.city||'',id:S.dy&&S.dy.k===S.city?S.dy.id:null,lat:S.lat,lon:S.lon,method:tmeth(),days:wgDays(30),soz:SOZ};
return `// MİHRA · Namaz vakti widget'ı (Scriptable)
// Ana ekran: küçük, orta, büyük · Kilit ekranı: dikdörtgen, yuvarlak, satır
// Konum değişirse MİHRA › Ayarlar › Widget'tan betiği yeniden kopyala.
const CFG = ${JSON.stringify(cfg)};
const fm = FileManager.local(), file = fm.joinPath(fm.documentsDirectory(), "mihra-vakit.json");
const pad = n => String(n).padStart(2, "0"), key = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const NAMES = ["Sabah", "Öğle", "İkindi", "Akşam", "Yatsı"], IDX = [0, 2, 3, 4, 5];
let days = Object.assign({}, CFG.days);
if (fm.fileExists(file)) { try { const s = JSON.parse(fm.readString(file)); if (s.city === CFG.city) Object.assign(days, s.days); } catch (e) {} }
async function refresh() {
  try {
    if (CFG.id) {
      const a = await new Request("https://ezanvakti.emushaf.net/vakitler/" + CFG.id).loadJSON();
      for (const x of a) { const p = (x.MiladiTarihKisa || "").split("."); if (p.length === 3) days[p[2] + "-" + p[1] + "-" + p[0]] = [x.Imsak, x.Gunes, x.Ogle, x.Ikindi, x.Aksam, x.Yatsi]; }
    } else if (CFG.lat != null) {
      const n = new Date();
      for (const k of [0, 1]) {
        const d = new Date(n.getFullYear(), n.getMonth() + k, 1);
        const j = await new Request("https://api.aladhan.com/v1/calendar/" + d.getFullYear() + "/" + (d.getMonth() + 1) + "?latitude=" + CFG.lat + "&longitude=" + CFG.lon + "&method=" + CFG.method).loadJSON();
        for (const x of j.data || []) { const p = x.date.gregorian.date.split("-"), t = x.timings; days[p[2] + "-" + p[1] + "-" + p[0]] = [t.Fajr, t.Sunrise, t.Dhuhr, t.Asr, t.Maghrib, t.Isha].map(s => s.slice(0, 5)); }
      }
    }
    const lim = key(new Date(Date.now() - 2 * 864e5));
    for (const k of Object.keys(days)) if (k < lim) delete days[k];
    fm.writeString(file, JSON.stringify({ city: CFG.city, days }));
  } catch (e) {}
}
const now = new Date(), tom = new Date(now.getTime() + 864e5);
if (!days[key(now)] || !days[key(new Date(now.getTime() + 7 * 864e5))]) await refresh();
const T = days[key(now)], T2 = days[key(tom)] || T;
const at = (d, s) => { const m = /(\\d+):(\\d+)/.exec(s || ""), x = new Date(d); x.setHours(+m[1], +m[2], 0, 0); return x; };
let next = "", nextAt = null, nextIdx = -1, cur = "", refreshAt = new Date(now.getTime() + 30 * 60000);
if (T) {
  for (let i = 0; i < 5; i++) { const x = at(now, T[IDX[i]]); if (x > now) { nextIdx = i; nextAt = x; break; } }
  if (nextIdx < 0) { nextIdx = 0; nextAt = at(tom, T2[0]); }
  next = NAMES[nextIdx];
  const t = i => at(now, T[i]);
  if (now >= t(0) && now < t(1)) cur = "Sabah vakti · çıkar " + T[1];
  else if (now >= t(1) && now < t(2)) cur = "Sabah vakti çıktı · Öğle " + T[2];
  else if (now >= t(2) && now < t(3)) cur = "Öğle vakti · çıkar " + T[3];
  else if (now >= t(3) && now < t(4)) cur = "İkindi vakti · çıkar " + T[4];
  else if (now >= t(4) && now < t(5)) cur = "Akşam vakti · çıkar " + T[5];
  else if (now >= t(5)) cur = "Yatsı vakti · çıkar " + T2[0];
  else cur = "Yatsı vakti · çıkar " + T[0];
  const mid = new Date(now); mid.setHours(24, 0, 1, 0); refreshAt = mid;
  for (let i = 0; i < 6; i++) { const x = at(now, T[i]); if (x > now && x < refreshAt) refreshAt = new Date(x.getTime() + 1000); }
}
const GOLD = new Color("#E7C98B"), CREAM = new Color("#F4EFE1"), MINT = new Color("#9FC9B8");
const fam = config.widgetFamily || "medium", lock = fam.startsWith("accessory");
const w = new ListWidget();
w.refreshAfterDate = refreshAt;
w.url = "https://farukyalciinn.github.io/Mihra/";
if (!lock) { const g = new LinearGradient(); g.colors = [new Color("#0B1F1A"), new Color("#14463A")]; g.locations = [0, 1]; w.backgroundGradient = g; w.setPadding(12, 14, 12, 14); }
const txt = (st, s, f, c) => { const x = st.addText(s); x.font = f; if (c && !lock) x.textColor = c; x.lineLimit = 1; x.minimumScaleFactor = 0.6; return x; };
const timer = (st, f, c) => { const d = st.addDate(nextAt); d.applyTimerStyle(); d.font = f; if (c && !lock) d.textColor = c; d.lineLimit = 1; d.minimumScaleFactor = 0.6; return d; };
if (!T) {
  txt(w, "MİHRA", Font.boldSystemFont(14), GOLD);
  txt(w, "Vakitler alınamadı. İnternete bağlanıp tekrar dene.", Font.systemFont(11), CREAM).lineLimit = 3;
} else if (fam === "accessoryInline") {
  txt(w, next + " " + hm(nextAt), Font.systemFont(12));
} else if (fam === "accessoryCircular") {
  w.addAccessoryWidgetBackground = true;
  const s = w.addStack(); s.layoutVertically(); s.centerAlignContent();
  txt(s, next, Font.boldSystemFont(11)).centerAlignText();
  txt(s, hm(nextAt), Font.systemFont(13)).centerAlignText();
} else if (fam === "accessoryRectangular") {
  const r = w.addStack(); r.centerAlignContent();
  txt(r, next + " · " + hm(nextAt) + "  ", Font.boldSystemFont(13));
  timer(r, Font.systemFont(13));
  txt(w, cur, Font.systemFont(11));
} else {
  txt(w, (fam === "small" ? "" : "MİHRA · ") + CFG.city, Font.systemFont(10), MINT);
  w.addSpacer(2);
  if (fam === "small") {
    txt(w, next + " · " + hm(nextAt), Font.boldSystemFont(15), GOLD);
    timer(w, Font.mediumSystemFont(28), CREAM);
    w.addSpacer(2);
    txt(w, cur, Font.systemFont(10), MINT).lineLimit = 2;
  } else {
    const r = w.addStack(); r.centerAlignContent();
    txt(r, next + " · " + hm(nextAt), Font.boldSystemFont(18), GOLD);
    r.addSpacer();
    timer(r, Font.mediumSystemFont(28), CREAM);
    txt(w, cur, Font.systemFont(12), CREAM);
    w.addSpacer(8);
    const row = w.addStack();
    for (let i = 0; i < 5; i++) {
      const c = row.addStack(); c.layoutVertically(); c.centerAlignContent();
      const on = i === nextIdx;
      txt(c, NAMES[i], Font.systemFont(11), on ? GOLD : MINT);
      txt(c, T[IDX[i]], Font.boldSystemFont(14), on ? GOLD : CREAM);
      if (i < 4) row.addSpacer();
    }
    if (fam === "large") {
      w.addSpacer();
      const off = now.getTimezoneOffset() * 60000, s = CFG.soz[Math.floor((now.getTime() - off) / 7200000) % CFG.soz.length];
      const q = txt(w, "“" + s[0] + "”", Font.italicSystemFont(14), CREAM); q.lineLimit = 4;
      txt(w, s[1], Font.systemFont(10), GOLD);
    }
  }
}
function hm(d) { return pad(d.getHours()) + ":" + pad(d.getMinutes()); }
if (config.runsInWidget) Script.setWidget(w); else await w.presentMedium();
Script.complete();`}

// Ayarlardaki önizleme
function wgPreview(){const n=nextP(),c=curP();if(!n)return '';return `<div class="wgp"><div class="wgp-c">MİHRA · ${esc(S.city||'')}</div><div class="wgp-r"><b>${n.name} · ${n.time}</b><span>${n.left}</span></div><div class="wgp-s">${c?esc(c.name?c.name+' vakti · çıkar '+c.to:c.txt):''}</div><div class="wgp-t">${PR5.map(([a,b])=>`<div class="${a===n.name?'on':''}"><i>${a}</i><b>${esc(hm5(T.t&&T.t[b]))}</b></div>`).join('')}</div></div>`}

const wgIOS=()=>[
{t:'Scriptable’ı kur',d:'iPhone’da widget, ücretsiz Scriptable uygulamasıyla çalışır. Zaten kuruluysa Devam’a bas.',b:`<a class="btn" href="https://apps.apple.com/app/scriptable/id1405459188" target="_blank" rel="noopener">App Store’u aç</a>`},
{t:'Betiği kopyala',d:`Senin konumuna (${esc(S.city||'')}) göre hazırlanmış widget betiği panoya kopyalanır. Vakitler içinde hazır gelir; sonra kendiliğinden Diyanet’ten yenilenir.`,b:B('📋 Betiği kopyala','wcopy')},
{t:'Scriptable’a yapıştır',d:'Scriptable’ı aç, sağ üstteki + düğmesine bas ve kopyaladığın metni yapıştır. Üstteki adı MIHRA yap, ▶ ile dene: vakit kartı görünmeli.',b:B('Scriptable’ı aç','wscr')},
{t:'Ana ekrana ekle',d:'Ana ekranda boş bir yere uzun bas → sol üstteki + (veya Düzenle → Widget ekle) → Scriptable → küçük, orta veya büyük boyutu seç → Widget ekle. Eklenen widget’a uzun bas → Widget’ı düzenle → Script: MIHRA.',b:''},
{t:'Kilit ekranına ekle (isteğe bağlı)',d:'Kilit ekranına uzun bas → Özelleştir → Kilit Ekranı → saatin altındaki alana dokun → Scriptable → dikdörtgen widget’ı ekle → widget’a dokun → Script: MIHRA.',b:''},
{t:'Hazır',d:'Widget sıradaki namazı, geri sayımı ve içinde bulunduğun vaktin çıkış saatini gösterir; büyük boyutta günün sözü de çıkar. Konumunu değiştirirsen betiği yeniden kopyalayıp Scriptable’daki eski metnin yerine yapıştır.',b:''}];

function widgetHTML(){
if(isIOS&&!NATIVE){if(U.ww>0){const st=wgIOS(),n=st.length,i=Math.min(U.ww,n)-1,s=st[i];return `<div class="wz"><div class="hd sm"><span>Adım ${i+1} / ${n}</span><button class="rf" data-a="wend" aria-label="Kapat" style="width:34px;height:34px;font-size:15px">✕</button></div><h3>${s.t}</h3><p>${s.d}</p>${s.b}<div class="gbtns">${B(i?'← Önceki':'← Geri','wprev',0,1)}${B(i<n-1?'Devam →':'Bitir ✓','wnext')}</div></div>`}
return `<div class="sl">Ana ekran ve kilit ekranı widget’ı</div>${wgPreview()}<p class="sm mint">Sıradaki namaz, canlı geri sayım, içinde bulunduğun vaktin çıkış saati ve günün beş vakti. Kilit ekranında da kullanılabilir.</p>${B('🧩 Widget’ı ekle (adım adım)','wstart')}`}
// iPhone uygulaması: WidgetKit; duvar kağıdı ayarı yok (iOS uygulamalara duvar kağıdı değiştirme izni vermez)
if(IOSN)return `<div class="sl">Ana ekran ve kilit ekranı widget’ları</div>${wgPreview()}<p class="sm mint"><b>Namaz Vakti</b>: sıradaki namaz, canlı geri sayım, vaktin çıkış saati ve beş vakit. <b>Günün Sözü</b>: Kur’an’dan ve hadislerden bir söz, ${S.wp.hours} saatte bir değişir. Widget kendiliğinden güncellenir; bir kez eklemen yeterli.</p><div class="sl">Ana ekrana nasıl eklenir?</div><div class="wgs"><span class="bd">1</span><p>Ana ekranda boş bir yere, simgeler oynayana kadar parmağını basılı tut.</p></div><div class="wgs"><span class="bd">2</span><p>Sol üst köşedeki <b>+</b> (veya <b>Düzenle › Widget Ekle</b>) düğmesine dokun.</p></div><div class="wgs"><span class="bd">3</span><p>Arama kutusuna <b>MİHRA</b> yaz ve listeden MİHRA’yı seç.</p></div><div class="wgs"><span class="bd">4</span><p><b>Namaz Vakti</b> veya <b>Günün Sözü</b>’nü seç; sağa kaydırarak küçük, orta veya büyük boyutu belirle.</p></div><div class="wgs"><span class="bd">5</span><p><b>Widget Ekle</b>’ye dokun, sonra sağ üstteki <b>Bitti</b>’ye bas.</p></div><div class="sl">Kilit ekranına nasıl eklenir?</div><div class="wgs"><span class="bd">1</span><p>Kilit ekranında parmağını basılı tut ve <b>Özelleştir</b>’e dokun.</p></div><div class="wgs"><span class="bd">2</span><p><b>Kilit Ekranı</b>’nı seç, saatin altındaki widget alanına dokun.</p></div><div class="wgs"><span class="bd">3</span><p>Listeden <b>MİHRA</b>’yı seçip widget’ı ekle, sonra <b>Bitti</b>’ye bas.</p></div><p class="sm mint">Widget’ta “Vakitler için MİHRA’yı bir kez aç” yazıyorsa MİHRA’yı açıp vakitlerin yüklenmesini bekle.</p><div class="sl">Söz değişim sıklığı</div><div class="opts">${[1,2,3,6].map(h=>P(h+' saat',S.wp.hours===h,'whours',h)).join('')}</div>`;
if(WG)return `<div class="sl">Ana ekran widget’ı</div>${wgPreview()}<p class="sm mint">Sıradaki namaz, canlı geri sayım, içinde bulunduğun vaktin çıkış saati ve günün beş vakti. Vakit girince kendiliğinden yenilenir; uygulama kapalıyken de çalışır.</p>${B('➕ Geniş widget’ı ekle (4×2)','wpin','large')}${B('➕ Küçük widget’ı ekle (2×1)','wpin','small',1)}<p class="sm">Düğme çalışmazsa: ana ekranda boş bir yere uzun bas → Widget’lar → MİHRA → istediğin boyutu sürükle.</p><div class="sl">Söz duvar kağıdı</div>${wallMain()}`;
return `<div class="sl">Ana ekran widget’ı</div>${wgPreview()}<p class="sm mint">Ana ekran widget’ı MİHRA uygulamasıyla gelir; tarayıcıdan widget eklenemez.</p><div class="sl">Söz duvar kağıdı</div>${U.ww>0?wizHTML():wallMain()}`}
