/* ---- Sesli Kur'an: ayet ayet, kelime kelime takip ----
   Ses ve kelime zamanlamaları Quran.com'dan (api.quran.com) anlık alınır; uygulamaya gömülmez.
   Her ayet ayrı ses dosyasıdır: okuma, hoca değişse de tam istenen ayetten başlar
   (saatlerce süren tek sure dosyasında saniyeye atlamak iPhone'da şaşabiliyordu). */
const QRS=[[7,'Mişari Raşid el-Afasi','Afasi'],[6,'Mahmud Halil el-Husari','Husari'],[9,'Muhammed Sıddık el-Minşavi','Minşavi']];
const qr=()=>QRS.find(r=>r[0]===+S.qr)||QRS[0];
const QT={};
const QP={on:false,pz:false,a:null,c:0,v:0,w:0,mode:'',tm:null,cur:null,o:{},tok:0,raf:0,dua:-1};
const qUrl=u=>/^https?:/.test(u)?u:u.startsWith('//')?'https:'+u:'https://verses.quran.com/'+u;
// Surenin tüm ayetleri: {ayet: {url, sg:[[kelime, başlangıç ms, bitiş ms]]}} (zamanlar ayet dosyasının başından)
// Kelime zamanlarını düzenle: başlangıca göre sırala; bitişi başlangıçtan önce olan (veri hatası) kelimeyi komşularına göre onar
function qFix(a){const g=a.map(x=>x.length>=4?[x[1],x[2],x[3]]:[x[0],x[1],x[2]]).filter(x=>x[0]>0).sort((p,q)=>p[1]-q[1]);g.forEach((x,i)=>{if(x[2]<=x[1]){x[1]=i?Math.min(x[1],g[i-1][2]):0;x[2]=g[i+1]?g[i+1][1]:x[1]+300}});return g}
async function qTim(c){const id=qr()[0],k=id+':'+c;if(QT[k])return QT[k];const v={};let pg=1,tp=1;
do{const j=await (await fetch(`https://api.quran.com/api/v4/recitations/${id}/by_chapter/${c}?per_page=50&page=${pg}&fields=segments`)).json();
(j.audio_files||[]).forEach(x=>{const n=+String(x.verse_key).split(':')[1];if(n)v[n]={url:qUrl(x.url),sg:qFix(x.segments||[])}});
tp=(j.pagination&&j.pagination.total_pages)||1;pg++}while(pg<=tp);
for(let n=1;n<=AYC[c-1];n++)if(!v[n])throw 0; // eksik ayet varsa hiç okuma
return QT[k]=v}
function qAud(){if(!QP.a){const a=QP.a=new Audio();a.preload='auto';a.onended=qNext;a.onerror=()=>{if(QP.on&&!QP.ld){qStop();toast('Ses yüklenemedi. İnternet bağlantını kontrol et.')}}}return QP.a}
function qLoad(url,ms){const a=qAud();QP.ld=1;return new Promise((res,rej)=>{const ok=()=>{a.removeEventListener('error',bad);QP.ld=0;try{if(ms)a.currentTime=ms/1000}catch(e){}res()},bad=()=>{a.removeEventListener('loadedmetadata',ok);QP.ld=0;rej(0)};
a.addEventListener('loadedmetadata',ok,{once:true});a.addEventListener('error',bad,{once:true});a.src=url;a.load()})}
// Sonraki ayeti önceden indir (ayet geçişinde bekleme olmasın)
let QPRE=null;function qPre(url){if(!url)return;try{QPRE=new Audio();QPRE.preload='auto';QPRE.src=url}catch(e){}}
// Ayetteki kelime sayısı zamanlamadakinden farklıysa orantılı eşle
function qWi(n){if(!QP.w||!QP.cur||QP.mode!=='q')return 0;const m=QP.cur.sg.reduce((x,g)=>Math.max(x,g[0]),0);return !m||m===n?QP.w:Math.max(1,Math.min(n,Math.round(QP.w*n/m)))}
function qMark(scroll){document.querySelectorAll('.ay.on,.dv.on').forEach(e=>e.classList.remove('on'));document.querySelectorAll('.w.hw').forEach(e=>e.classList.remove('hw'));
const b=document.querySelector('#qpb');if(b)b.textContent=QP.on?'⏸ Duraklat':QP.pz?'▶ Devam et':'▶ Dinle';
document.querySelectorAll('[data-a="dplay"]').forEach(x=>{x.textContent=QP.on&&QP.dua===+x.dataset.v?'■ Durdur':'▶ Dinle'});
if(!(QP.on||QP.pz)||!QP.c)return;document.querySelectorAll(`[data-vk="${QP.c}:${QP.mode==='bas'?1:QP.v}"]`).forEach(e=>{e.classList.add('on');const i=qWi(+e.dataset.n||0),w=i&&e.querySelector(`.w[data-w="${i}"]`);if(w)w.classList.add('hw');
if(scroll&&e.classList.contains('ay'))e.scrollIntoView({behavior:'smooth',block:'center'})})}
// Otomatik okumada ekran kapanmasın (destekleyen tarayıcılarda)
let QWL=null;async function qWake(on){try{if(on&&!QWL&&navigator.wakeLock){QWL=await navigator.wakeLock.request('screen');QWL.addEventListener('release',()=>{QWL=null})}else if(!on&&QWL){await QWL.release();QWL=null}}catch(e){}}
// Ekran kilitlenince veya uygulamadan çıkınca okuma durur
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(QP.on||QP.pz))qStop()});
addEventListener('pagehide',()=>{if(QP.on||QP.pz)qStop()});
function qHalt(){cancelAnimationFrame(QP.raf);if(QP.a)QP.a.pause();qWake(0)}
function qStop(){qHalt();QP.tok++;QP.on=QP.pz=false;QP.c=QP.v=QP.w=0;QP.dua=-1;qMark();if('mediaSession' in navigator)navigator.mediaSession.playbackState='none'}
// o: {follow: sayfaları takip et, stop:[sure,ayet,kelime], w: başlangıç kelimesi, nobas: besmeleyi atla, dua: dua sırası}
async function qStart(c,v,o={}){const tok=++QP.tok;qHalt();if(typeof EZ!=='undefined'&&EZ)ezanStop();Object.assign(QP,{on:true,pz:false,c,v,w:0,o,dua:o.dua==null?-1:o.dua});qMark();
try{const t=await qTim(c);if(tok!==QP.tok)return;if(!t[v])throw 0;QP.tm=t;
const bas=v===1&&c!==1&&c!==9&&!o.nobas&&!o.w;let url,ms=0;
// Besmele: aynı hocanın Fâtiha 1. ayeti
if(bas){const f=await qTim(1);if(tok!==QP.tok)return;QP.mode='bas';QP.cur=f[1];url=f[1].url}
else{QP.mode='q';QP.cur=t[v];url=t[v].url;if(o.w){const g=t[v].sg.find(x=>x[0]===o.w);if(g)ms=g[1]}}
await qLoad(url,ms);if(tok!==QP.tok)return;await QP.a.play();if(tok!==QP.tok)return;
qPre(bas?t[v].url:t[v+1]&&t[v+1].url);qMedia();qLoop();if(S.qauto&&o.follow)qWake(1);if(QP.o.follow)qVerse();else qMark()}
catch(e){if(tok===QP.tok){qStop();if(!(e&&e.name==='AbortError'))toast('Ses çalınamadı. İnternet bağlantını kontrol et.')}}}
// Kelime vurgusu; dua belirli bir kelimede bitiyorsa orada durur
function qLoop(){cancelAnimationFrame(QP.raf);const step=()=>{if(!QP.on||!QP.a)return;
if(QP.mode==='q'&&QP.cur){const ms=QP.a.currentTime*1000,sg=QP.cur.sg,st=QP.o.stop;
if(st&&st[2]&&QP.c===st[0]&&QP.v===st[1]){const e=sg.filter(x=>x[0]===st[2]).pop();if(e&&ms>=e[2]){qStop();return}}
const g=sg.find(x=>ms>=x[1]&&ms<x[2]);if(g&&g[0]!==QP.w){QP.w=g[0];qMark()}}
QP.raf=requestAnimationFrame(step)};QP.raf=requestAnimationFrame(step)}
// Ayet bitti: besmeleden sonra 1. ayet, sonra sıradaki ayet; sure bitince sonraki sure (otomatik okumada)
function qNext(){if(!QP.on)return;const st=QP.o.stop,nx=Object.assign({},QP.o,{nobas:true,w:0});
if(QP.mode==='bas')return qStart(QP.c,QP.v,nx);
if(st&&QP.c===st[0]&&QP.v>=st[1])return qStop();
if(QP.tm&&QP.tm[QP.v+1])return qStart(QP.c,QP.v+1,nx);
qEnded()}
// Ayet değişti: sayfanın sonuna gelindiyse sonraki sayfayı aç
// Otomatik okuma kapalıysa sayfa sonunda durur; açıksa sonraki sayfaya geçer, Nâs'tan sonra Fâtiha'ya döner
function qVerse(){qMedia();if(QP.o.follow&&U.reader&&!document.querySelector(`#reader [data-vk="${QP.c}:${QP.v}"]`)){const d=Q.pg[U.reader];if(d&&d.ay){const l=d.ay[d.ay.length-1],after=l.s<QP.c||(l.s===QP.c&&l.v<QP.v);
if(!S.qauto){qStop();toast('Sayfa bitti. “Otomatik oku” açıkken sonraki sayfalarla devam eder.');return}
openPage(after?U.reader+1:QP.c===1&&QP.v===1?1:U.reader).then(()=>qMark(1));return}}qMark(1)}
function qEnded(){const n=QP.c<114?QP.c+1:S.qauto?1:0;
if(QP.o.follow&&!QP.o.stop&&n&&(S.qauto||document.querySelector(`#reader [data-vk="${n}:1"]`))){if(n===1)toast('Hatim tamamlandı. Allah kabul etsin. Baştan devam ediliyor.');qStart(n,1,{follow:true});return}
qStop();toast(QP.o.follow&&!S.qauto?'Sayfa bitti. “Otomatik oku” açıkken sonraki sayfalarla devam eder.':'Okuma tamamlandı. Allah kabul etsin.')}
function qToggle(){if(QP.on){qHalt();QP.on=false;QP.pz=true;if('mediaSession' in navigator)navigator.mediaSession.playbackState='paused';qMark();return}
if(QP.pz&&QP.a){QP.on=true;QP.pz=false;QP.a.play().then(()=>{qLoop();if('mediaSession' in navigator)navigator.mediaSession.playbackState='playing'}).catch(()=>qStop());qMark();return}
const d=Q.pg[U.reader];if(d&&d.ay&&d.ay.length)qStart(d.ay[0].s,d.ay[0].v,{follow:true})}
function qMedia(){if(!('mediaSession' in navigator))return;try{navigator.mediaSession.metadata=new MediaMetadata({title:`${TRN[QP.c-1]} · ${QP.mode==='bas'?'Besmele':QP.v+'. ayet'}`,artist:qr()[1],album:'MİHRA · Kur’an-ı Kerim',artwork:[{src:'icons/icon-512.png',sizes:'512x512',type:'image/png'}]});navigator.mediaSession.playbackState='playing';
navigator.mediaSession.setActionHandler('pause',qToggle);navigator.mediaSession.setActionHandler('play',qToggle);
navigator.mediaSession.setActionHandler('nexttrack',()=>{if(QP.tm&&QP.tm[QP.v+1])qStart(QP.c,QP.v+1,Object.assign({},QP.o,{nobas:true,w:0}))});
navigator.mediaSession.setActionHandler('previoustrack',()=>qStart(QP.c,Math.max(1,QP.v-1),Object.assign({},QP.o,{nobas:true,w:0})))}catch(e){}}
// Üst satır: Dinle + Otomatik oku · alt satır: Okuyucu + Meal
const qBarHTML=()=>`<div class="qbar"><button class="btn" id="qpb" data-a="qtog">${QP.on?'⏸ Duraklat':QP.pz?'▶ Devam et':'▶ Dinle'}</button>${P(S.qauto?'Otomatik: Açık':'Otomatik: Kapalı',!!S.qauto,'qauto')}</div><div class="qbar"><select id="qrs" aria-label="Okuyucu">${QRS.map(r=>`<option value="${r[0]}"${qr()[0]===r[0]?' selected':''}>${esc(r[2])}</option>`).join('')}</select>${P(S.meal?'Meal: Açık':'Meal: Kapalı',S.meal,'meal')}</div><p class="sm mint c" style="margin:0">${S.qauto?'Otomatik açık: sen durdurana kadar sayfa sayfa okur; Nâs’tan sonra Fâtiha’ya döner.':'Otomatik kapalı: bu sayfanın sonunda durur.'}</p>`;
document.addEventListener('change',e=>{if(e.target.id==='qrs'){S.qr=+e.target.value;save();if(QP.on)qStart(QP.c,QP.v,Object.assign({},QP.o,{nobas:QP.mode!=='bas',w:0}));else if(QP.pz)qStop()}});
