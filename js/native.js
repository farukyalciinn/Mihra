/* ---- Uygulama (Capacitor, iOS ve Android): bildirimleri telefona önceden zamanlar; uygulama kapalıyken de gelir ---- */
const NATIVE=!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform());
const LN=NATIVE?Capacitor.Plugins.LocalNotifications:null;
const IOSN=NATIVE&&Capacitor.getPlatform&&Capacitor.getPlatform()==='ios';
const GEO=NATIVE?Capacitor.Plugins.Geolocation:null; // yerel konum: izin bir kez verilir, her açılışta sorulmaz
const PLAN_DAYS=IOSN?5:7; // her açılışta yeniden kurulur; iOS en fazla 64 bekleyen bildirim tutar
// Bildirim sesleri (ezan 15 sn, diğerleri 12 sn) (res/raw ve iOS paketinde aynı adla). Android kanal sesi sonradan değişmediği için yeni kanallar.
const NSF={ezan:'ezan_kisa.wav',melodi:'bildirim_melodi.wav',klasik:'bildirim_klasik.wav',sessiz:'bildirim_sessiz.wav'};
if(LN&&!IOSN){['vakit','vakit_ezan','vakit_sessiz','gunluk','m12_ezan'].forEach(id=>LN.deleteChannel({id}).catch(()=>{}));
[['ezan','Namaz vakitleri (ezan)','Vakit girdiğinde ezanın ilk 15 saniyesi okunur'],['melodi','Bildirimler (melodi)','Melodi sesiyle bildirim'],['klasik','Bildirimler (klasik)','Klasik zil sesiyle bildirim']].forEach(([k,n,d])=>LN.createChannel({id:chid(k),name:n,description:d,importance:5,visibility:1,vibration:true,sound:NSF[k]}).catch(()=>{}));
LN.createChannel({id:'m12_sessiz',name:'Bildirimler (sessiz)',description:'Sessiz bildirim',importance:2,visibility:1}).catch(()=>{})}
// Ses seçimi: ezan yalnız vakit girdiğinde; hatırlatma ve günlük içerikte melodi
const nsk=vakit=>S.np.sound==='ezan'?(vakit&&!S.np.before?'ezan':'melodi'):(NSF[S.np.sound]?S.np.sound:'melodi');
const chid=k=>k==='ezan'?'m15_ezan':'m12_'+k;
const nso=vakit=>{const k=nsk(vakit);return {channelId:chid(k),sound:NSF[k]}};
let planT;function planNotes(){if(!LN)return;clearTimeout(planT);planT=setTimeout(doPlan,600)}
async function doPlan(){try{const p=await LN.checkPermissions();if(p.display!=='granted')return;
const pend=await LN.getPending();if(pend.notifications.length)await LN.cancel({notifications:pend.notifications.map(n=>({id:n.id}))});
if(!S.setup)return;const now=new Date(),list=[];
for(let i=0;i<PLAN_DAYS;i++){const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i),x=dayTimes(d);
if(x&&S.np.on)PR5.forEach(([a,b],j)=>{if(!S.np.list[a])return;const m=/(\d+):(\d+)/.exec(x.t[b]||'');if(!m)return;const at=new Date(d.getFullYear(),d.getMonth(),d.getDate(),+m[1],+m[2]-S.np.before);if(at<=now)return;const hm=m[1].padStart(2,'0')+':'+m[2];
list.push({id:i*10+j+1,title:'MİHRA · '+a,body:S.np.before?`${a} namazına ${S.np.before} dakika kaldı (${hm})`:`${a} vakti girdi (${hm})`,schedule:{at,allowWhileIdle:true},...nso(true)})});
const t=S.dn.time.split(':'),at=new Date(d.getFullYear(),d.getMonth(),d.getDate(),+t[0],+t[1]);
if(at>now)DN.forEach(([k],j)=>{if(!S.dn[k])return;const c=dailyContent(k,d);list.push({id:1000+i*10+j,title:c[0],body:c[1],largeBody:c[1],schedule:{at,allowWhileIdle:true},...nso(false)})});
if(at>now&&S.dn.gun)dgOn(d).forEach((e,j)=>{const c=dgNote(e);list.push({id:2000+i*10+j,title:c[0],body:c[1],schedule:{at,allowWhileIdle:true},...nso(false)})})}
// Destek bildirimleri: 09:00–22:30 arası 1,5 saatte bir bir ayet (iOS 64 bekleyen bildirim sınırına sığdığı kadar; her açılışta yenilenir)
// Metin soldan başlasın: her satırın başına görünmez soldan-sağa işareti (LRM); yoksa telefon tüm metni Arapçaya göre sağa yaslar
const dtx=a=>'‎'+a[0]+'\n‎'+a[1]+'\n‎'+a[2]+' · Sayfa '+a[3];
if(S.dn.destek){const cap=IOSN?64:300,vt=list.filter(n=>n.id<1000).map(n=>+n.schedule.at),ds=[];
for(let i=0;i<PLAN_DAYS;i++)for(let k=0;k<10;k++){const at=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i,9,k*90);if(at<=now||vt.some(t=>Math.abs(t-at)<20*6e4))continue;
const a=AYET[(Math.floor(+at/54e5))%AYET.length];ds.push({id:3000+i*10+k,title:'MİHRA',body:dtx(a),largeBody:dtx(a),schedule:{at,allowWhileIdle:true},...nso(false)})}
list.sort((p,q)=>p.schedule.at-q.schedule.at);list.push(...ds.slice(0,Math.max(0,cap-list.length)))}
if(list.length)await LN.schedule({notifications:list.slice(0,IOSN?64:list.length)})}catch(e){}}
// Bildirim izni + Android 12+ "Alarmlar ve hatırlatıcılar" izni (tam vaktinde gelmesi için)
async function nativePerm(){try{let p=await LN.checkPermissions();if(p.display!=='granted')p=await LN.requestPermissions();
U.nperm=p.display;if(p.display!=='granted'){R();toast('Bildirim izni kapalı. '+setPath('Bildirimler')+' bölümünden açabilirsin.');return}
// "Alarmlar ve hatırlatıcılar" yalnız Android'de var; iOS'ta bu çağrı hata verir
if(!IOSN&&LN.checkExactNotificationSetting){try{const ex=await LN.checkExactNotificationSetting();if(ex.exact_alarm!=='granted'&&confirm('Bildirimlerin tam vaktinde gelmesi için “Alarmlar ve hatırlatıcılar” iznini açman gerekiyor. Ayarlara gidilsin mi?'))await LN.changeExactNotificationSetting()}catch(e){}}
planNotes();R();toast('Bildirimler açık. Vakitler uygulama kapalıyken de bildirilecek.')}catch(e){toast('Bildirim izni istenemedi. '+setPath('Bildirimler')+' bölümünden açabilirsin.')}}
// Tüm verilerimi sil: telefona kurulmuş bildirimleri ve widget'taki vakitleri de temizle
async function wipeNative(){try{if(LN){const p=await LN.getPending();if(p.notifications.length)await LN.cancel({notifications:p.notifications.map(x=>({id:x.id}))})}}catch(e){}try{if(typeof WG!=='undefined'&&WG)await WG.setData({data:'{}'})}catch(e){}try{if(typeof WP!=='undefined'&&WP)await WP.stop()}catch(e){}}
/* ---- İzin durumu: kurulum ve Ayarlar ekranlarında gösterilir ---- */
const setPath=k=>(IOSN?'iPhone Ayarlar › MİHRA › ':'Telefon Ayarlar › Uygulamalar › MİHRA › ')+k;
async function permCheck(){if(!NATIVE)return;try{const n=LN?(await LN.checkPermissions()).display:'',g=GEO?(await GEO.checkPermissions()).location:'';if(n!==U.nperm||g!==U.gperm){U.nperm=n;U.gperm=g;if(U.stage>0)R()}}catch(e){}}
const openAppSet=()=>{if(IOSN)location.href='app-settings:';else toast(setPath('İzinler')+' bölümünden açabilirsin.')};
function permLine(k){if(!NATIVE)return '';const st=k==='n'?U.nperm:U.gperm,nm=k==='n'?'Bildirim izni':'Konum izni';
if(st==='granted')return `<p class="sm" style="color:#7BE0A4">✓ ${nm} açık</p>`;
if(st==='denied')return `<p class="sm" style="color:var(--gold)">${nm} kapalı. ${setPath(k==='n'?'Bildirimler':'Konum')}${IOSN&&k!=='n'?' › “Uygulamayı Kullanırken”':''} ile açabilirsin.</p>`+B('⚙ Telefon ayarlarını aç','appset',0,1);return ''}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)permCheck()});
// Bildirim ayarı değişince ya da uygulama öne gelince planı yenile
if(LN){document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(t&&['np_on','np_pr','np_snd','dn_tog','finish'].includes(t.dataset.a))planNotes()});
document.addEventListener('input',e=>{if(e.target.id==='before'||e.target.id==='dtime')planNotes()});
document.addEventListener('change',e=>{if(e.target.id==='before'||e.target.id==='dtime')planNotes()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)planNotes()})}

/* ---- Android: duvar kağıdını sözle birlikte kendiliğinden değiştir ----
   Her söz için seçilen zemin ve renkle bir resim hazırlanıp telefona kaydedilir;
   değişimi uygulama kapalıyken de telefon yapar (WallpaperScheduler.java). */
const WP=NATIVE&&!IOSN?Capacitor.Plugins.MihraWallpaper:null;
if(NATIVE&&S.wp.style&&S.wp.style!=='foto')U.wst=S.wp.style;
const wallAutoHTML=()=>`<div class="sl">Otomatik duvar kağıdı</div>`+chk('Duvar kağıdımı otomatik değiştir',S.wp.auto,'wauto')+(S.wp.auto?`<div class="sl">Nereye</div>`+[['both','Kilit ve ana ekran'],['lock','Sadece kilit ekranı'],['home','Sadece ana ekran']].map(([k,l])=>rad(l,(S.wp.target||'both')===k,'wtarget',k)).join(''):'')+`<p class="sm mint">Seçtiğin zemin ve renkle hazırlanan duvar kağıdı, söz değiştikçe telefon tarafından yenilenir; MİHRA kapalıyken de çalışır.</p>`;
let wallT;function wallSync(){if(!WP)return;clearTimeout(wallT);wallT=setTimeout(wallApply,1200)}
async function wallApply(){try{if(!S.wp.auto){await WP.stop();return}
if(U.wst==='foto'&&!U.wimg){toast('Kendi duvar kağıdını yeniden seç.');return}
S.wp.style=U.wst;save();toast('Duvar kağıtları hazırlanıyor…');
const cv=document.createElement('canvas');await WP.clear();
for(let i=0;i<SOZ.length;i++){drawWall(cv,U.wst,SOZ[i]);await WP.saveImage({index:i,data:cv.toDataURL('image/jpeg',.9).split(',')[1]})}
await WP.start({count:SOZ.length,hours:S.wp.hours,target:S.wp.target||'both'});
toast(`Duvar kağıdı ayarlandı; her ${S.wp.hours} saatte bir kendiliğinden değişecek.`)}catch(e){toast('Duvar kağıdı ayarlanamadı.')}}
// Zemin, renk, sıklık veya fotoğraf değişince resimleri yeniden hazırla
if(WP){document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(t&&S.wp.auto&&['wst','wcol','whours'].includes(t.dataset.a))wallSync()});
document.addEventListener('change',e=>{if(S.wp.auto&&(e.target.id==='wcol'||e.target.id==='wimg'))wallSync()})}
