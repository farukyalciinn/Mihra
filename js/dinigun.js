/* ---- Dinî günler ve geceler ----
   Tarihler Diyanet hicri takvimine göre (Aladhan, calendarMethod=DIYANET) bir kez alınır ve saklanır.
   İnternet yoksa tarayıcının Ümmü'l-Kurâ takviminden tahmin edilir (±1 gün). */
// [hicri ay, gün, gün farkı (kandiller bir önceki akşam), ad, tür] · tür: k=kandil, t=teravih, b3/b4=bayram gün sayısı
const DG=[[1,1,0,'Hicrî Yılbaşı',''],[1,10,0,'Aşure Günü',''],[3,12,-1,'Mevlid Kandili','k'],[7,1,0,'Üç Ayların Başlangıcı',''],[7,0,0,'Regaib Kandili','k'],
[7,27,-1,'Miraç Kandili','k'],[8,15,-1,'Berat Kandili','k'],[9,1,-1,'İlk Teravih','t'],[9,1,0,'Ramazan Başlangıcı','r'],[9,27,-1,'Kadir Gecesi','k'],
[10,1,-1,'Ramazan Bayramı Arefesi',''],[10,1,0,'Ramazan Bayramı','b3'],[12,10,-1,'Kurban Bayramı Arefesi',''],[12,10,0,'Kurban Bayramı','b4']];
// Kısa açıklamalar (dokununca açılır)
const DGX={
'Hicrî Yılbaşı':'Hicrî takvimin yeni yılı, Muharrem ayının ilk günüdür. Takvim, Hz. Peygamber’in Mekke’den Medine’ye hicretini başlangıç alır.',
'Aşure Günü':'Muharrem’in 10. günüdür. Hz. Peygamber bu gün oruç tutmuş, bir gün öncesi ya da sonrasıyla birlikte tutulmasını tavsiye etmiştir. Kerbela’da Hz. Hüseyin’in şehit edildiği gün olarak da anılır; aşure pişirip komşularla paylaşmak güzel bir gelenektir.',
'Mevlid Kandili':'Hz. Muhammed’in (s.a.v.) dünyaya gelişinin yıl dönümüdür. Salavat getirmek, hayatını ve ahlakını okumak, dua ve ibadetle geçirmek tavsiye edilir.',
'Üç Ayların Başlangıcı':'Recep, Şaban ve Ramazan’dan oluşan mübarek üç ay başlar. Bu dönemde “Allah’ım, Recep ve Şaban’ı bize mübarek kıl, bizi Ramazan’a ulaştır” duası okunur.',
'Regaib Kandili':'Recep ayının ilk cuma gecesidir. “Regaib”, çok değerli ve rağbet edilen şeyler demektir. Gece; dua, tövbe, namaz ve Kur’an ile değerlendirilir.',
'Miraç Kandili':'Hz. Peygamber’in Mescid-i Haram’dan Mescid-i Aksa’ya, oradan da göklere yükseldiği gecedir. Beş vakit namaz bu gece farz kılınmış, Bakara suresinin son iki ayeti bu gece bildirilmiştir.',
'Berat Kandili':'Şaban ayının 15. gecesidir. Berat; kurtuluş, aklanma demektir. Tövbe, bağışlanma dileği ve dua ile geçirilmesi tavsiye edilir.',
'İlk Teravih':'Ramazan’ın ilk gecesidir. Yatsı namazından sonra teravih namazı kılınır; gecenin sonunda ilk sahura kalkılır.',
'Ramazan Başlangıcı':'Oruç ayı Ramazan başlar. Kur’an-ı Kerim bu ayda indirilmeye başlanmıştır. Ramazan orucu, akıllı ve ergenlik çağına girmiş her Müslümana farzdır.',
'Kadir Gecesi':'Kur’an-ı Kerim’in indirilmeye başlandığı gecedir. Kadir suresinde bin aydan daha hayırlı olduğu bildirilir. Namaz, Kur’an, dua ve tövbe ile ihya edilir.',
'Ramazan Bayramı Arefesi':'Bayramdan önceki gündür; akşam son teravih kılınır. Fitre henüz verilmediyse bayram namazından önce verilmesi uygundur.',
'Ramazan Bayramı':'Ramazan orucunu tamamlamanın sevincidir. Sabah bayram namazı kılınır; büyükler ziyaret edilir, akrabalar aranır, küsler barıştırılır.',
'Kurban Bayramı Arefesi':'Zilhicce’nin 9. günüdür; hacılar Arafat’ta vakfeye durur. Bu günün sabah namazından itibaren farz namazlardan sonra teşrik tekbirleri getirilir. Arefe günü orucu faziletlidir.',
'Kurban Bayramı':'Hz. İbrahim’in Allah’a teslimiyetini anan bayramdır. Bayram namazı kılınır; durumu uygun olanlar kurban keser ve etini paylaşır. Teşrik tekbirleri bayramın 4. günü ikindi namazına kadar sürer.'};
const DGM=[1,3,7,8,9,10,12],DGS={list:[]};
if(S.dn&&S.dn.gun==null)S.dn.gun=true;if(S.dn&&S.dn.destek==null)S.dn.destek=true;
const pdk=s=>{const p=s.split('-');return new Date(+p[2],+p[1]-1,+p[0])};
const addD=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const today0=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())};
const ip=d=>{const o={};new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric',year:'numeric'}).formatToParts(d).forEach(p=>{if(/day|month|year/.test(p.type))o[p.type]=+p.value.replace(/\D/g,'')});return [o.day,o.month,o.year]};
const hyNow=()=>{if(T.h)return T.h[2];try{return ip(new Date())[2]}catch(e){return 1448}};
function estStart(y,m){try{const n=today0(),[d,mo,yy]=ip(n),off=Math.round(((y-yy)*12+(m-mo))*29.53)-(d-1);
for(let k=off-5;k<=off+5;k++){const x=addD(n,k),p=ip(x);if(p[0]===1&&p[1]===m&&p[2]===y)return x}}catch(e){}return null}
// Diyanet takvimi henüz yayınlanmamış aylar tahmin edilir ve haftada bir yeniden sorulur
async function dgYear(y){const k='mihra-dg-'+y;let c=null;try{c=JSON.parse(localStorage.getItem(k))}catch(e){}
if(c&&c.m&&(!c.e||Date.now()-c.t<6048e5))return c;const o={m:{},e:{},t:Date.now()};
await Promise.all(DGM.map(async m=>{try{const j=await (await fetch(`https://api.aladhan.com/v1/hToG/01-${pad(m)}-${y}?calendarMethod=DIYANET`)).json();if(!j.data||!j.data.gregorian)throw 0;o.m[m]=j.data.gregorian.date}catch(e){
if(c&&c.m[m]&&!(c.e&&c.e[m])){o.m[m]=c.m[m];return}const x=estStart(y,m);if(x){o.m[m]=dkey(x);o.e[m]=1}}}));
if(!Object.keys(o.e).length)delete o.e;try{localStorage.setItem(k,JSON.stringify(o))}catch(e){}return o}
function dgEvents(o){const r=[];DG.forEach(([m,d,off,name,t])=>{if(!o.m[m])return;const b=pdk(o.m[m]);let g;
if(!d){let f=b;while(f.getDay()!==5)f=addD(f,1);g=addD(f,-1)} // Regaib: ilk cumaya bağlanan gece (perşembe akşamı)
else g=addD(b,d-1+off);r.push({name,t,date:g,days:t==='b3'?3:t==='b4'?4:1,est:!!(o.e&&o.e[m])})});return r}
async function loadDG(){try{const y=hyNow(),t=today0(),a=[];for(const yy of [y,y+1])a.push(...dgEvents(await dgYear(yy)));
DGS.list=a.filter(e=>addD(e.date,e.days-1)>=t).sort((p,q)=>p.date-q.date);if(U.stage===3&&U.tab==='Vakitler')R();planNotes()}catch(e){}}
// Belirli bir günde başlayan dinî günler (bildirim için)
const dgOn=d=>{const k=dkey(d);return DGS.list.filter(e=>dkey(e.date)===k)};
const dgNote=e=>e.t==='k'?[e.name,`Bu akşam ${e.name}. Hayırlı kandiller.`]:e.t==='t'?['İlk Teravih','Bu akşam ilk teravih namazı kılınacak. Hayırlı Ramazanlar.']:e.t==='r'?['Ramazan Başladı','Bugün Ramazan’ın ilk günü. Hayırlı Ramazanlar.']:e.days>1?[e.name,`${e.name}nız mübarek olsun.`]:[e.name,`Bugün ${e.name}.`];
const dgWhen=e=>{const n=Math.round((e.date-today0())/864e5),ev=e.t==='k'||e.t==='t';if(n<=0)return e.days>1&&n<0?'Bayramın '+(1-n)+'. günü':ev?'Bu akşam':'Bugün';if(n===1)return ev?'Yarın akşam':'Yarın';return n+' gün sonra'};
const dgDate=(e,s)=>{const o=s?{day:'numeric',month:'short',weekday:'short'}:{day:'numeric',month:'long',year:'numeric',weekday:'long'},a=e.date.toLocaleDateString('tr-TR',o);
return e.days>1?a+' – '+addD(e.date,e.days-1).toLocaleDateString('tr-TR',s?{day:'numeric',month:'short'}:{day:'numeric',month:'long'}):a+(e.t==='k'||e.t==='t'?(s?' akş.':' akşamı'):'')};
function dgHTML(){const L=DGS.list;if(!L.length)return '';const x=L[0];
const ds=e=>`<p class="dgd">${esc(DGX[e.name]||'')}</p>`;
return Pn(`<h3>Dinî Günler</h3><button class="dgn" data-a="dgo" data-v="c"><span class="gold">${esc(x.name)}</span><b>${esc(dgWhen(x))}</b><span class="sm">${x.est?'≈ ':''}${esc(dgDate(x))}</span><span class="sm">${U.dgo==='c'?'⌃':'Ne günü? Dokun ⌄'}</span></button>${U.dgo==='c'?ds(x):''}`+
`<button class="toggle" data-a="dgall" style="border:0;padding:8px 0"><span>Yaklaşan tüm günler</span><span>${U.dg?'⌄':'›'}</span></button>`+
(U.dg?`<div class="dgt">${L.slice(0,16).map((e,i)=>`<button class="dgr${U.dgo===String(i)?' on':''}" data-a="dgo" data-v="${i}"><span>${esc(e.name)}</span><span>${e.est?'≈ ':''}${esc(dgDate(e,1))} ${U.dgo===String(i)?'⌃':'⌄'}</span></button>${U.dgo===String(i)?ds(e):''}`).join('')}</div>`:'')+
`<p class="sm">Tarihler Diyanet hicri takvimine göre hesaplanır.${L.some(e=>e.est)?' ≈ işaretliler Diyanet henüz açıklamadığı için tahminidir; ±1 gün fark olabilir.':''} Kandil geceleri, yazan günün akşamı başlar.</p>`)}
