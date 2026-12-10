// Dua verisini üretir: js/dualar-data.js
// Arapça metin: Tanzil Uthmani (değiştirilmeden), meal: Elmalılı Hamdi Yazır (AlQuran Cloud üzerinden).
// Okunuşlar ve hadis dualarının anlamları elle yazılmıştır. Çalıştır: node scripts/gen-dualar.js
const fs = require('fs'), path = require('path');
const MK = /^[ۖ-ۭ]+$/;
const words = s => { const w = []; let pre = ''; s.replace(/^﻿/, '').split(/\s+/).forEach(x => { if (!x) return; if (MK.test(x)) { if (w.length) w[w.length - 1] += ' ' + x; else pre += x + ' ' } else { w.push(pre + x); pre = '' } }); return w };

// Dua sureleri: [ad, sure, ilk ayet, son ayet, okunuşlar (ayet ayet)]
const SURE = [
  ['Fâtiha Suresi', 1, 1, 7, ['Bismillâhirrahmânirrahîm.', 'Elhamdü lillâhi rabbil-âlemîn.', 'Errahmânirrahîm.', 'Mâliki yevmid-dîn.', 'İyyâke na‘büdü ve iyyâke neste‘în.', 'İhdinas-sırâtal-müstakîm.', 'Sırâtallezîne en‘amte aleyhim ğayril-mağdûbi aleyhim ve lad-dâllîn.']],
  ['Âyetü’l-Kürsî', 2, 255, 255, ['Allâhü lâ ilâhe illâ hüvel-hayyül-kayyûm, lâ te’huzühû sinetün ve lâ nevm, lehû mâ fis-semâvâti ve mâ fil-ard, menzellezî yeşfeu indehû illâ bi-iznih, ya‘lemü mâ beyne eydîhim ve mâ halfehüm, ve lâ yühîtûne bi-şey’in min ilmihî illâ bi-mâ şâ’, vesia kürsiyyühüs-semâvâti vel-ard, ve lâ yeûdühû hıfzuhümâ ve hüvel-aliyyül-azîm.']],
  ['Âmenerrasûlü', 2, 285, 286, ['Âmener-rasûlü bimâ ünzile ileyhi min rabbihî vel-mü’minûn, küllün âmene billâhi ve melâiketihî ve kütübihî ve rusulih, lâ nüferriku beyne ehadin min rusulih, ve kâlû semi‘nâ ve eta‘nâ ğufrâneke rabbenâ ve ileykel-masîr.', 'Lâ yükellifullâhü nefsen illâ vüs‘ahâ, lehâ mâ kesebet ve aleyhâ mektesebet, rabbenâ lâ tüâhıznâ in nesînâ ev ahta’nâ, rabbenâ ve lâ tahmil aleynâ ısran kemâ hameltehû alellezîne min kablinâ, rabbenâ ve lâ tühammilnâ mâ lâ tâkate lenâ bih, va‘fü annâ, vağfir lenâ, verhamnâ, ente mevlânâ fensurnâ alel-kavmil-kâfirîn.']],
  ['Asr Suresi', 103, 1, 3, ['Vel-asr.', 'İnnel-insâne lefî husr.', 'İllellezîne âmenû ve amilüs-sâlihâti ve tevâsav bil-hakkı ve tevâsav bis-sabr.']],
  ['Fil Suresi', 105, 1, 5, ['Elem tera keyfe fe‘ale rabbüke bi-ashâbil-fîl.', 'Elem yec‘al keydehüm fî tadlîl.', 'Ve ersele aleyhim tayran ebâbîl.', 'Termîhim bi-hıcâratin min siccîl.', 'Fece‘alehüm ke-asfin me’kûl.']],
  ['Kureyş Suresi', 106, 1, 4, ['Li-îlâfi kureyş.', 'Îlâfihim rihleteş-şitâi ves-sayf.', 'Felya‘büdû rabbe hâzel-beyt.', 'Ellezî at‘amehüm min cû‘in ve âmenehüm min havf.']],
  ['Mâûn Suresi', 107, 1, 7, ['Era’eytellezî yükezzibü bid-dîn.', 'Fe-zâlikellezî yedu‘‘ul-yetîm.', 'Ve lâ yehuddu alâ ta‘âmil-miskîn.', 'Fe-veylün lil-musallîn.', 'Ellezîne hüm an salâtihim sâhûn.', 'Ellezîne hüm yürâûn.', 'Ve yemne‘ûnel-mâ‘ûn.']],
  ['Kevser Suresi', 108, 1, 3, ['İnnâ a‘taynâkel-kevser.', 'Fe-salli li-rabbike venhar.', 'İnne şânieke hüvel-ebter.']],
  ['Kâfirûn Suresi', 109, 1, 6, ['Kul yâ eyyühel-kâfirûn.', 'Lâ a‘büdü mâ ta‘büdûn.', 'Ve lâ entüm âbidûne mâ a‘büd.', 'Ve lâ ene âbidün mâ abedtüm.', 'Ve lâ entüm âbidûne mâ a‘büd.', 'Leküm dînüküm veliye dîn.']],
  ['Nasr Suresi', 110, 1, 3, ['İzâ câe nasrullâhi vel-feth.', 'Ve raeyten-nâse yedhulûne fî dînillâhi efvâcâ.', 'Fe-sebbih bi-hamdi rabbike vestağfirh, innehû kâne tevvâbâ.']],
  ['Tebbet Suresi', 111, 1, 5, ['Tebbet yedâ ebî lehebin ve tebb.', 'Mâ ağnâ anhü mâlühû ve mâ keseb.', 'Seyaslâ nâran zâte leheb.', 'Vemraetühû hammâletel-hatab.', 'Fî cîdihâ hablün min mesed.']],
  ['İhlâs Suresi', 112, 1, 4, ['Kul hüvallâhü ehad.', 'Allâhüs-samed.', 'Lem yelid ve lem yûled.', 'Ve lem yekün lehû küfüven ehad.']],
  ['Felak Suresi', 113, 1, 5, ['Kul e‘ûzü bi-rabbil-felak.', 'Min şerri mâ halak.', 'Ve min şerri ğâsikın izâ vekab.', 'Ve min şerrin-neffâsâti fil-ukad.', 'Ve min şerri hâsidin izâ hased.']],
  ['Nâs Suresi', 114, 1, 6, ['Kul e‘ûzü bi-rabbin-nâs.', 'Melikin-nâs.', 'İlâhin-nâs.', 'Min şerril-vesvâsil-hannâs.', 'Ellezî yüvesvisü fî sudûrin-nâs.', 'Minel-cinneti ven-nâs.']],
];

// Kur'an'dan dualar: [ad, [[sure, ayet, ilk kelime (sayı ya da başlangıç harfleri), son kelime (yoksa ayet sonu)]...], okunuş, anlam]
const KDUA = [
  ['Rabbenâ Âtinâ', [[2, 201, 4]], 'Rabbenâ âtinâ fid-dünyâ haseneten ve fil-âhireti haseneten ve kınâ azâben-nâr.', 'Ey Rabbimiz! Bize dünyada bir güzellik ve ahirette de bir güzellik ver ve bizi ateş azabından koru!'],
  ['Rabbenâ Tekabbel Minnâ', [[2, 127, 8]], 'Rabbenâ tekabbel minnâ, inneke entes-semîul-alîm.', 'Ey Rabbimiz, bizden kabul buyur; hiç şüphesiz işiten sensin, bilen sensin.'],
  ['Musibet Anında', [[2, 156, 6]], 'İnnâ lillâhi ve innâ ileyhi râciûn.', 'Biz Allah’a aidiz ve elbette O’na döneceğiz.'],
  ['Rabbenâ Lâ Tüziğ Kulûbenâ', [[3, 8, 1]], 'Rabbenâ lâ tüziğ kulûbenâ ba‘de iz hedeytenâ ve heb lenâ min ledünke rahmeh, inneke entel-vehhâb.', null],
  ['Hasbünallâh', [[3, 173, 14]], 'Hasbünallâhü ve ni‘mel-vekîl.', 'Allah bize yeter. O ne güzel vekildir.'],
  ['Hz. Âdem’in Tövbe Duası', [[7, 23, 2]], 'Rabbenâ zalemnâ enfüsenâ ve in lem tağfir lenâ ve terhamnâ lenekûnenne minel-hâsirîn.', 'Ey Rabbimiz! Biz kendimize zulmettik; eğer bizi bağışlamaz ve bize rahmetinle muamele etmezsen muhakkak ziyana uğrayacaklardan oluruz!'],
  ['Hz. İbrahim’in Duası', [[14, 40, 1], [14, 41, 1]], 'Rabbic‘alnî mukîmes-salâti ve min zürriyyetî, rabbenâ ve tekabbel duâ. Rabbenağfir lî ve li-vâlideyye ve lil-mü’minîne yevme yekûmül-hisâb.', null],
  ['Anne Baba İçin Dua', [[17, 24, 8]], 'Rabbirhamhümâ kemâ rabbeyânî sağîrâ.', 'Ey Rabbim! Onların beni küçükten terbiye edip yetiştirdikleri gibi, sen de kendilerine merhamet et.'],
  ['Hz. Mûsâ’nın Duası', [[20, 25, 2], [20, 26, 1], [20, 27, 1], [20, 28, 1]], 'Rabbişrah lî sadrî, ve yessir lî emrî, vahlul ukdeten min lisânî, yefkahû kavlî.', 'Ey Rabbim! Benim göğsüme genişlik ver, işimi kolaylaştır, dilimden düğümü çöz ki sözümü iyi anlasınlar.'],
  ['İlim Duası', [[20, 114, 15]], 'Rabbi zidnî ilmâ.', 'Rabbim! Benim ilmimi artır.'],
  ['Hz. Eyyûb’un Duası', [[21, 83, 5]], 'Ennî messeniyed-durru ve ente erhamür-râhimîn.', 'Başıma bir bela geldi; sen merhametlilerin en merhametlisisin.'],
  ['Hz. Yûnus’un Duası', [[21, 87, 15]], 'Lâ ilâhe illâ ente sübhâneke innî küntü minez-zâlimîn.', 'Senden başka ilâh yoktur, sen münezzehsin. Şüphesiz ben haksızlık edenlerden oldum.'],
  ['Rabbiğfir Verham', [[23, 118, 2]], 'Rabbiğfir verham ve ente hayrur-râhimîn.', 'Rabbim, bağışla ve merhamet et! Sen merhametlilerin en iyisisin.'],
  ['Aile İçin Dua', [[25, 74, 3]], 'Rabbenâ heb lenâ min ezvâcinâ ve zürriyyâtinâ kurrate a‘yünin vec‘alnâ lil-müttekîne imâmâ.', 'Ey Rabbimiz! Bize gözümüzü aydınlatacak eşler ve zürriyetler bağışla ve bizi takva sahiplerine önder kıl.'],
  ['Hayır ve Rızık İçin', [[28, 24, 8]], 'Rabbi innî limâ enzelte ileyye min hayrin fakîr.', 'Rabbim! Bana indireceğin her hayra muhtacım.'],
  ['Yolculuk Duası', [[43, 13, 12], [43, 14, 1]], 'Sübhânellezî sahhara lenâ hâzâ ve mâ künnâ lehû mukrinîn, ve innâ ilâ rabbinâ le-munkalibûn.', 'Bunu bizim hizmetimize veren Allah’ın şanı yücedir; yoksa biz buna güç yetiremezdik. Şüphesiz biz Rabbimize döneceğiz.'],
];

// Günlük dualar (hadislerden): [ad, arapça, okunuş, anlam, kaynak]
const GUN = [
  ['Yemeğe Başlarken', 'بِسْمِ اللَّهِ وَعَلَى بَرَكَةِ اللَّهِ', 'Bismillâhi ve alâ bereketillâh.', 'Allah’ın adıyla ve Allah’ın bereketiyle.', 'Yemeğe besmele ile başlamak sünnettir (Buhârî, Et‘ime 2).'],
  ['Yemekten Sonra', 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِينَ', 'Elhamdü lillâhillezî et‘amenâ ve sekânâ ve cealenâ müslimîn.', 'Bizi yediren, içiren ve Müslüman kılan Allah’a hamdolsun.', 'Ebû Dâvûd, Et‘ime 52; Tirmizî, Daavât 56'],
  ['Evden Çıkarken', 'بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', 'Bismillâhi tevekkeltü alallâh, lâ havle ve lâ kuvvete illâ billâh.', 'Allah’ın adıyla; Allah’a dayandım. Güç ve kuvvet ancak Allah’tandır.', 'Ebû Dâvûd, Edeb 103; Tirmizî, Daavât 34'],
  ['Yatarken', 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا', 'Bismikellâhümme emûtü ve ahyâ.', 'Allah’ım! Senin adınla ölür, senin adınla dirilirim.', 'Buhârî, Daavât 7'],
  ['Uyanınca', 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ', 'Elhamdü lillâhillezî ahyânâ ba‘de mâ emâtenâ ve ileyhin-nüşûr.', 'Bizi öldürdükten (uyuttuktan) sonra dirilten Allah’a hamdolsun. Dönüş O’nadır.', 'Buhârî, Daavât 7'],
  ['Sabah ve Akşam (3 kez)', 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ', 'Bismillâhillezî lâ yedurru measmihî şey’ün fil-ardı ve lâ fis-semâi ve hüves-semîul-alîm.', 'Adıyla birlikte yerde ve gökte hiçbir şeyin zarar veremeyeceği Allah’ın adıyla. O her şeyi işitir, her şeyi bilir.', 'Ebû Dâvûd, Edeb 101; Tirmizî, Daavât 13'],
  ['Seyyidü’l-İstiğfâr', 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ خَلَقْتَنِي وَأَنَا عَبْدُكَ وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ', 'Allâhümme ente rabbî lâ ilâhe illâ ente, halaktenî ve ene abdük, ve ene alâ ahdike ve va‘dike mesteta‘tü, eûzü bike min şerri mâ sana‘tü, ebûü leke bi-ni‘metike aleyye ve ebûü bi-zenbî, fağfir lî fe-innehû lâ yağfiruz-zünûbe illâ ente.', 'Allah’ım! Sen benim Rabbimsin; senden başka ilâh yoktur. Beni sen yarattın, ben senin kulunum. Gücüm yettiğince sana verdiğim söz ve ahid üzereyim. Yaptıklarımın kötülüğünden sana sığınırım. Bana verdiğin nimetleri ve günahlarımı itiraf ederim. Beni bağışla; çünkü günahları ancak sen bağışlarsın.', 'Buhârî, Daavât 2'],
  ['İstiğfar', 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ', 'Estağfirullâhe ve etûbü ileyh.', 'Allah’tan bağışlanma diler ve O’na tövbe ederim.', 'Buhârî, Daavât 3'],
  ['Sıkıntı Anında', 'لَا إِلَهَ إِلَّا اللَّهُ الْعَظِيمُ الْحَلِيمُ لَا إِلَهَ إِلَّا اللَّهُ رَبُّ الْعَرْشِ الْعَظِيمِ لَا إِلَهَ إِلَّا اللَّهُ رَبُّ السَّمَاوَاتِ وَرَبُّ الْأَرْضِ وَرَبُّ الْعَرْشِ الْكَرِيمِ', 'Lâ ilâhe illallâhül-azîmül-halîm, lâ ilâhe illallâhu rabbül-arşil-azîm, lâ ilâhe illallâhu rabbüs-semâvâti ve rabbül-ardı ve rabbül-arşil-kerîm.', 'Azîm ve Halîm olan Allah’tan başka ilâh yoktur. Büyük Arş’ın Rabbi Allah’tan başka ilâh yoktur. Göklerin Rabbi, yerin Rabbi ve şerefli Arş’ın Rabbi Allah’tan başka ilâh yoktur.', 'Buhârî, Daavât 27; Müslim, Zikir 83'],
  ['Hasta Ziyaretinde', 'اللَّهُمَّ رَبَّ النَّاسِ أَذْهِبِ الْبَأْسَ اشْفِ أَنْتَ الشَّافِي لَا شِفَاءَ إِلَّا شِفَاؤُكَ شِفَاءً لَا يُغَادِرُ سَقَمًا', 'Allâhümme rabben-nâs, ezhibil-be’s, işfi enteş-şâfî, lâ şifâe illâ şifâük, şifâen lâ yüğâdiru sekamâ.', 'Ey insanların Rabbi olan Allah’ım! Sıkıntıyı gider, şifa ver; şifa veren sensin. Senin şifandan başka şifa yoktur. Hiçbir hastalık bırakmayan bir şifa ver.', 'Buhârî, Merdâ 20; Müslim, Selâm 46'],
  ['Abdestten Sonra', 'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ', 'Eşhedü en lâ ilâhe illallâhu vahdehû lâ şerîke leh, ve eşhedü enne Muhammeden abdühû ve rasûlüh.', 'Şahitlik ederim ki Allah’tan başka ilâh yoktur; O tektir, ortağı yoktur. Yine şahitlik ederim ki Muhammed O’nun kulu ve elçisidir.', 'Müslim, Tahâret 17'],
  ['İftar Duası', 'اللَّهُمَّ لَكَ صُمْتُ وَعَلَى رِزْقِكَ أَفْطَرْتُ', 'Allâhümme leke sumtü ve alâ rızkıke eftartü.', 'Allah’ım! Senin için oruç tuttum ve senin rızkınla orucumu açtım.', 'Ebû Dâvûd, Savm 22'],
  ['Üç Aylar Duası', 'اللَّهُمَّ بَارِكْ لَنَا فِي رَجَبٍ وَشَعْبَانَ وَبَلِّغْنَا رَمَضَانَ', 'Allâhümme bârik lenâ fî Recebe ve Şa‘bân, ve belliğnâ Ramazân.', 'Allah’ım! Recep ve Şaban’ı bizim için bereketli kıl ve bizi Ramazan’a ulaştır.', 'Ahmed b. Hanbel, Müsned 1/259 (senedi zayıf kabul edilir)'],
  ['Aynaya Bakarken', 'اللَّهُمَّ كَمَا حَسَّنْتَ خَلْقِي فَحَسِّنْ خُلُقِي', 'Allâhümme kemâ hassente halkî fe-hassin hulukî.', 'Allah’ım! Yaratılışımı güzel kıldığın gibi ahlakımı da güzelleştir.', 'Ahmed b. Hanbel, Müsned 1/403'],
  ['Yağmur Yağarken', 'اللَّهُمَّ صَيِّبًا نَافِعًا', 'Allâhümme sayyiben nâfiâ.', 'Allah’ım! Faydalı bir yağmur eyle.', 'Buhârî, İstiskâ 23'],
  ['Kabir Ziyaretinde', 'السَّلَامُ عَلَيْكُمْ أَهْلَ الدِّيَارِ مِنَ الْمُؤْمِنِينَ وَالْمُسْلِمِينَ وَإِنَّا إِنْ شَاءَ اللَّهُ بِكُمْ لَلَاحِقُونَ نَسْأَلُ اللَّهَ لَنَا وَلَكُمُ الْعَافِيَةَ', 'Esselâmü aleyküm ehled-diyâr minel-mü’minîne vel-müslimîn, ve innâ inşâallâhu biküm lelâhikûn, nes’elüllâhe lenâ ve lekümül-âfiye.', 'Ey bu diyarın mümin ve Müslüman sakinleri, size selam olsun! İnşallah biz de size katılacağız. Allah’tan bizim ve sizin için esenlik dileriz.', 'Müslim, Cenâiz 104'],
];

(async () => {
  const cache = {};
  const ayah = async (c, v) => { const k = c + ':' + v; if (cache[k]) return cache[k]; let j; for (let t = 0; t < 6; t++) { try { j = await (await fetch(`https://api.alquran.cloud/v1/ayah/${k}/editions/quran-uthmani,tr.yazir`)).json() } catch (e) { j = null } if (j && j.data) break; await new Promise(r => setTimeout(r, 2000)) } if (!j || !j.data) throw new Error('ayet yok ' + k); return cache[k] = { ar: j.data[0].text, tr: j.data[1].text } };
  const fixParen = s => { const o = (s.match(/\(/g) || []).length, c = (s.match(/\)/g) || []).length; return o > c ? s.replace(/([.!?]?)$/, ')$1') : s };
  const out = [];
  for (const [n, c, a, b, ok] of SURE) {
    const vs = [], ms = [];
    for (let v = a; v <= b; v++) { const x = await ayah(c, v); let w = words(x.ar); if (v === 1 && c !== 1 && c !== 9 && /^بِسْمِ/.test(w[0])) w = w.slice(4); vs.push({ k: c + ':' + v, n: w.length, w: w.map((t, i) => [i + 1, t]) }); ms.push(fixParen(x.tr.trim())) }
    if (ok.length !== vs.length) throw new Error('okunuş sayısı: ' + n);
    out.push({ n, c: 'Dua Sureleri', v: vs, o: ok, m: ms.join(' '), k: c === 2 ? `Bakara ${a}${b > a ? '-' + b : ''}` : `${c}. sure`, q: [c, a, 0, c, b, 0] });
  }
  for (const [n, parts, ok, m] of KDUA) {
    const vs = [], ms = [];
    for (const [c, v, from, to] of parts) {
      const x = await ayah(c, v), w = words(x.ar);
      const f = typeof from === 'number' ? from : w.findIndex(t => t.startsWith(from)) + 1;
      if (f < 1) throw new Error('başlangıç bulunamadı ' + n);
      const e = to || w.length;
      vs.push({ k: c + ':' + v, n: w.length, w: w.slice(f - 1, e).map((t, i) => [f + i, t]) }); ms.push(x.tr.trim());
    }
    const p0 = parts[0], pl = parts[parts.length - 1], f0 = vs[0].w[0][0], el = vs[vs.length - 1].w[vs[vs.length - 1].w.length - 1][0];
    out.push({ n, c: 'Kur’an’dan Dualar', v: vs, o: ok, m: m || ms.join(' '), k: parts.map(([c, v]) => c + ':' + v).join(', '), q: [p0[0], p0[1], f0 === 1 ? 0 : f0, pl[0], pl[1], el === vs[vs.length - 1].n ? 0 : el] });
    console.log(n, '|', vs.map(x => x.w.map(y => y[1]).join(' ')).join(' / '));
  }
  for (const [n, ar, o, m, k] of GUN) out.push({ n, c: 'Günlük Dualar', ar, o, m, k });
  const head = '/* Otomatik üretildi: scripts/gen-dualar.js. Arapça: Tanzil Uthmani; meal: Elmalılı Hamdi Yazır. Elle düzenlemeyin. */\n';
  fs.writeFileSync(path.join(__dirname, '..', 'js', 'dualar-data.js'), head + 'const DUAS=' + JSON.stringify(out) + ';\n');
  console.log('yazıldı:', out.length, 'dua');
})().catch(e => { console.error(e); process.exit(1) });
