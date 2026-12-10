/* ---- Dualar: dua sureleri, Kur'an'dan dualar, namaz duaları, günlük dualar ---- */
const DCAT=['Dua Sureleri','Kur’an’dan Dualar','Namaz Duaları','Günlük Dualar'];
const NDK=[['sub','Sübhâneke'],['tah','Ettehiyyâtü'],['salli','Allâhümme Salli'],['barik','Allâhümme Bârik'],['ra1','Rabbenâ Âtinâ'],['ra2','Rabbenağfirlî'],['k1','Kunut Duası 1'],['k2','Kunut Duası 2'],['ruku','Rükû Tesbihi'],['secde','Secde Tesbihi']];
const DUA=DUAS.concat(NDK.filter(([k])=>X[k]).map(([k,n])=>({n,c:'Namaz Duaları',ar:X[k][1],o:X[k][2],m:X[k][3],k:'Namazda okunur',x:1})));
function duaCard(d,i){const o=U.dopen===i;let h=`<button class="toggle" data-a="dopen" data-v="${i}" style="border:0;padding:0"><span><b style="font-size:18px">${esc(d.n)}</b>${d.k?`<br><small class="sm">${esc(d.k)}</small>`:''}</span><span>${o?'⌃':'⌄'}</span></button>`;
if(!o)return Pn(h);
if(d.v){h+=`<div class="dar" style="font-size:${U.fs+4}px">${d.v.map(x=>`<span class="dv" data-vk="${x.k}" data-n="${x.n}">${x.w.map(([n,t])=>`<span class="w" data-w="${n}">${esc(t)}</span>`).join(' ')}</span>${d.c==='Dua Sureleri'?` <span class="an">﴿${x.k.split(':')[1]}﴾</span>`:''}`).join(' ')}</div>`+`<button class="btn" data-a="dplay" data-v="${i}">${QP.on&&QP.dua===i?'■ Durdur':'▶ Dinle'}</button>`}
else h+=`<div class="dar" style="font-size:${U.fs+4}px">${d.x?d.ar:esc(d.ar)}</div>`;
const ok=Array.isArray(d.o)?d.o.map((t,k)=>d.o.length>1?`<b>${k+1}.</b> ${esc(t)}`:esc(t)).join('<br>'):esc(d.o);
return Pn(h+`<div class="inner"><p><b>Okunuşu:</b><br>${ok}</p><p><b>Anlamı:</b> ${esc(d.m)}</p></div>`)}
function duaHTML(){const c=U.dcat||DCAT[0];return Pn(`<div class="opts">${DCAT.map(x=>P(x,x===c,'dcat')).join('')}</div><span class="sm">${c==='Dua Sureleri'?'Namazda ve gündelik hayatta sık okunan sureler.':c==='Kur’an’dan Dualar'?'Kur’an-ı Kerim’de geçen dualar.':c==='Namaz Duaları'?'Namazda okunan dualar.':'Hz. Peygamber’den nakledilen günlük dualar.'} Arapça metin ve okunuşu birlikte verilmiştir; okunuş, Arapça telaffuzun yerini tutmaz.</span>`)+
DUA.map((d,i)=>d.c===c?duaCard(d,i):'').join('')}
function duaPlay(i){const d=DUA[i];if(!d||!d.q)return;if(QP.on&&QP.dua===i)return qStop();const q=d.q;qStart(q[0],q[1],{w:q[2]||0,stop:[q[3],q[4],q[5]],dua:i})}
