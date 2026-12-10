/* ---- Mezhep: Hanefî (varsayılan) / Şâfiî ----
   Hanefî içerik Diyanet İlmihali'ne dayanır (data.js). Şâfiî metinler, Şâfiî fıkhının bilinen hükümlerine göre
   MİHRA için yazılmıştır; Diyanet'in "Şâfiî İlmihali" ile karşılaştırılıp bir din görevlisine kontrol ettirilmelidir. */
const MZN={h:'Hanefî',s:'Şâfiî'};
const mz=()=>S.mz==='s'?'s':'h';
const MZNOTE=()=>mz()==='s'?'Şâfiî mezhebine göre hazırlanmış öğretici içeriktir (deneme; din görevlisi kontrolü sürüyor). Ayrıntıda müftülüğe veya bir din görevlisine danış.':'Hanefî mezhebine göre, Diyanet İlmihali esas alınarak hazırlanmış öğretici içeriktir.';
const mzHTML=()=>`<div class="opts">${[['h','Hanefî'],['s','Şâfiî']].map(([k,l])=>P(l,mz()===k,'mz',k)).join('')}</div><p class="sm mint">${mz()==='s'?'Namaz rehberi, rekâtlar ve abdest, gusül, namaz dersleri Şâfiî mezhebine göre gösterilir. Şâfiî içerik denemedir; bir din görevlisinin kontrolü sürüyor.':'Türkiye’de en yaygın mezheptir; bilmiyorsan Hanefî kalabilir. Namaz rehberi, rekâtlar ve dersler buna göre gösterilir.'} Kur’an, dualar, zikirler ve vakitler iki mezhepte aynıdır.</p>`;

// Şâfiî'ye özgü okunanlar
const XS={
vec:[`İftitah duası (Veccehtü)`,`وَجَّهْتُ وَجْهِيَ لِلَّذِي فَطَرَ السَّمَاوَاتِ وَالْأَرْضَ حَنِيفًا مُسْلِمًا وَمَا أَنَا مِنَ الْمُشْرِكِينَ، إِنَّ صَلَاتِي وَنُسُكِي وَمَحْيَايَ وَمَمَاتِي لِلَّهِ رَبِّ الْعَالَمِينَ، لَا شَرِيكَ لَهُ وَبِذَلِكَ أُمِرْتُ وَأَنَا مِنَ الْمُسْلِمِينَ`,`Veccehtü vechiye lillezî fataras-semâvâti vel-arda hanîfen müslimen ve mâ ene minel-müşrikîn. İnne salâtî ve nusukî ve mahyâye ve memâtî lillâhi rabbil-âlemîn. Lâ şerîke leh, ve bi-zâlike ümirtü ve ene minel-müslimîn.`,`Hanîf ve müslüman olarak yüzümü gökleri ve yeri yaratana çevirdim; ben müşriklerden değilim. Namazım, ibadetlerim, hayatım ve ölümüm âlemlerin Rabbi Allah içindir. O’nun ortağı yoktur. Bana böyle emredildi ve ben müslümanlardanım. (Müslim, Salâtü’l-müsâfirîn 201)`],
tah:[`Ettehiyyâtü (Şâfiî)`,`التَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلَّهِ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ`,`Ettehiyyâtü’l-mübârakâtü’s-salavâtü’t-tayyibâtü lillâh. Es-selâmü aleyke eyyühen-nebiyyü ve rahmetullâhi ve berakâtüh. Es-selâmü aleynâ ve alâ ibâdillâhis-sâlihîn. Eşhedü en lâ ilâhe illallâh, ve eşhedü enne Muhammeden rasûlullâh.`,`Bereketli selamlar, dualar ve güzel sözler Allah içindir. Ey Peygamber! Allah’ın selamı, rahmeti ve bereketi senin üzerine olsun. Selam bizim ve Allah’ın salih kulları üzerine olsun. Şahitlik ederim ki Allah’tan başka ilah yoktur; yine şahitlik ederim ki Muhammed Allah’ın elçisidir. (Müslim, Salât 60)`],
kun:[`Kunut duası (Şâfiî)`,`اللَّهُمَّ اهْدِنِي فِيمَنْ هَدَيْتَ، وَعَافِنِي فِيمَنْ عَافَيْتَ، وَتَوَلَّنِي فِيمَنْ تَوَلَّيْتَ، وَبَارِكْ لِي فِيمَا أَعْطَيْتَ، وَقِنِي شَرَّ مَا قَضَيْتَ، فَإِنَّكَ تَقْضِي وَلَا يُقْضَى عَلَيْكَ، وَإِنَّهُ لَا يَذِلُّ مَنْ وَالَيْتَ، تَبَارَكْتَ رَبَّنَا وَتَعَالَيْتَ`,`Allâhümmehdinî fîmen hedeyt, ve âfinî fîmen âfeyt, ve tevellenî fîmen tevelleyt, ve bârik lî fîmâ a‘tayt, ve kınî şerra mâ kadayt, fe inneke takdî ve lâ yukdâ aleyk, ve innehû lâ yezillü men vâleyt, tebârakte rabbenâ ve teâleyt.`,`Allah’ım! Hidayet verdiklerinle birlikte beni de hidayete erdir; âfiyet verdiklerinle birlikte bana da âfiyet ver; dost edindiklerinle birlikte beni de dost edin; verdiklerini bana bereketli kıl; takdir ettiğin şeyin kötülüğünden beni koru. Hükmeden sensin, sana hükmedilmez. Dost edindiğin kimse zelil olmaz. Rabbimiz, sen yücesin ve her şeyin üstündesin. (Ebû Dâvûd, Vitir 5; Tirmizî, Vitir 9)`]};

// Rekât tablosu: Şâfiî'de sünnetler ikişer kılınır, vitir sünnettir
const rk=name=>(RK[name]||[]).map(p=>mz()!=='s'?p:p[2]==='vitir'?['Vitir (sünnet)',p[1],p[2]]:p[2]==='sunnet'&&p[1]===4?[p[0]+' (2+2)',p[1],p[2]]:p);

// Şâfiî namaz adımları. Sünnetler 2 rekât olarak anlatılır; vitir 2+1 kılınır.
function genStepsS(kind,n,mode){const im=mode==='imam'&&kind!=='sunnet',L=[],add=(t,d,x)=>L.push({t,d,x:x||[]});
const unit=(k,c,first,last,o=0)=>{const lb={sunnet:'sünnet',farz:'farz',vitir:'vitir'}[kind];
add(first?'Niyet ve İftitah Tekbiri':'Yeniden Niyet ve Tekbir',`Kıbleye dönülür. ${im?'İmama uyarak ':''}${kind==='vitir'?(c===1?'bir rekât vitir':'iki rekât vitir'):(kind==='sunnet'&&n===4?'iki rekât sünnet':n+' rekât '+lb)} namazına, “Allâhü ekber” derken kalben niyet edilir (niyet bu anda kalpte bulunmalıdır). Eller omuz hizasına kaldırılır, sonra sağ el sol elin üzerine konarak göğsün altı ile göbeğin üstü arasında bağlanır.`,[X.tek]);
for(let r=1;r<=c;r++){const full=r<=2||k!=='farz',R=r+o;
if(r===1)add(R+'. Rekât · İftitah Duası','İftitah duası gizlice okunur. Veccehtü okunması sünnettir; Sübhâneke de okunabilir.',[XS.vec,X.sub]);
if(im)add(R+'. Rekât · Kıraat','İmamın arkasında da her rekâtta Fâtiha okunur: imam sesli okuyorsa onun Fâtiha’sı bittikten sonra gizlice okunur. Sure okunmaz, imam dinlenir.',[X.fat]);
else add(R+'. Rekât · Kıraat',(r===1?'Eûzü gizlice çekilir. ':'')+'Fâtiha besmele ile okunur; besmele Fâtiha’nın bir âyetidir. '+(full?'Ardından bir sure veya birkaç âyet okunur (sünnettir).':'Yalnızca Fâtiha okunur.'),[r===1?X.euzu:X.bes,X.bes,X.fat].slice(r===1?0:1).concat(full?[X.ihl]:[]));
add(R+'. Rekât · Rükû ve Doğrulma','Eller omuz hizasına kaldırılıp “Allâhü ekber” diyerek rükûya eğilinir, bir süre hareketsiz durulur (tuma’nîne farzdır) ve üç defa rükû tesbihi okunur. Eller yine kaldırılarak “Semiallâhü limen hamideh” denip doğrulunur, ardından “Rabbenâ lekel-hamd” denir.',[X.ruku,X.semi,X.rab]);
if(k==='farz'&&c===2&&r===2)add('2. Rekât · Sabah Kunutu','Sabah namazının farzında, ikinci rekâtta rükûdan doğrulduktan sonra eller göğüs hizasında açılarak kunut duası okunur, ardından secdeye gidilir. Şâfiî mezhebinde bu kunut sünnettir; unutulursa sehiv secdesi yapılır.',[XS.kun]);
if(k==='vitir'&&c===1)add('Vitir Kunutu','Ramazan ayının ikinci yarısında, vitrin son rekâtında rükûdan doğrulduktan sonra kunut duası okunur. Yılın diğer günlerinde okunmaz.',[XS.kun]);
add(R+'. Rekât · Secdeler','“Allâhü ekber” diyerek secdeye gidilir ve üç defa secde tesbihi okunur. Tekbirle oturulur, kısa bir süre hareketsiz kalınır, aynı şekilde ikinci secde yapılır.',[X.secde]);
if(r===c)add('Son Oturuş','Teşehhüd (Ettehiyyâtü) okunur, ardından Peygamberimize salavat getirilir; ikisi de farzdır (rükündür). Sonra dualar okunur.',[XS.tah,X.salli,X.barik,X.ra1]);
else if(r===2)add('İlk Oturuş','Oturulur; teşehhüd (Ettehiyyâtü) ve kısa salavat (Allâhümme salli alâ Muhammed) okunur. Ardından “Allâhü ekber” denip eller kaldırılarak ayağa kalkılır.',[XS.tah,X.salli])}
add(last?'Selam':'Selam (ara)','Önce sağa, sonra sola selam verilir. İlk selam farzdır, ikincisi sünnettir.'+(last?'':' Ardından namazın devamı ayrı bir namaz olarak kılınır.'),[X.sel])};
if(kind==='vitir'){unit('vitir',2,1,0);unit('vitir',1,0,1,2)}
else if(kind==='sunnet'&&n===4){unit('sunnet',2,1,0);unit('sunnet',2,0,1,2)}
else unit(kind,n,1,1);return L}

// Ders metinleri (Şâfiî): ad → adımlar; Hanefî derslerin yerine geçer
const MZL={
'Abdest Nasıl Alınır?':{intro:'Abdest, belirli organların yıkanması ve mesh edilmesiyle yapılan ibadet temizliğidir (Şâfiî mezhebine göre).',steps:[
{title:'Farzlar',body:'Şâfiî mezhebine göre abdestin altı farzı vardır: 1) Yüzü yıkamaya başlarken niyet etmek, 2) Yüzü yıkamak, 3) Kolları dirseklerle birlikte yıkamak, 4) Başın bir kısmını mesh etmek, 5) Ayakları topuklarla birlikte yıkamak, 6) Bu sıraya uymak (tertip).',note:'Niyet ve tertip Şâfiî’de farz, Hanefî’de sünnettir.'},
{title:'Eller, ağız ve burun',body:'Besmele ile başlanır, eller bileklere kadar yıkanır; ağza ve buruna üçer defa su verilir.',note:'Bunlar sünnettir.'},
{title:'Yüz ve kollar',body:'Yüz yıkanmaya başlanırken kalben niyet edilir ve yüzün tamamı yıkanır. Sonra önce sağ, sonra sol kol dirseklerle birlikte yıkanır.',note:'Niyet, yüzün ilk yıkandığı anda kalpte bulunmalıdır.'},
{title:'Mesh ve ayaklar',body:'Başın bir kısmı (birkaç kıl bile olsa) mesh edilir; tamamını mesh etmek sünnettir. Kulaklar yeni su ile mesh edilir. Ayaklar topuklarla birlikte yıkanır.',note:'Organlar sırasıyla yıkanmalıdır; sıra bozulursa abdest geçerli olmaz.'}]},
'Gusül Abdesti':{intro:'Gusül bütün bedenin dinen gerekli şekilde yıkanmasıdır (Şâfiî mezhebine göre).',steps:[
{title:'Guslün farzları',body:'Şâfiî mezhebine göre guslün iki farzı vardır: niyet etmek ve saçlar dahil bütün bedeni yıkamak.',note:'Ağza ve buruna su vermek Şâfiî’de sünnet, Hanefî’de farzdır.'},
{title:'Hazırlık',body:'Besmele çekilir, eller yıkanır, kirli bölgeler temizlenir ve namaz abdesti gibi abdest alınır.',note:'Bunlar sünnettir.'},
{title:'Bütün beden',body:'Bedene ilk su dökülürken kalben niyet edilir. Baştan başlanarak önce sağ, sonra sol taraf olmak üzere bütün beden yıkanır.',note:'Suyun deriye ve saç diplerine ulaşmasını engelleyen şeyler giderilmelidir.'}]},
'Abdesti Bozan Şeyler':{intro:'Abdesti bozan hâlleri bilmek, namazın geçerliliği için önemlidir (Şâfiî mezhebine göre).',steps:[
{title:'Abdesti bozanlar',body:'Ön veya arka yoldan herhangi bir şeyin çıkması (meni çıkması ise gusül gerektirir); oturağı yere sağlam yerleşmemiş şekilde uyumak; bayılmak veya aklın gitmesi; mahremi olmayan karşı cinsle, arada engel olmadan tenin tene değmesi; avret yerine (ön veya arka) avuç içi veya parmakların iç yüzüyle dokunmak abdesti bozar.',note:'Kadına dokunma ve avret yerine dokunma konusunda Hanefî mezhebi farklı görüştedir.'},
{title:'Abdesti bozmayanlar',body:'Vücuttan kan veya irin akması, kusmak, namazda kahkaha ile gülmek, oturağı sağlam yerleşmiş şekilde uyumak; anne, kız kardeş gibi mahrem akrabaya dokunmak; saç, diş veya tırnağa dokunmak abdesti bozmaz.',note:'Kan akması ve kusma konusunda Hanefî mezhebi farklı görüştedir.'},
{title:'Şüphe hâli',body:'Abdestli olduğundan emin olan kişi, abdestinin bozulduğundan şüphe ederse abdestli sayılır. Abdestsiz olduğundan emin olan kişi, abdest aldığından şüphe ederse abdestsiz sayılır.',note:'Bu konuda mezhepler aynı görüştedir.'}]},
'Namazın Şartları ve Farzları':{intro:'Namaz, şartları ve rükünleri yerine getirilince geçerli olur (Şâfiî mezhebine göre).',steps:[
{title:'Namazın şartları',body:'Abdestli olmak (gerekiyorsa gusül), beden, elbise ve namaz yerinin temiz olması, avret yerlerinin örtülmesi, kıbleye yönelmek, vaktin girdiğini bilmek.',note:'Niyet Şâfiî’de şart değil, namazın rüknüdür.'},
{title:'Namazın rükünleri',body:'1) Niyet, 2) İftitah tekbiri, 3) Gücü yetenin ayakta durması, 4) Her rekâtta Fâtiha okumak, 5) Rükû, 6) Rükûdan doğrulmak, 7) İki secde, 8) İki secde arasında oturmak, 9) Bu hareketlerde kısa bir süre hareketsiz durmak (tuma’nîne), 10) Son oturuş, 11) Son oturuşta teşehhüd, 12) Peygamberimize salavat, 13) İlk selam, 14) Bunları sırasıyla yapmak (tertip).',note:'Rükünlerden biri terk edilirse namaz geçerli olmaz. Bazı kitaplar tuma’nîneyi ayrı saymaz; sayı bu yüzden 13 de olabilir.'},
{title:'Sünnetler (ab‘âd)',body:'Şâfiî mezhebinde “vacip” ayrı bir derece değildir. İlk oturuş ve teşehhüdü, sabah namazındaki kunut gibi bazı önemli sünnetler (ab‘âd) unutulursa sehiv secdesi yapılır. Fâtiha’dan sonra sure okumak sünnettir.',note:'Hanefî’de vacip olan bazı hükümler Şâfiî’de sünnettir.'}]},
'Sabah Namazı':{intro:'İki rekât sünnet ve iki rekât farz.',steps:[
{title:'Hazırlık',body:'Abdest, vakit, kıble ve örtünme kontrol edilir.',note:'Namazın şartları yerine getirilir.'},
{title:'Sünnet',body:'İki rekât sünnet kılınır, son oturuş ve selamla tamamlanır.',note:'Sabahın sünneti, en kuvvetli sünnetlerdendir.'},
{title:'Farz ve kunut',body:'İki rekât farz kılınır. İkinci rekâtta rükûdan doğrulduktan sonra eller açılarak kunut duası (Allâhümmehdinî…) okunur, sonra secdeye gidilir.',note:'Şâfiî mezhebinde sabah kunutu sünnettir; unutulursa sehiv secdesi yapılır.'}]},
'Yatsı ve Vitir':{intro:'İki ilk sünnet, dört farz, iki son sünnet ve vitir (Şâfiî mezhebine göre).',steps:[
{title:'Yatsı',body:'Sünnetler ikişer rekât, farz dört rekât olarak kılınır.',note:'Farzdan sonraki iki rekât müekked sünnettir.'},
{title:'Vitir',body:'Şâfiî mezhebine göre vitir sünnet-i müekkededir; en az bir, en çok on bir rekâttır. Çoğunlukla üç rekât kılınır: iki rekâtta selam verilir, ardından bir rekât ayrıca kılınır.',note:'Hanefî mezhebinde vitir vaciptir ve üç rekât tek selamla kılınır.'},
{title:'Kunut',body:'Vitirde kunut, Ramazan ayının ikinci yarısında son rekâtta rükûdan doğrulduktan sonra okunur.',note:'Yılın diğer günlerinde vitirde kunut okunmaz.'}]},
'Sehiv Secdesi':{intro:'Namazda bazı sünnetler unutulduğunda veya rekât sayısında şüphe edildiğinde sehiv secdesi yapılır (Şâfiî mezhebine göre).',steps:[
{title:'Ne zaman gerekir?',body:'İlk oturuş ve teşehhüdü, sabah namazındaki kunutu unutmak; kılınan rekât sayısında şüphe etmek (az olan esas alınır ve tamamlanır); unutarak namazı bozmayacak bir fazlalık yapmak sehiv secdesini gerektirir. Bir rükün terk edilirse önce o rükün yerine getirilir; sehiv secdesi tek başına yetmez.',note:'Şâfiî’de sehiv secdesi sünnettir.'},
{title:'Nasıl yapılır?',body:'Son oturuşta teşehhüd, salavat ve dualar okunduktan sonra, selam vermeden önce “Allâhü ekber” diyerek iki secde yapılır. Sonra oturulup selam verilir.',note:'Hanefî’de ise sağa selam verildikten sonra yapılır.'}]},
'Namazı Bozan Şeyler':{intro:'Namazdaki bazı davranışlar namazı bozar ve namazın baştan kılınmasını gerektirir (Şâfiî mezhebine göre).',steps:[
{title:'Namazı bozanlar',body:'Bilerek konuşmak (iki harf bile olsa), yemek veya içmek, harf çıkacak şekilde gülmek, abdestin bozulması, göğsün kıbleden çevrilmesi, arka arkaya üç büyük hareket yapmak, avret yerinin açılıp hemen örtülmemesi, bir rüknü bilerek terk etmek.',note:'Unutarak birkaç kelime konuşmak namazı bozmaz.'},
{title:'Namazı bozmayanlar',body:'Kendiliğinden gelen öksürük, aksırık veya esneme, küçük ve az hareketler namazı bozmaz.',note:'Ayrıntıda din görevlisine danış.'}]},
'Teyemmüm':{intro:'Su bulunmadığında veya geçerli mazeretle kullanılamadığında yapılan temizlik (Şâfiî mezhebine göre).',steps:[
{title:'Şartlar',body:'Su bulunmaması veya hastalık gibi suyun kullanılmasını engelleyen geçerli bir mazeret olmalı, namaz vakti girmiş olmalıdır.',note:'Su varken sırf kolaylık için yapılmaz.'},
{title:'Niyet ve yüz',body:'Tozu olan temiz toprağa eller vurulur; yüz mesh edilirken namazın kılınabilmesi için kalben niyet edilir.',note:'Şâfiî’de teyemmüm yalnızca tozu olan temiz toprakla yapılır.'},
{title:'Kollar',body:'Eller tekrar toprağa vurularak kollar dirseklerle birlikte mesh edilir.',note:'Her farz namaz için ayrı teyemmüm gerekir.'}]}};
const mzLesson=l=>mz()==='s'&&MZL[l.name]?Object.assign({},l,MZL[l.name]):l;
const LS=()=>D.lessons.map(mzLesson);
