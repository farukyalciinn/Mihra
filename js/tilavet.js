/* ---- Sesli Kur'an: kelime kelime takip ----
   Ses ve kelime zamanlamaları Quran.com'dan (QuranicAudio) anlık alınır; uygulamaya gömülmez.
   Sure sesi tek dosyadır; ayet ve kelime, çalma süresine göre bulunur. */
const QRS=[[7,'Mişari Raşid el-Afasi'],[6,'Mahmud Halil el-Husari'],[9,'Muhammed Sıddık el-Minşavi'],[2,'Abdulbasit Abdussamed']];
const qr=()=>QRS.find(r=>r[0]===+S.qr)||QRS[0];
const QT={};
const QP={on:false,pz:false,a:null,c:0,v:0,w:0,mode:'',tm:null,o:{},tok:0,raf:0,dua:-1};
async function qTim(c){const id=qr()[0],k=id+':'+c;if(QT[k])return QT[k];
const j=await (await fetch(`https://api.qurancdn.com/api/qdc/audio/reciters/${id}/audio_files?chapter=${c}&segments=true`)).json(),f=j.audio_files&&j.audio_files[0];if(!f)throw 0;
const v={};f.verse_timings.forEach(x=>{v[+x.verse_key.split(':')[1]]={f:x.timestamp_from,t:x.timestamp_to,sg:x.segments||[]}});return QT[k]={url:f.audio_url,v}}
function qAud(){if(!QP.a){const a=QP.a=new Audio();a.preload='auto';a.onended=qEnded;a.onerror=()=>{if(QP.on){qStop();toast('Ses yüklenemedi. İnternet bağlantını kontrol et.')}}}return QP.a}
function qSeek(url,ms){const a=qAud();return new Promise((res,rej)=>{const go=()=>{try{a.currentTime=ms/1000}catch(e){}res()};if(a.src!==url){a.src=url;a.addEventListener('loadedmetadata',go,{once:true});a.addEventListener('error',rej,{once:true});a.load()}else go()})}
// Ayetteki kelime sayısı zamanlamadakinden farklıysa orantılı eşle
function qWi(n){if(!QP.w||!QP.tm||QP.mode!=='q')return 0;const sg=(QP.tm.v[QP.v]||{}).sg||[],m=sg.reduce((x,s)=>Math.max(x,s[0]),0);return !m||m===n?QP.w:Math.max(1,Math.min(n,Math.round(QP.w*n/m)))}
function qMark(scroll){document.querySelectorAll('.ay.on,.dv.on').forEach(e=>e.classList.remove('on'));document.querySelectorAll('.w.hw').forEach(e=>e.classList.remove('hw'));
const b=document.querySelector('#qpb');if(b)b.textContent=QP.on?'⏸ Duraklat':QP.pz?'▶ Devam et':'▶ Dinle';
document.querySelectorAll('[data-a="dplay"]').forEach(x=>{x.textContent=QP.on&&QP.dua===+x.dataset.v?'■ Durdur':'▶ Dinle'});
if(!(QP.on||QP.pz)||!QP.c)return;document.querySelectorAll(`[data-vk="${QP.c}:${QP.mode==='bas'?1:QP.v}"]`).forEach(e=>{e.classList.add('on');const i=qWi(+e.dataset.n||0),w=i&&e.querySelector(`.w[data-w="${i}"]`);if(w)w.classList.add('hw');
if(scroll&&e.classList.contains('ay'))e.scrollIntoView({behavior:'smooth',block:'center'})})}
// Otomatik okumada ekran kapanmasın (destekleyen tarayıcılarda)
let QWL=null;async function qWake(on){try{if(on&&!QWL&&navigator.wakeLock){QWL=await navigator.wakeLock.request('screen');QWL.addEventListener('release',()=>{QWL=null})}else if(!on&&QWL){await QWL.release();QWL=null}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&QP.on&&S.qauto)qWake(1)});
function qHalt(){cancelAnimationFrame(QP.raf);if(QP.a)QP.a.pause();qWake(0)}
function qStop(){qHalt();QP.on=QP.pz=false;QP.c=QP.v=QP.w=0;QP.dua=-1;qMark();if('mediaSession' in navigator)navigator.mediaSession.playbackState='none'}
// o: {follow: sayfaları takip et, stop:[sure,ayet,kelime], w: başlangıç kelimesi, nobas: besmeleyi atla, dua: dua sırası}
async function qStart(c,v,o={}){const tok=++QP.tok;qHalt();if(typeof EZ!=='undefined'&&EZ)ezanStop();Object.assign(QP,{on:true,pz:false,c,v,w:0,o,dua:o.dua==null?-1:o.dua});qMark();
try{if(v===1&&c!==1&&c!==9&&!o.nobas&&!o.w){const b=await qTim(1);if(tok!==QP.tok)return;QP.mode='bas';QP.tm=b;await qSeek(b.url,b.v[1].f)}
else{const t=await qTim(c);if(tok!==QP.tok)return;const vt=t.v[v];if(!vt)throw 0;QP.mode='q';QP.tm=t;let ms=vt.f;if(o.w){const s=vt.sg.find(x=>x[0]===o.w);if(s)ms=s[1]}await qSeek(t.url,ms)}
if(tok!==QP.tok)return;await QP.a.play();qMedia();qLoop();if(S.qauto&&o.follow)qWake(1);if(QP.o.follow)qVerse();else qMark()}catch(e){if(tok===QP.tok){qStop();if(!(e&&e.name==='AbortError'))toast('Ses çalınamadı. İnternet bağlantını kontrol et.')}}}
function qLoop(){cancelAnimationFrame(QP.raf);const step=()=>{if(!QP.on||!QP.a)return;const ms=QP.a.currentTime*1000,t=QP.tm;
if(QP.mode==='bas'){if(ms>=t.v[1].t-40){qStart(QP.c,QP.v,Object.assign({},QP.o,{nobas:true}));return}}
else{let v=QP.v;while(t.v[v+1]&&ms>=t.v[v+1].f)v++;const st=QP.o.stop;
if(st&&QP.c===st[0]&&(v>st[1]||(v===st[1]&&ms>=(st[2]?((t.v[v].sg.find(x=>x[0]===st[2])||[0,0,t.v[v].t])[2]):t.v[v].t)))){qStop();return}
const sg=t.v[v].sg.find(x=>ms>=x[1]&&ms<x[2]);if(v!==QP.v){QP.v=v;QP.w=sg?sg[0]:0;qVerse()}else if(sg&&sg[0]!==QP.w){QP.w=sg[0];qMark()}}
QP.raf=requestAnimationFrame(step)};QP.raf=requestAnimationFrame(step)}
// Ayet değişti: sayfanın sonuna gelindiyse sonraki sayfayı aç
// Otomatik okuma kapalıysa sayfa sonunda durur; açıksa sonraki sayfaya geçer, Nâs'tan sonra Fâtiha'ya döner
function qVerse(){qMedia();if(QP.o.follow&&U.reader&&!document.querySelector(`#reader [data-vk="${QP.c}:${QP.v}"]`)){const d=Q.pg[U.reader];if(d&&d.ay){const l=d.ay[d.ay.length-1],after=l.s<QP.c||(l.s===QP.c&&l.v<QP.v);
if(!S.qauto){qStop();toast('Sayfa bitti. “Otomatik oku” açıkken sonraki sayfalarla devam eder.');return}
openPage(after?U.reader+1:QP.c===1&&QP.v===1?1:U.reader).then(()=>qMark(1));return}}qMark(1)}
function qEnded(){if(!QP.on||QP.mode==='bas')return;const n=QP.c<114?QP.c+1:S.qauto?1:0;
if(QP.o.follow&&!QP.o.stop&&n&&(S.qauto||document.querySelector(`#reader [data-vk="${n}:1"]`))){if(n===1)toast('Hatim tamamlandı. Allah kabul etsin. Baştan devam ediliyor.');qStart(n,1,{follow:true});return}
qStop();toast(QP.o.follow&&!S.qauto?'Sayfa bitti. “Otomatik oku” açıkken sonraki sayfalarla devam eder.':'Okuma tamamlandı. Allah kabul etsin.')}
function qToggle(){if(QP.on){qHalt();QP.on=false;QP.pz=true;if('mediaSession' in navigator)navigator.mediaSession.playbackState='paused';qMark();return}
if(QP.pz&&QP.a){QP.on=true;QP.pz=false;QP.a.play().then(()=>{qLoop();if('mediaSession' in navigator)navigator.mediaSession.playbackState='playing'}).catch(()=>qStop());qMark();return}
const d=Q.pg[U.reader];if(d&&d.ay&&d.ay.length)qStart(d.ay[0].s,d.ay[0].v,{follow:true})}
function qMedia(){if(!('mediaSession' in navigator))return;try{navigator.mediaSession.metadata=new MediaMetadata({title:`${TRN[QP.c-1]} · ${QP.mode==='bas'?'Besmele':QP.v+'. ayet'}`,artist:qr()[1],album:'MİHRA · Kur’an-ı Kerim',artwork:[{src:'icons/icon-512.png',sizes:'512x512',type:'image/png'}]});navigator.mediaSession.playbackState='playing';
navigator.mediaSession.setActionHandler('pause',qToggle);navigator.mediaSession.setActionHandler('play',qToggle);
navigator.mediaSession.setActionHandler('nexttrack',()=>{if(QP.tm&&QP.tm.v[QP.v+1])qStart(QP.c,QP.v+1,Object.assign({},QP.o,{nobas:true,w:0}))});
navigator.mediaSession.setActionHandler('previoustrack',()=>qStart(QP.c,Math.max(1,QP.v-1),Object.assign({},QP.o,{nobas:true,w:0})))}catch(e){}}
const qBarHTML=()=>`<div class="qbar"><button class="btn" id="qpb" data-a="qtog">${QP.on?'⏸ Duraklat':QP.pz?'▶ Devam et':'▶ Dinle'}</button><select id="qrs" aria-label="Okuyucu">${QRS.map(r=>`<option value="${r[0]}"${qr()[0]===r[0]?' selected':''}>${esc(r[1])}</option>`).join('')}</select></div><div class="row" style="justify-content:center">${P(S.qauto?'🔁 Otomatik oku: Açık':'🔁 Otomatik oku: Kapalı',!!S.qauto,'qauto')}</div><p class="sm mint c" style="margin:0">${S.qauto?'Sen durdurana kadar sayfa sayfa okumaya devam eder; Nâs’tan sonra Fâtiha’ya döner.':'Kapalıyken bu sayfanın sonunda durur.'}</p>`;
document.addEventListener('change',e=>{if(e.target.id==='qrs'){S.qr=+e.target.value;save();if(QP.on)qStart(QP.c,QP.v,Object.assign({},QP.o,{nobas:true,w:0}));else if(QP.pz)qStop()}});
