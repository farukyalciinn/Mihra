/* ---- Sesli Kur'an: ayet ayet dinleme ----
   Kayıtlar Islamic Network ses sunucusundan (alquran.cloud) anlık çalınır, uygulamaya gömülmez.
   Şartları: kişisel ve eğitim amaçlı dinletmeye izin verilir; telif okuyuculardadır. */
const QRS=[['ar.alafasy','Mişari Raşid el-Afasi',64],['ar.husary','Mahmud Halil el-Husari',64],['ar.minshawi','Muhammed Sıddık el-Minşavi',128],['ar.abdulbasitmurattal','Abdulbasit Abdussamed',64]];
const QP={n:0,k:-1,on:false,a:null,nx:null};
const qr=()=>QRS.find(r=>r[0]===S.qr)||QRS[0];
const qUrl=g=>{const r=qr();return `https://cdn.islamic.network/quran/audio/${r[2]}/${r[0]}/${g}.mp3`};
// k=-1: besmele (Fâtiha ve Tevbe dışında surenin başında okunur)
const qGlob=k=>{const d=Q.cache[QP.n];return k<0?1:d&&d.ar[k]&&d.ar[k].number};
function qMark(){document.querySelectorAll('#reader .ay.on').forEach(e=>e.classList.remove('on'));const b=document.querySelector('#qpb');if(b)b.textContent=QP.on?'⏸ Duraklat':'▶ Dinle';
if(QP.on&&QP.n===U.reader){const e=document.querySelector(`#reader .ay[data-k="${Math.max(0,QP.k)}"]`);if(e){e.classList.add('on');e.scrollIntoView({behavior:'smooth',block:'center'})}}}
function qStop(){if(QP.a){QP.a.onended=QP.a.onerror=null;QP.a.pause()}QP.a=QP.nx=null;QP.on=false;QP.k=-1;qMark();if('mediaSession' in navigator)navigator.mediaSession.playbackState='none'}
function qPlay(n,k,auto){const d=Q.cache[n];if(!d||!d.ar)return;if(QP.a){QP.a.onended=QP.a.onerror=null;QP.a.pause()}
if(EZ)ezanStop();if(k===0&&!auto&&n!==1&&n!==9)k=-1;QP.n=n;QP.k=k;QP.on=true;
const a=QP.nx&&QP.nx.dataset.g===String(qGlob(k))?QP.nx:new Audio(qUrl(qGlob(k)));QP.a=a;QP.nx=null;
a.onended=()=>{const nk=QP.k+1;if(nk<d.ar.length)qPlay(n,nk,1);else{qStop();toast('Sure tamamlandı. Allah kabul etsin.')}};
a.onerror=()=>{qStop();toast('Ses yüklenemedi. İnternet bağlantını kontrol et.')};
const p=a.play();if(p&&p.catch)p.catch(e=>{if(e&&e.name!=='AbortError'){qStop();toast('Ses çalınamadı.')}});
// bir sonraki ayeti önceden yükle
if(k+1<d.ar.length){const g=qGlob(k+1),x=new Audio();x.preload='auto';x.dataset.g=String(g);x.src=qUrl(g);QP.nx=x}
if('mediaSession' in navigator){try{navigator.mediaSession.metadata=new MediaMetadata({title:`${TRN[n-1]} · ${k<0?'Besmele':(k+1)+'. ayet'}`,artist:qr()[1],album:'MİHRA · Kur’an-ı Kerim',artwork:[{src:'icons/icon-512.png',sizes:'512x512',type:'image/png'}]});navigator.mediaSession.playbackState='playing';
navigator.mediaSession.setActionHandler('pause',()=>qToggle());navigator.mediaSession.setActionHandler('play',()=>qToggle());
navigator.mediaSession.setActionHandler('nexttrack',()=>{if(QP.k+1<d.ar.length)qPlay(n,QP.k+1,1)});navigator.mediaSession.setActionHandler('previoustrack',()=>qPlay(n,Math.max(0,QP.k-1),1))}catch(e){}}
qMark()}
function qToggle(){if(QP.on){if(QP.a)QP.a.pause();QP.on=false;if('mediaSession' in navigator)navigator.mediaSession.playbackState='paused';qMark();return}
if(QP.a&&QP.n===U.reader){QP.on=true;QP.a.play().catch(()=>{});if('mediaSession' in navigator)navigator.mediaSession.playbackState='playing';qMark();return}
qPlay(U.reader,0)}
const qBarHTML=()=>`<div class="qbar"><button class="btn" id="qpb" data-a="qtog">${QP.on&&QP.n===U.reader?'⏸ Duraklat':'▶ Dinle'}</button><select id="qrs" aria-label="Okuyucu">${QRS.map(r=>`<option value="${r[0]}"${qr()[0]===r[0]?' selected':''}>${esc(r[1])}</option>`).join('')}</select></div>`;
document.addEventListener('change',e=>{if(e.target.id==='qrs'){S.qr=e.target.value;save();if(QP.a&&QP.n===U.reader){const k=Math.max(0,QP.k),was=QP.on;QP.nx=null;if(was)qPlay(QP.n,k,1);else qStop()}}});
