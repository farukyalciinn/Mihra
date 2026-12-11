/* ---- Bildirim altyapısı ---- */
const doy=(t=new Date())=>Math.floor((t-new Date(t.getFullYear(),0,0))/864e5);
function dailyContent(k,dt){const d=doy(dt);if(k==='ayet'){const a=AYET[d%AYET.length];return ['Günün Ayeti',a[1]+' ('+a[2]+')']}if(k==='hadis'){const h=HADIS[d%HADIS.length];return ['Günün Hadisi',h[0]+' ('+h[1]+')']}if(k==='esma'){const e=ESMA[d%ESMA.length];return ['Esmaül Hüsna',e[1]+' — '+e[2]]}const L=DUA.filter(x=>x.c!=='Dua Sureleri'&&!x.x),u=L[d%L.length];return ['Günün Duası',u.n+': '+u.m]}
/* Sesler (bildirimde de aynı dosyalar çalar):
   Ezan: Wikimedia Commons, "Beautiful adhan.ogg" (Adam-synagda, CC0). Bildirimde ilk 15 sn; melodi ve klasik 12 sn.
   Melodi ve klasik: MİHRA için üretilmiş zil sesleri. */
const SF={ezan:'audio/ezan_kisa.wav',melodi:'audio/bildirim_melodi.wav',klasik:'audio/bildirim_klasik.wav'};
// Aynı anda tek ses: yeni ses başlarken öncekisi (ezan, melodi, tam ezan) durur
let EZ;function ezanStop(){if(EZ){EZ.onended=EZ.onerror=null;EZ.pause();EZ=null}if(U.ezp){U.ezp=0;R()}}
function sndPlay(src,full){ezanStop();if(typeof QP!=='undefined'&&QP.on)qStop();try{const a=EZ=new Audio(src);if(full)U.ezp=1;
const end=()=>{if(EZ===a)EZ=null;if(full&&U.ezp){U.ezp=0;R()}};a.onended=end;a.onerror=end;
const p=a.play();if(p&&p.catch)p.catch(()=>{end();if(full)toast('Ezan çalınamadı.')})}catch(e){}}
const ezanPlay=full=>sndPlay(full?'audio/ezan.mp3':SF.ezan,full);
function playSound(k){if(k==='sessiz'){ezanStop();return}sndPlay(SF[k]||SF.melodi)}
const VIB={kisa:[200],cift:[150,100,150],uzun:[700]};
const buzz=k=>{if(k&&VIB[k]&&navigator.vibrate)navigator.vibrate(VIB[k])};
// Android Chrome sayfadan new Notification() açmaya izin vermez; varsa service worker üzerinden göster
async function showNote(title,body){if(!('Notification' in window)||Notification.permission!=='granted')return false;
try{const r=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();if(r){await r.showNotification(title,{body,icon:'icons/icon-192.png',lang:'tr',tag:title});return true}}catch(e){}
try{new Notification(title,{body});return true}catch(e){return false}}
// Ezan yalnızca vakit girdiğinde çalar; hatırlatma ve günlük içerikte kısa melodi çalar
// Uygulamada bildirim izni varsa sesi telefonun kendi bildirimi çalar (uygulama açıkken de); burada yalnız yazı gösterilir
function fire(title,body,vakit){toast(title+' — '+body);if(NATIVE&&LN&&U.nperm==='granted')return;playSound(S.np.sound==='ezan'&&!(vakit&&!S.np.before)?'melodi':S.np.sound);buzz(S.np.vib);if(!NATIVE)showNote(title,body)}
const FIRED={};
function tick2(){const d=new Date(),sec=d.getHours()*3600+d.getMinutes()*60+d.getSeconds(),day=d.toDateString();
if(T.day&&T.day!==dkey(d)&&T.status!=='loading'&&!pickDay())loadTimes();
if(S.setup&&S.np.on&&T.t)PR5.forEach(([a,b])=>{if(!S.np.list[a])return;const m=/(\d+):(\d+)/.exec(T.t[b]||'');if(!m)return;const tg=(+m[1])*3600+(+m[2])*60-S.np.before*60,k=day+a+S.np.before,hm=m[1].padStart(2,'0')+':'+m[2];if(sec>=tg&&sec<tg+60&&!FIRED[k]){FIRED[k]=1;fire('MİHRA · '+a,S.np.before?`${a} namazına ${S.np.before} dakika kaldı (${hm})`:`${a} vakti girdi (${hm})`,1)}});
const p=S.dn.time.split(':'),tg=(+p[0])*3600+(+p[1])*60;if(S.setup&&sec>=tg&&sec<tg+60)['ayet','hadis','esma','dua'].forEach(k=>{const key=day+k;if(S.dn[k]&&!FIRED[key]){FIRED[key]=1;const c=dailyContent(k);fire(c[0],c[1])}})
if(S.setup&&S.dn.gun&&sec>=tg&&sec<tg+60)dgOn(d).forEach(e=>{const key=day+e.name;if(!FIRED[key]){FIRED[key]=1;const c=dgNote(e);fire(c[0],c[1])}})}
const chk=(l,on,a,v)=>`<button class="opt" data-a="${a}" data-v="${esc(v==null?'':v)}"><span class="ck${on?' on':''}">${on?'✓':''}</span><span>${esc(l)}</span></button>`;
const rad=(l,on,a,v)=>`<button class="opt" data-a="${a}" data-v="${v}"><span class="rd${on?' on':''}"></span><span>${l}</span></button>`;
const DN=[['ayet','Günün Ayeti'],['hadis','Günün Hadisi'],['esma','Esmaül Hüsna'],['dua','Günün Duası']];
