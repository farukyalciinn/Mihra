/* ---- Kur'an: cüz → sayfa → ayet (Medine Mushafı düzeni, 604 sayfa) ---- */
// Cüz başları [sure, ayet]
const JZ=[[1,1],[2,142],[2,253],[3,93],[4,24],[4,148],[5,82],[6,111],[7,88],[8,41],[9,93],[11,6],[12,53],[15,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1]];
const jzPage=j=>j===1?1:20*(j-1)+2,jzEnd=j=>j===30?604:jzPage(j+1)-1,pageJz=p=>p<22?1:Math.min(30,Math.floor((p-2)/20)+1);
Q.pg=Q.pg||{};
// Ayetin cüzü (cüz başlarına göre)
const ayJz=(s,v)=>{let j=1;JZ.forEach(([a,b],i)=>{if(s>a||(s===a&&v>=b))j=i+1});return j};
// Arapça metni kelimelere böler; durak işaretleri önceki kelimeye eklenir (kelime takibi için)
const QMK=/^[ۖ-ۭ]+$/;
function qWords(s){const w=[];let pre='';s.replace(/^﻿/,'').split(/\s+/).forEach(x=>{if(!x)return;if(QMK.test(x)){if(w.length)w[w.length-1]+=' '+x;else pre+=x+' '}else{w.push(pre+x);pre=''}});return w}
const BSM='بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
async function loadPage(p){const c=Q.pg[p];if(c&&c.ay)return c;
try{const [a,t]=await Promise.all(['quran-uthmani','tr.yazir'].map(async e=>{const j=await (await fetch(`https://api.alquran.cloud/v1/page/${p}/${e}`)).json();if(!j.data||!j.data.ayahs)throw 0;return j.data.ayahs}));
Q.pg[p]={ay:a.map((x,i)=>{const s=x.surah.number,v=x.numberInSurah;let w=qWords(x.text);if(v===1&&s!==1&&s!==9&&/^بِسْمِ/.test(w[0]))w=w.slice(4);return {s,v,w,tr:t[i]?t[i].text:''}})}}catch(e){Q.pg[p]={error:1}}return Q.pg[p]}
async function openPage(p){p=Math.max(1,Math.min(604,+p||1));U.reader=p;S.lastPage=p;save();
if(!(Q.pg[p]&&Q.pg[p].ay)){Q.loading=true;R();await loadPage(p);Q.loading=false;if(U.reader!==p)return}R();if(p<604)loadPage(p+1)}
// Kur'an sekmesi: 30 cüz, dokununca sayfaları açılır
function vKur(){const lp=S.lastPage;
return Pn(`<div class="gold">Kur’an-ı Kerim</div><span class="sm">30 cüz · 604 sayfa · Arapça metin, Türkçe meal ve sesli okuma</span>`+(lp?B(`📖 Kaldığım yer: Sayfa ${lp} · ${pageJz(lp)}. Cüz`,'page',lp):'')+`<input id="pgo" type="number" min="1" max="604" inputmode="numeric" placeholder="Sayfaya git (1–604)">`,1)+
Pn(JZ.map(([s,v],i)=>{const j=i+1,o=U.jz===j,a=jzPage(j),b=jzEnd(j);return `<button class="sr" data-a="jz" data-v="${j}"><span class="bd">${j}</span><span class="et" style="line-height:1.3"><b>${j}. Cüz</b><br><small>${esc(TRN[s-1])} ${v} · Sayfa ${a}–${b}</small></span><span style="color:#4a6a5b">${o?'⌄':'›'}</span></button>`+
(o?`<div class="pgs">${Array.from({length:b-a+1},(_,k)=>a+k).map(p=>`<button data-a="page" data-v="${p}"${p===lp?' class="on"':''}>${p}</button>`).join('')}</div>`:'')}).join(''))}
function readerHTML(){const p=U.reader,d=Q.pg[p],ay=d&&d.ay,names=ay?[...new Set(ay.map(a=>a.s))].map(s=>TRN[s-1]).join(' · '):'',pl=QP.on||QP.pz;
let h=`<div class="rbar"><button class="icon" data-a="rclose" aria-label="Kapat" style="width:46px;height:46px;border-radius:50%;font-size:18px">✕</button><div class="c" style="gap:0"><b style="font-size:18px;color:var(--gold)">Sayfa ${p}</b><span class="sm mint">${pageJz(p)}. Cüz${names?' · '+esc(names):''}</span></div><div class="row" style="flex-wrap:nowrap;gap:6px"><button class="rf" data-a="fsm" style="background:var(--card);color:var(--gold)">A−</button><button class="rf" data-a="fsp" style="background:var(--card);color:var(--gold)">A+</button></div></div><div class="shin" style="padding-top:12px"><div class="row" style="justify-content:center">${P(S.meal?'Meal: Açık':'Meal: Kapalı',S.meal,'meal')}</div>`;
if(Q.loading&&!ay)h+='<p class="c mint">Sayfa yükleniyor…</p>';
if(d&&d.error)h+=`<div class="inner"><p>Sayfa yüklenemedi. İnternet bağlantını kontrol edip tekrar dene.</p>${B('Tekrar dene','retry',p)}</div>`;
if(ay){h+=qBarHTML();ay.forEach(a=>{const vk=a.s+':'+a.v,cur=pl&&QP.c===a.s&&QP.v===a.v;
if(a.v===1)h+=`<div class="shd"><b>${a.s}. ${esc(TRN[a.s-1])} Suresi</b><span class="sm">${AYC[a.s-1]} ayet</span>${a.s!==1&&a.s!==9?`<div class="bsm" style="font-size:${U.fs+4}px">${BSM}</div>`:''}</div>`;
h+=`<div class="ay${cur?' on':''}" data-vk="${vk}" data-n="${a.w.length}"><div class="hd"><span class="bd">${a.v}</span><button class="ayp" data-a="qplay" data-v="${vk}" aria-label="Bu ayetten dinle">▶</button></div><div class="ayah" style="font-size:${U.fs+6}px">${a.w.map((x,i)=>`<span class="w${cur&&qWi(a.w.length)===i+1?' hw':''}" data-w="${i+1}">${esc(x)}</span>`).join(' ')}</div>${S.meal?`<p class="meal">${esc(a.tr)}</p>`:''}<p class="ayref">(${esc(TRN[a.s-1])} ${a.v} · ${ayJz(a.s,a.v)}. Cüz)</p></div>`});
h+=`<p class="sm mint c">Arapça: Tanzil Uthmani · Meal: Elmalılı Hamdi Yazır · Ses ve kelime zamanlaması: Quran.com (${esc(qr()[1])}).</p>`}
return h+`<div class="gbtns">${p>1?B('← Sayfa '+(p-1),'page',p-1,1):'<span></span>'}${p<604?B('Sayfa '+(p+1)+' →','page',p+1):'<span></span>'}</div></div>`}
document.addEventListener('change',e=>{if(e.target.id==='pgo'){const p=+e.target.value;if(p>=1&&p<=604)openPage(p);else toast('Sayfa 1 ile 604 arasında olmalı.')}});
document.addEventListener('keydown',e=>{if(e.target.id==='pgo'&&e.key==='Enter')e.target.blur()});
