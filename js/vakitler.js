/* ---- Vakitler ---- */
function genSteps(kind,n,mode){if(mz()==='s')return genStepsS(kind,n,mode);const im=mode==='imam'&&kind!=='sunnet',S=[],add=(t,d,x)=>S.push({t,d,x:x||[]}),lb={sunnet:'sünnet',farz:'farz',vitir:'vitir'}[kind];
add('Niyet',im?`Kıbleye dönülür; imama uyarak ${n} rekât ${lb} namazına kalben niyet edilir.`:`Kıbleye dönülür; ${n} rekât ${lb} namazına kalben niyet edilir.`);
add('İftitah Tekbiri','Eller erkeklerde kulak hizasına, kadınlarda omuz hizasına kaldırılıp “Allâhü ekber” denir; eller bağlanır (erkeklerde göbek altı, kadınlarda göğüs üstü).',[X.tek]);
for(let r=1;r<=n;r++){const full=r<=2||kind!=='farz';
if(r===1)add('1. Rekât · Sübhâneke','Sübhâneke okunur.',[X.sub]);
if(im)add(r+'. Rekât · Kıraat','İmam okurken sessizce dinlenir; Fâtiha ve sure okunmaz.');
else add(r+'. Rekât · Kıraat',(r===1?'Eûzü ve besmele çekilir. ':'Besmele çekilir. ')+(full?'Fâtiha ve ardından bir sure (veya en az üç kısa âyet) okunur.':'Yalnızca Fâtiha okunur.'),[r===1?X.euzu:X.bes,X.fat].concat(full?[X.ihl]:[]));
if(kind==='vitir'&&r===3)add('3. Rekât · Kunut','Sure okunduktan sonra eller kulak hizasına kaldırılıp “Allâhü ekber” denir, eller bağlanır ve kunut duaları okunur.',[X.tek,X.k1,X.k2]);
add(r+'. Rekât · Rükû ve Doğrulma','“Allâhü ekber” diyerek rükûya eğilinir ve üç defa rükû tesbihi okunur. '+(im?'İmam “Semiallâhü limen hamideh” derken doğrulunur ve “Rabbenâ lekel-hamd” denir.':'“Semiallâhü limen hamideh” diyerek doğrulunur, ardından “Rabbenâ lekel-hamd” denir.'),im?[X.ruku,X.rab]:[X.ruku,X.semi,X.rab]);
add(r+'. Rekât · Secdeler','“Allâhü ekber” diyerek secdeye gidilir ve üç defa secde tesbihi okunur. “Allâhü ekber” ile kısa bir oturuş yapılır, aynı şekilde ikinci secde yapılır.',[X.secde]);
if(r===n)add('Son Oturuş','Ettehiyyâtü, ardından salavatlar (Allâhümme salli – Allâhümme bârik) ve Rabbenâ duaları okunur.',[X.tah,X.salli,X.barik,X.ra1,X.ra2]);
else if(r===2)add('İlk Oturuş','Oturulur ve yalnızca Ettehiyyâtü okunur; ardından “Allâhü ekber” diyerek ayağa kalkılır.',[X.tah])}
add('Selam','Önce sağa, sonra sola dönerek selam verilir.',[X.sel]);return S}
/* Vakitler aylık takvim olarak çekilip saklanır; ay boyunca internetsiz de doğru vakit gösterilir */
const dkey=d=>pad(d.getDate())+'-'+pad(d.getMonth()+1)+'-'+d.getFullYear();
const tmeth=()=>(S.cc?S.cc==='TR':S.country==='Türkiye')?13:3;
const tloc=()=>S.lat!=null&&S.lon!=null?(+S.lat).toFixed(2)+','+(+S.lon).toFixed(2):S.country+'|'+S.city;
const mkey=(y,mo)=>'mihra-ay-'+tmeth()+'-'+tloc()+'-'+y+'-'+pad(mo);
const monthData=(y,mo)=>{try{return JSON.parse(localStorage.getItem(mkey(y,mo)))}catch(e){return null}};
const dayTimes=d=>{const c=monthData(d.getFullYear(),d.getMonth()+1),k=dkey(d);return c&&c.days[k]?{t:c.days[k],h:c.h&&c.h[k],lat:c.lat!=null?c.lat:S.lat,lon:c.lon!=null?c.lon:S.lon,dy:!!(c.dy&&c.dy[k])}:null};
function pickDay(){const n=new Date(),x=dayTimes(n);if(!x)return false;const tm=dayTimes(new Date(n.getFullYear(),n.getMonth(),n.getDate()+1));T.t=x.t;T.h=x.h;T.tm=tm?tm.t:null;T.lat=x.lat;T.lon=x.lon;T.dy=x.dy;T.day=dkey(n);return true}
const HM=['Muharrem','Safer','Rebiülevvel','Rebiülâhir','Cemâziyelevvel','Cemâziyelâhir','Recep','Şaban','Ramazan','Şevval','Zilkade','Zilhicce'];
const hicri=h=>h?h[0]+' '+HM[h[1]-1]+' '+h[2]:'';
const IMC=[['İmsak','Fajr'],['Güneş','Sunrise'],['Öğle','Dhuhr'],['İkindi','Asr'],['Akşam','Maghrib'],['Yatsı','Isha']];
// İmsakiye: bu ay ve sonraki 11 ay. Kayıtlı olmayan ay açılınca vakitleri çekilir.
async function imsakLoad(){const n=new Date(),b=new Date(n.getFullYear(),n.getMonth()+U.imm,1),y=b.getFullYear(),mo=b.getMonth()+1;if(monthData(y,mo))return;U.imload=1;R();try{await fetchMonth(y,mo)}catch(e){}U.imload=0;R()}
function imsakHTML(){const n=new Date(),b=new Date(n.getFullYear(),n.getMonth()+U.imm,1),y=b.getFullYear(),mo=b.getMonth()+1,c=monthData(y,mo);
const hs=c&&c.h?[...new Set(Object.keys(c.h).sort((p,q)=>p.slice(0,2)-q.slice(0,2)).map(k=>HM[c.h[k][1]-1]+' '+c.h[k][2]))]:[],hm=hs.join(' – ');
const nav=`<div class="hd"><button class="rf" data-a="imm" data-v="${U.imm-1}" aria-label="Önceki ay"${U.imm>0?'':' disabled'}>‹</button><div class="c" style="gap:0"><b>${b.toLocaleDateString('tr-TR',{month:'long',year:'numeric'})}</b><span class="sm">${esc(hm)}</span></div><button class="rf" data-a="imm" data-v="${U.imm+1}" aria-label="Sonraki ay"${U.imm<11?'':' disabled'}>›</button></div>`;
if(!c||!c.days)return nav+`<p class="sm">${U.imload?'Vakitler yükleniyor…':'Bu ayın vakitleri alınamadı; internete bağlanıp tekrar dene.'}</p>`;
const today=dkey(n);
const rows=Object.keys(c.days).sort((p,q)=>p.slice(0,2)-q.slice(0,2)).map(k=>{const t=c.days[k],h=c.h&&c.h[k],d=new Date(y,mo-1,+k.slice(0,2));
return `<tr class="${k===today?'on':''}${h&&h[1]===9?' rm':''}"><td><b>${d.getDate()}</b> ${d.toLocaleDateString('tr-TR',{weekday:'short'})}${h?`<small>${h[0]} ${HM[h[1]-1].slice(0,3)}</small>`:''}</td>${IMC.map(([,x])=>`<td>${esc((t[x]||'--:--').slice(0,5))}</td>`).join('')}</tr>`}).join('');
return nav+`<div class="imw"><table class="imt"><thead><tr><th>Gün</th>${IMC.map(([a])=>`<th>${a}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div><p class="sm">Ramazan günleri altınla işaretlidir. ${Object.keys(c.dy||{}).length?'Vakitler ve hicri tarih Diyanet takviminden alınmıştır.':'Hicri tarih Diyanet takviminden ±1 gün farklı olabilir.'}</p>`}
async function fetchMonth(y,mo){const has=S.lat!=null&&S.lon!=null,m=tmeth();
const u=has?`https://api.aladhan.com/v1/calendar/${y}/${mo}?latitude=${(+S.lat).toFixed(2)}&longitude=${(+S.lon).toFixed(2)}&method=${m}`:`https://api.aladhan.com/v1/calendarByCity/${y}/${mo}?city=${encodeURIComponent(ascii(S.city))}&country=${encodeURIComponent(EN[S.country]||S.country)}&method=${m}`;
const j=await (await fetch(u)).json();if(!Array.isArray(j.data)||!j.data.length)throw 0;const o=monthData(y,mo)||{},dy=o.dy||{},days=o.days||{},h=o.h||{},mt=j.data[0].meta||{};j.data.forEach(x=>{const k=x.date.gregorian.date,hj=x.date.hijri;if(dy[k])return;days[k]=x.timings;if(hj)h[k]=[+hj.day,+hj.month.number,+hj.year]});
try{localStorage.setItem(mkey(y,mo),JSON.stringify({lat:mt.latitude,lon:mt.longitude,days,h,dy}))}catch(e){}}
/* Türkiye: Diyanet İşleri Başkanlığı'nın yayınladığı resmî takvim (yaklaşık 1 aylık). Olmazsa Aladhan hesabı kullanılır. */
const DYU='https://ezanvakti.emushaf.net/',dyn=s=>ascii(String(s||'').toLocaleUpperCase('tr')).replace(/[^A-Z]/g,'');
const dyj=async p=>{const r=await fetch(DYU+p);if(!r.ok)throw 0;return r.json()};
async function dyId(){const dk=S.city+'|'+(S.auto&&S.ilce||'');if(S.dy&&S.dy.k===dk)return S.dy.id;const c=dyn(S.city),sh=(await dyj('sehirler/2')).find(x=>dyn(x.SehirAdi)===c);if(!sh)throw 0;
const il=await dyj('ilceler/'+sh.SehirID),ic=S.auto&&S.ilce?dyn(S.ilce):'',z=(ic&&il.find(x=>dyn(x.IlceAdi)===ic))||il.find(x=>dyn(x.IlceAdi)===c)||il.find(x=>/MERKEZ/.test(dyn(x.IlceAdi)))||il[0];if(!z)throw 0;S.dy={k:dk,id:z.IlceID,n:z.IlceAdi};save();return z.IlceID}
async function fetchDiyanet(){const a=await dyj('vakitler/'+await dyId());if(!Array.isArray(a)||!a.length)throw 0;const by={};
a.forEach(x=>{const p=(x.MiladiTarihKisa||'').split('.');if(p.length!==3)return;const k=p.join('-'),b=by[p[2]+'-'+p[1]]=by[p[2]+'-'+p[1]]||{days:{},h:{}};
b.days[k]={Fajr:x.Imsak,Sunrise:x.Gunes,Dhuhr:x.Ogle,Asr:x.Ikindi,Maghrib:x.Aksam,Isha:x.Yatsi};const hh=(x.HicriTarihKisa||'').split('.').map(Number);if(hh.length===3&&hh.every(n=>n>0))b.h[k]=hh});
Object.keys(by).forEach(mk=>{const y=+mk.slice(0,4),mo=+mk.slice(5),o=monthData(y,mo)||{lat:S.lat,lon:S.lon,days:{},h:{}};o.dy=o.dy||{};o.h=o.h||{};
Object.keys(by[mk].days).forEach(k=>{o.days[k]=by[mk].days[k];o.dy[k]=1;if(by[mk].h[k])o.h[k]=by[mk].h[k]});try{localStorage.setItem(mkey(y,mo),JSON.stringify(o))}catch(e){}})}
function pruneTimes(){const n=new Date(),cur=n.getFullYear()*12+n.getMonth();try{Object.keys(localStorage).forEach(k=>{const m=/^mihra-ay-.*-(\d{4})-(\d{2})$/.exec(k);if(k.indexOf('mihra-t-')===0||m&&(+m[1])*12+(+m[2])-1<cur)localStorage.removeItem(k)})}catch(e){}}
async function loadTimes(){T.status='loading';const n=new Date();
let dy=false;if(tmeth()===13)try{await fetchDiyanet();dy=true}catch(e){}
try{await fetchMonth(n.getFullYear(),n.getMonth()+1);T.status='ok'}catch(e){T.status=dy?'ok':'cache'}
if(!pickDay()){T.t=null;T.tm=null;T.day=null;T.status='error'}
if(U.stage===3&&(U.tab==='Vakitler'||U.tab==='Kıble'))R();
planNotes();widgetSync();pruneTimes();const nx=new Date(n.getFullYear(),n.getMonth()+1,1);if(n.getDate()>=20||monthData(nx.getFullYear(),nx.getMonth()+1)){try{await fetchMonth(nx.getFullYear(),nx.getMonth()+1);if(T.status!=='error')pickDay();planNotes();widgetSync()}catch(e){}}loadDG()}
function nextP(){if(!T.t)return null;const n=new Date(),s=n.getHours()*3600+n.getMinutes()*60+n.getSeconds();const l=PR5.map(([a,b])=>{const m=/(\d+):(\d+)/.exec(T.t[b]||'');return m?{name:a,time:m[1].padStart(2,'0')+':'+m[2],sec:(+m[1])*3600+(+m[2])*60}:null}).filter(Boolean);let x=l.find(i=>i.sec>s),d;if(x)d=x.sec-s;else{const f=T.tm&&/(\d+):(\d+)/.exec(T.tm.Fajr||'');x=f?{name:l[0].name,time:f[1].padStart(2,'0')+':'+f[2],sec:(+f[1])*3600+(+f[2])*60}:l[0];d=86400-s+x.sec}return {name:x.name,time:x.time,left:pad(Math.floor(d/3600))+':'+pad(Math.floor(d%3600/60))+':'+pad(d%60)}}
// Uygulamada yerel konum eklentisi (izin iOS/Android ayarında kalıcıdır); tarayıcıda navigator.geolocation
async function getPos(ask=true){if(GEO){let p=await GEO.checkPermissions().catch(()=>({location:'prompt'}));
if(p.location!=='granted'){if(!ask||p.location==='denied'){U.gperm=p.location;throw 'denied'}p=await GEO.requestPermissions({permissions:['location']}).catch(()=>({location:'denied'}));U.gperm=p.location;if(p.location!=='granted')throw 'denied'}
U.gperm='granted';try{return (await GEO.getCurrentPosition({enableHighAccuracy:false,timeout:15000,maximumAge:60000})).coords}catch(e){throw 'error'}}
return getPosWeb()}
const getPosWeb=()=>new Promise((res,rej)=>{if(!navigator.geolocation||!window.isSecureContext)return rej('unsupported');navigator.geolocation.getCurrentPosition(p=>res(p.coords),e=>rej(e.code===1?'denied':'error'),{timeout:15000,maximumAge:60000})});
// Ters konum: önce BigDataCloud, olmazsa OpenStreetMap (Nominatim). İkisi de olmazsa {fail:true}.
const fetchT=(u,ms=8000)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);return fetch(u,{signal:c.signal}).finally(()=>clearTimeout(t))};
async function geo(la,lo){la=(+la).toFixed(2);lo=(+lo).toFixed(2);const clean=x=>String(x||'').replace(/ (İli|Province|İlçesi|District)$/,'');
try{const j=await (await fetchT(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${la}&longitude=${lo}&localityLanguage=tr`)).json();const cc=j.countryCode||'';if(!cc)throw 0;const c=cc==='TR'?(j.principalSubdivision||j.city):(j.city||j.locality||j.principalSubdivision);return {country:j.countryName||'',cc,city:clean(c)||'Konumum',ilce:cc==='TR'?clean(j.city||j.locality):''}}catch(e){}
try{const j=await (await fetchT(`https://nominatim.openstreetmap.org/reverse?lat=${la}&lon=${lo}&format=jsonv2&accept-language=tr&zoom=10`)).json(),a=j.address||{},cc=(a.country_code||'').toUpperCase();if(!cc)throw 0;const c=cc==='TR'?(a.province||a.state||a.city):(a.city||a.town||a.village||a.state);return {country:a.country||'',cc,city:clean(c)||'Konumum',ilce:cc==='TR'?clean(a.town||a.county||a.city_district||''):''}}catch(e){}
return {country:'',cc:'',city:'Konumum',ilce:'',fail:true}}
// Konum arama ekranı: "Konumunuz aranıyor…" → "Konum bulundu" (k: 'ara' | 'ok' | boş = kapat)
function locOv(k,t){const e=$('#locov');if(!e)return;if(!k){e.className='';e.innerHTML='';return}e.className='on';
e.innerHTML=k==='ara'?`<div class="lob"><div class="spin"></div><b>Konumunuz aranıyor…</b><span class="sm mint">${NATIVE?'Konum izni sorulursa “Uygulamayı Kullanırken İzin Ver”e dokun.':'Tarayıcı izin isterse “İzin ver”e dokun.'}</span></div>`:`<div class="lob"><div class="okc">✓</div><b>Konum bulundu</b><span>${esc(t||'')}</span></div>`}
async function locate(){U.loc='loading';locOv('ara');R();try{const c=await getPos();const g=await geo(c.latitude,c.longitude);Object.assign(S,{lat:c.latitude,lon:c.longitude,auto:true,country:g.country,city:g.city,cc:g.cc,ilce:g.ilce});save();U.loc='ok';U.manual=false;loadTimes();
locOv('ok',(g.ilce&&g.ilce!==g.city?g.ilce+', ':'')+S.city+(S.country?', '+S.country:''));await new Promise(r=>setTimeout(r,1600));locOv();
// Kurulumda konumdan sonra bildirim izni sorulur
if(U.stage===1){U.stage=2;R();if(NATIVE&&LN&&U.nperm!=='granted')nativePerm()}else R()}catch(e){locOv();U.loc='fail';U.locErr=String(e);R()}}
// Yolculuk: uygulama açılınca, öne gelince ve açıkken 10 dakikada bir konuma bakılır.
// ~3 km'den fazla yer değiştirdiysen il/ilçe, Diyanet takvimi, bildirimler ve widget yenilenir.
let locBusy=false,locAt=0;
async function silentLoc(force){if(locBusy||!S.auto)return;if(!force&&Date.now()-locAt<120000)return;locBusy=true;locAt=Date.now();try{
if(!(typeof NATIVE!=='undefined'&&NATIVE)&&navigator.permissions){const p=await navigator.permissions.query({name:'geolocation'});if(p.state!=='granted')return}
const c=await getPos(false),km=S.lat==null?999:Math.hypot((c.latitude-S.lat)*111,(c.longitude-S.lon)*111*Math.cos(c.latitude*Math.PI/180));if(km<3)return;
const g=await geo(c.latitude,c.longitude);if(g.fail){locAt=Date.now()-60000;return}const changed=g.city!==S.city||(g.ilce||'')!==(S.ilce||'')||g.cc!==S.cc;
Object.assign(S,{lat:c.latitude,lon:c.longitude,country:g.country,city:g.city,cc:g.cc,ilce:g.ilce});save();
if(changed){T.t=null;T.status='loading';if(U.stage===3)R();toast('Konum güncellendi: '+(g.ilce&&g.ilce!==g.city?g.ilce+', ':'')+g.city+'. Vakitler yenileniyor…')}
await loadTimes()}catch(e){}finally{locBusy=false}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.setup)silentLoc()});
setInterval(()=>{if(!document.hidden&&S.setup)silentLoc()},600000);
const REG=(()=>{try{const dn=new Intl.DisplayNames(['tr'],{type:'region'}),A='ABCDEFGHIJKLMNOPQRSTUVWXYZ',o=[];for(const a of A)for(const b of A){const c=a+b;let n;try{n=dn.of(c)}catch(e){continue}if(n&&n!==c&&!/^(EU|UN|EZ|XA|XB|AC|CP|DG|EA|IC|TA|QO|ZZ)$/.test(c))o.push([c,n])}return o.sort((x,y)=>x[1].localeCompare(y[1],'tr'))}catch(e){return []}})();
const countryList=q=>{q=ascii(q.toLowerCase()).trim();if(!q)return'';return REG.filter(r=>ascii(r[1].toLowerCase()).includes(q)).slice(0,8).map(r=>`<button data-a="pcountry" data-v="${r[0]}">${esc(r[1])}</button>`).join('')||'<p class="sm">Ülke bulunamadı.</p>'};
const cityList=()=>U.cityRes.length?U.cityRes.map((r,i)=>`<button data-a="pcity" data-v="${i}">${esc(r.name)}${r.admin1?' · '+esc(r.admin1):''}</button>`).join(''):(U.cityMsg?`<p class="sm">${esc(U.cityMsg)}</p>`:'');
let cT;function citySearch(q){clearTimeout(cT);q=q.trim();if(q.length<2||!U.pc){U.cityRes=[];U.cityMsg='';$('#ctl').innerHTML='';return}cT=setTimeout(async()=>{try{const j=await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=10&language=tr&format=json&countryCode=${U.pc.cc}`)).json();U.cityRes=j.results||[];U.cityMsg=U.cityRes.length?'':'Şehir bulunamadı.'}catch(e){U.cityRes=[];U.cityMsg='Arama yapılamadı. İnternet bağlantını kontrol et.'}const e=$('#ctl');if(e)e.innerHTML=cityList()},350)}
const pickHTML=()=>`<b>Ülke</b><input id="cs" placeholder="Ülke ara..." value="${esc(U.pc?U.pc.name:'')}" autocomplete="off"><div id="cl" class="plist"></div><b>Şehir</b><input id="cts" placeholder="${U.pc?'Şehir ara (en az 2 harf)...':'Önce ülke seç'}" ${U.pc?'':'disabled'} autocomplete="off"><div id="ctl" class="plist">${cityList()}</div>`;
const locErr=()=>U.locErr==='denied'?(NATIVE?'Konum izni kapalı. '+setPath('Konum')+(IOSN?' › “Uygulamayı Kullanırken”':'')+' ile açabilir ya da şehrini elle arayabilirsin.':'Konum izni verilmedi. Tarayıcı ayarından izin verebilir ya da şehrini elle arayabilirsin.'):'Konum alınamadı (HTTPS ve açık konum servisi gerekir). Şehrini elle arayabilirsin.';
// İçinde bulunulan vakit ve çıkış saati (Sabah güneş doğunca, Yatsı imsakta çıkar; güneşten öğleye kadar vakit yok)
function curP(){if(!T.t)return null;const n=new Date(),s=n.getHours()*3600+n.getMinutes()*60+n.getSeconds(),tm=x=>{const m=/(\d+):(\d+)/.exec(x||'');return m?{t:m[1].padStart(2,'0')+':'+m[2],sec:(+m[1])*3600+(+m[2])*60}:null};
const F=tm(T.t.Fajr),G=tm(T.t.Sunrise),O=tm(T.t.Dhuhr),I=tm(T.t.Asr),A=tm(T.t.Maghrib),Y=tm(T.t.Isha),F2=tm(T.tm&&T.tm.Fajr)||F;if(!F||!G||!O||!I||!A||!Y)return null;
let c=null;if(s>=F.sec&&s<G.sec)c=['Sabah',F,G,G.sec-s];else if(s>=O.sec&&s<I.sec)c=['Öğle',O,I,I.sec-s];else if(s>=I.sec&&s<A.sec)c=['İkindi',I,A,A.sec-s];else if(s>=A.sec&&s<Y.sec)c=['Akşam',A,Y,Y.sec-s];
else if(s>=Y.sec)c=['Yatsı',Y,F2,86400-s+F2.sec];else if(s<F.sec)c=['Yatsı',Y,F,F.sec-s];if(!c)return s>=G.sec&&s<O.sec?{name:'',txt:'Sabah vakti çıktı: '+G.t+' (güneş doğuşu)',rem:'Öğle vaktinin girişi: '+O.t,urgent:false}:null;
const d=c[3],h=Math.floor(d/3600),m=Math.floor(d%3600/60),k=h?h+' sa'+(m?' '+m+' dk':''):m?m+' dk':'1 dakikadan az';
return {name:c[0],from:c[1].t,to:c[2].t,left:k,urgent:d<1800,txt:`${c[0]} vakti · Girdi: ${c[1].t} · Çıkar: ${c[2].t} (${c[0]==='Sabah'?'güneş doğuşu':c[0]==='Yatsı'?'imsak':PR5.find(p=>p[1]===({Öğle:'Asr',İkindi:'Maghrib',Akşam:'Isha'})[c[0]])[0]+' vakti'})`,rem:`Vaktin çıkmasına ${k} kaldı`}}
const curHTML=()=>{const c=curP();return c?`<div class="curv${c.urgent?' urg':''}" id="cur"><b>🕌 ${c.txt}</b><span>${c.rem}</span></div>`:'<div id="cur"></div>'};
function vVak(){const n=nextP(),doy=Math.floor((Date.now()-new Date(new Date().getFullYear(),0,0))/864e5);
const ai=U.ayi<0?doy%AYET.length:U.ayi,ei=U.esi<0?doy%ESMA.length:U.esi,A=AYET[ai],E=ESMA[ei];
let top=`<div class="c"><div style="font-size:30px;color:var(--gold)">☀︎</div><div class="mint">Sıradaki Namaz</div>`;
if(n){const parts=rk(n.name);if(U.gfor!==n.name){U.gfor=n.name;U.gpart=parts.findIndex(p=>p[2]==='farz');U.gstep=0;U.gopen=false}
top+=`<div class="gl" style="font-size:40px">${n.name}</div><div class="big" id="cd" style="color:var(--cream)">${n.left}</div><div class="mint" id="cdn">${n.time} · Namaza kalan süre</div>${curHTML()}</div><div class="rboxes">${parts.map(p=>`<div class="rbox">${p[0]}<b>${p[1]}</b>rekât</div>`).join('')}</div><button class="wbtn" data-a="guide">📖 Nasıl Kılınır? ${U.guide?'⌃':'⌄'}</button>`;
if(U.guide){const pt=parts[U.gpart]||parts[0],kind=pt[2],mode=kind==='sunnet'?'alone':U.gmode,st=genSteps(kind,pt[1],mode),i=Math.min(U.gstep,st.length-1),s=st[i];
top+=`<div class="gcard"><h3 style="font-size:21px;margin:0">${n.name} Namazı Rehberi</h3><div class="chips">${parts.map((p,k)=>`<button class="chip${k===U.gpart?' on':''}" data-a="gpart" data-v="${k}" style="border:0">${p[0]}<br>${p[1]} rekât</button>`).join('')}</div><div class="seg"><button class="${mode==='alone'?'on':''}" data-a="gmode" data-v="alone">Tek Başına</button><button class="${mode==='imam'?'on':''}" data-a="gmode" data-v="imam">İmamla</button></div>${kind==='sunnet'&&U.gmode==='imam'?'<p class="sm">Sünnetler genellikle tek başına kılınır; bu yüzden tek başına akışı gösteriliyor.</p>':''}<div class="gstep"><div class="hd sm"><span>Adım ${i+1} / ${st.length}</span><span>${pt[1]} rekât · ${pt[0]}</span></div><div class="gbtns">${B('← Önceki','gprev',0,1)}${B(i<st.length-1?'Sonraki →':'Bitir ✓','gnext')}</div><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p>${s.x.length?`<div class="oku"><button data-a="goku"><span>📖 Oku ve Öğren</span><span>${U.gopen?'⌃':'⌄'}</span></button>${U.gopen?s.x.map(x=>`<div class="inner" style="margin:0"><b>${esc(x[0])}</b><div class="ayah" style="font-size:24px">${x[1]}</div><p><b>Okunuş:</b> ${esc(x[2])}</p><p><b>Anlamı:</b> ${esc(x[3])}</p></div>`).join(''):''}</div>`:''}</div><p class="sm">${esc(MZNOTE())}</p></div>`}}
else top+=`<div class="gl" style="font-size:26px">${T.status==='loading'||T.status==='idle'?'Vakitler yükleniyor…':'Vakitler alınamadı'}</div><div class="big">--:--:--</div></div>${B('↻ Vakitleri yenile','reload',0,1)}`;
return Pn(top,1)+`<div class="hint">⌄ Aşağı kaydırarak devam et</div>`+
Pn(`<div class="hd"><h3 style="margin:0">Günün Sözü</h3><button class="rf" data-a="rfa" aria-label="Yenile">⟳</button></div><div class="ar">${A[0]}</div><p class="c">${esc(A[1])}</p><p class="c sm">${esc(A[2])} · Sayfa ${A[3]}</p><p class="c sm mint" style="margin:0;font-size:12px">${ai+1}/${AYET.length}</p>`)+
Pn(`<div class="hd"><span class="gold">Esmaül Hüsna</span><button class="rf" data-a="rfe" aria-label="Yenile">⟳</button></div><div class="gl c" style="font-size:36px">${E[0]}</div><p class="c"><b>${E[1]}</b></p><p class="c mint">${E[2]}.</p>`,1)+
Pn(`<h3>Namaz Vakitleri</h3><span class="sm">${new Date().toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric',weekday:'long'})}${T.h?' · '+esc(hicri(T.h)):''}</span>`+(T.t?PR5.map(([a,b])=>`<div><button class="toggle${n&&n.name===a?' hl':''}" data-a="vrow" data-v="${a}"><b>${a}</b><span><b>${esc((T.t[b]||'--:--').slice(0,5))}</b> ${U.vopen===a?'⌄':'›'}</span></button>${U.vopen===a?`<div class="inner">${rk(a).map(p=>`<div class="hd"><span>${p[0]}</span><b>${p[1]} rekât</b></div>`).join('')}</div>`:''}</div>`).join('')+`<p class="sm">Güneş doğuşu: ${esc((T.t.Sunrise||'--:--').slice(0,5))}</p><p class="sm">${T.status==='cache'?'Çevrimdışı: son kaydedilen vakitler. ':''}${T.dy?'Kaynak: Diyanet İşleri Başkanlığı vakit takvimi. ':'Hesaplanan vakit (Aladhan'+(tmeth()===13?', Diyanet yöntemi':'')+'); 1-2 dakika fark olabilir. '}Satıra dokununca rekât sayıları görünür.</p>`:(T.status==='error'?'<p>Vakitler alınamadı. İnternet bağlantını kontrol edip yenile.</p>':'<p>Vakitler yükleniyor…</p>'))+L('Diyanet resmî namaz vakitleri',D.sources.vakit))+dgHTML()+
Pn(`<button class="toggle" data-a="imsak" style="border:0;padding:0"><b style="font-size:19px">📅 İmsakiye</b><span>${U.imsak?'⌄':'›'}</span></button>`+(U.imsak?imsakHTML():''))}
