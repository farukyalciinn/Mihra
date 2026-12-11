/* Ortak yardımcılar, kalıcı durum (S), arayüz durumu (U) ve küçük HTML üreticileri */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ascii=s=>s.replace(/İ/g,'I').replace(/ı/g,'i').replace(/ç/g,'c').replace(/Ç/g,'C').replace(/ş/g,'s').replace(/Ş/g,'S').replace(/ğ/g,'g').replace(/Ğ/g,'G').replace(/ü/g,'u').replace(/Ü/g,'U').replace(/ö/g,'o').replace(/Ö/g,'O');
const pad=n=>String(n).padStart(2,'0');
const init={setup:false,country:'Türkiye',city:'İstanbul',counts:{},savedLessons:[],completed:[],goal:33,zikir:'Sübhanallah',esma:0,meal:true,wp:{hours:2,color:'#FFFFFF'},lat:null,lon:null,cc:'',auto:false,np:{on:true,list:{Sabah:true,Öğle:true,İkindi:true,Akşam:true,Yatsı:true},sound:'ezan',vib:'uzun',before:0},dn:{ayet:true,hadis:true,esma:true,dua:false,time:'09:00'}};
let S=Object.assign({},init);try{S=Object.assign(S,JSON.parse(localStorage.getItem('mihra-v1')||'{}'))}catch(e){}
// Eski sürümlerden kalan, artık kullanılmayan alanları temizle
["notifications","daily","favZ","favD","custom","page","bookmarks","lastSurah"].forEach(k=>delete S[k]);
const save=()=>{try{localStorage.setItem('mihra-v1',JSON.stringify(S))}catch(e){}};
// Görünüm boyutu: yazı, buton ve kutular birlikte büyür (sayfa yakınlaştırması). Telefonun kendi yazı boyutu Android tarafında yok sayılır.
const OLCEK=[[90,'Küçük'],[100,'Standart'],[115,'Büyük'],[130,'Çok büyük']];
const olcekUygula=()=>{const z=OLCEK.some(([k])=>k===S.olcek)?S.olcek:100;document.documentElement.style.zoom=z===100?'':String(z/100)};olcekUygula();
const U={stage:S.setup?3:0,tab:'Vakitler',settings:false,lcat:'İbadet',lesson:'',step:0,guide:false,gpart:0,gstep:0,gmode:'alone',gopen:false,gfor:'',vopen:'',imsak:false,imm:0,ayi:-1,esi:-1,stab:'Konum',abt:'',reader:0,lq:'',eopen:false,ww:0,wst:'zumrut',fs:S.fs||22,loc:'idle',locErr:'',manual:false,pc:null,cityRes:[],cityMsg:''};
const T={status:'idle',t:null,lat:null,lon:null};
const K={aligned:false,heading:null,st:'idle',on:false,msg:''};
const iosPerm=typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function';
const Q={loading:false,pg:{}};
let toastT;const toast=m=>{const e=$('#toast');e.textContent=m;e.style.display='block';clearTimeout(toastT);toastT=setTimeout(()=>e.style.display='none',3800)};
const P=(l,on,a,v)=>`<button class="pill${on?' on':''}" data-a="${a}" data-v="${esc(v==null?l:v)}">${esc(l)}</button>`;
const B=(l,a,v,o)=>`<button class="btn${o?' out':''}" data-a="${a}" data-v="${esc(v==null?'':v)}">${esc(l)}</button>`;
const Pn=(h,d)=>`<section class="panel${d?' dark':''}">${h}</section>`;
const L=(l,u)=>`<a href="${u}" target="_blank" rel="noopener">${l} ↗</a>`;
const has=(f,x)=>S[f].includes(x);
