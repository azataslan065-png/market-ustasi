'use strict';
/* ---------- çekirdek: yardımcılar, renderer, girdi, ses ---------- */
const $=id=>document.getElementById(id);
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
const wrapA=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};
const fmt=n=>'₺'+(Math.round(n*100)/100).toLocaleString('tr-TR',{minimumFractionDigits:0,maximumFractionDigits:2});
const MOB=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)||innerWidth<800;
const SET=Object.assign({vol:70,gfx:MOB?1:2,fps:60,sens:1},(()=>{try{return JSON.parse(localStorage.getItem('mu_set')||'{}')}catch(e){return{}}})());
const saveSet=()=>{try{localStorage.setItem('mu_set',JSON.stringify(SET))}catch(e){}};
const renderer=new THREE.WebGLRenderer({antialias:!MOB,powerPreference:'high-performance',preserveDrawingBuffer:true});
renderer.outputEncoding=THREE.sRGBEncoding;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
document.body.insertBefore(renderer.domElement,document.body.firstChild);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9fd0f0);scene.fog=new THREE.Fog(0x9fd0f0,40,130);
const cam=new THREE.PerspectiveCamera(70,1,.1,300);cam.rotation.order='YXZ';
function applyGfx(){const pr=[.75,Math.min(devicePixelRatio,1.25),Math.min(devicePixelRatio,2)][SET.gfx];renderer.setPixelRatio(pr);renderer.shadowMap.enabled=SET.gfx>0;sun.castShadow=SET.gfx>0;renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',()=>applyGfx());
const hemi=new THREE.HemisphereLight(0xdfeeff,0x887766,.75);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff2dc,.9);sun.position.set(-18,30,22);sun.castShadow=true;sun.shadow.mapSize.set(MOB?1024:2048,MOB?1024:2048);
{const s=sun.shadow.camera;s.left=-26;s.right=26;s.top=22;s.bottom=-22;s.near=1;s.far=90;sun.shadow.bias=-.0006}scene.add(sun,sun.target);
applyGfx();
/* ---------- ses ---------- */
const AU={ctx:null,on:true};
function auInit(){if(AU.ctx)return;try{AU.ctx=new (window.AudioContext||window.webkitAudioContext)();AU.m=AU.ctx.createGain();AU.m.connect(AU.ctx.destination)}catch(e){}if(AU.m)AU.m.gain.value=SET.vol/100}
function tone(f,t,g,type,glide){if(!AU.ctx||!AU.on)return;const c=AU.ctx,o=c.createOscillator(),gg=c.createGain();o.type=type||'sine';o.frequency.value=f;if(glide)o.frequency.exponentialRampToValueAtTime(glide,c.currentTime+t);gg.gain.setValueAtTime(g,c.currentTime);gg.gain.exponentialRampToValueAtTime(.001,c.currentTime+t);o.connect(gg);gg.connect(AU.m);o.start();o.stop(c.currentTime+t)}
const SND={beep(){tone(1500,.09,.16,'square')},coin(){tone(1200,.12,.2,'square');setTimeout(()=>tone(1800,.3,.2,'square'),80)},click(){tone(700,.05,.1,'square')},ok(){[523,659,784].forEach((f,i)=>setTimeout(()=>tone(f,.25,.18,'triangle'),i*90))},bad(){tone(180,.3,.2,'sawtooth',90)},door(){tone(880,.15,.12,'sine');setTimeout(()=>tone(660,.25,.12,'sine'),130)},thud(){tone(90,.2,.3,'sine',50)},pop(){tone(500,.05,.1,'triangle',900)}};
/* ---------- girdi ---------- */
const IN={mx:0,mz:0,yaw:0,pitch:0,keys:{},act:false,actEdge:false,run:false,crouch:false,lookId:null,lx:0,ly:0};
{
  const joy=$('joy'),knob=joy.querySelector('i');let jid=null;
  const jset=e=>{const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=(e.clientX-cx)/(r.width/2),dy=(e.clientY-cy)/(r.height/2);const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m}IN.mx=dx;IN.mz=dy;knob.style.transform=`translate(${dx*38}px,${dy*38}px)`};
  joy.addEventListener('pointerdown',e=>{jid=e.pointerId;joy.setPointerCapture(jid);jset(e);e.preventDefault()});
  joy.addEventListener('pointermove',e=>{if(e.pointerId===jid)jset(e)});
  const jend=e=>{if(e.pointerId===jid){jid=null;IN.mx=IN.mz=0;knob.style.transform=''}};joy.addEventListener('pointerup',jend);joy.addEventListener('pointercancel',jend);
  const cv=renderer.domElement;
  cv.addEventListener('pointerdown',e=>{if(IN.lookId!==null||UIOPEN())return;IN.lookId=e.pointerId;IN.lx=e.clientX;IN.ly=e.clientY;IN.ltap=performance.now();IN.lmoved=0;cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',e=>{if(e.pointerId!==IN.lookId)return;const dx=e.clientX-IN.lx,dy=e.clientY-IN.ly;IN.lx=e.clientX;IN.ly=e.clientY;IN.lmoved+=Math.abs(dx)+Math.abs(dy);const k=.0052*SET.sens;IN.yaw-=dx*k;IN.pitch=clamp(IN.pitch-dy*k,-1.2,1.2)});
  const lend=e=>{if(e.pointerId===IN.lookId){IN.lookId=null}};cv.addEventListener('pointerup',lend);cv.addEventListener('pointercancel',lend);
  const act=$('act');const ad=e=>{IN.act=true;IN.actEdge=true;e.preventDefault()},au=()=>{IN.act=false};
  act.addEventListener('pointerdown',ad);act.addEventListener('pointerup',au);act.addEventListener('pointercancel',au);act.addEventListener('pointerleave',au);
  $('rbRun').onclick=()=>{IN.run=!IN.run;$('rbRun').classList.toggle('on',IN.run)};
  $('rbCr').onclick=()=>{IN.crouch=!IN.crouch;$('rbCr').classList.toggle('on',IN.crouch)};
  addEventListener('keydown',e=>{IN.keys[e.code]=true;if(e.code==='KeyE'||e.code==='Space'){if(!IN.act)IN.actEdge=true;IN.act=true}if(e.code==='KeyC')$('rbCr').click();if(e.code==='KeyT')$('btab').click()});
  addEventListener('keyup',e=>{IN.keys[e.code]=false;if(e.code==='KeyE'||e.code==='Space')IN.act=false});
  cv.addEventListener('mousedown',e=>{if(e.button===2)return});
}
let _uiopen=null;const UIOPEN=()=>_uiopen&&_uiopen();

/* ---------- veri: ürünler, müşteri tipleri, kayıt, ekonomi ---------- */
const CATS=['Meyve','Sebze','Fırın','İçecek','Süt & Yumurta','Dondurma','Et & Balık','Atıştırmalık','Kuru Gıda','Temizlik','Ev','Oyuncak','Elektronik','Evcil Hayvan','Kozmetik','Bebek'];
const CCOL={'Meyve':0xe8503a,'Sebze':0x5cb84a,'Fırın':0xd8a050,'İçecek':0x3a9ad8,'Süt & Yumurta':0xf0f0f0,'Dondurma':0x9adcf0,'Et & Balık':0xc8403a,'Atıştırmalık':0xe8b020,'Kuru Gıda':0xb88a50,'Temizlik':0x4ad0b0,'Ev':0x8a8a9a,'Oyuncak':0xd860c0,'Elektronik':0x4a5a7a,'Evcil Hayvan':0xa87a4a,'Kozmetik':0xe890b0,'Bebek':0xa8c8f0};
// ad, kategori, ikon, maliyet, fiyat, seviye, SKT(gün), soğuk(0 normal,1 buzdolabı,2 dondurucu), raf kapasitesi
const BASE=[
['Elma','Meyve','🍎',5,8,1,8,0,12],['Muz','Meyve','🍌',9,14,1,6,0,12],['Portakal','Meyve','🍊',6,10,1,8,0,12],['Çilek','Meyve','🍓',14,22,3,4,1,8],['Üzüm','Meyve','🍇',12,19,2,5,0,10],['Karpuz','Meyve','🍉',20,30,4,6,0,4],['Limon','Meyve','🍋',7,11,1,10,0,12],
['Domates','Sebze','🍅',7,11,1,7,0,12],['Salatalık','Sebze','🥒',5,8,1,7,0,12],['Patates','Sebze','🥔',4,7,1,20,0,14],['Soğan','Sebze','🧅',3,6,1,25,0,14],['Biber','Sebze','🌶️',8,13,2,6,0,12],['Havuç','Sebze','🥕',5,8,2,12,0,12],['Marul','Sebze','🥬',6,10,2,4,1,8],
['Ekmek','Fırın','🍞',4,7,1,2,0,12],['Simit','Fırın','🥯',3,6,2,1,0,12],['Börek','Fırın','🥐',12,20,3,2,0,8],['Pasta','Fırın','🍰',30,48,4,3,1,6],
['Su','İçecek','💧',2,4,1,999,0,16],['Kola','İçecek','🥤',8,13,1,300,0,12],['Meyve Suyu','İçecek','🧃',7,12,1,200,0,12],['Soda','İçecek','🫧',4,7,1,300,0,14],['Gazoz','İçecek','🍾',5,9,2,300,0,12],['Enerji İçeceği','İçecek','⚡',15,25,4,300,0,10],
['Süt','Süt & Yumurta','🥛',9,14,1,7,1,10],['Ayran','Süt & Yumurta','🥛',4,7,1,10,1,12],['Yoğurt','Süt & Yumurta','🍶',13,20,1,12,1,10],['Peynir','Süt & Yumurta','🧀',38,58,2,20,1,8],['Tereyağı','Süt & Yumurta','🧈',45,68,3,25,1,8],['Yumurta','Süt & Yumurta','🥚',40,60,1,20,0,8],
['Çubuk Dondurma','Dondurma','🍦',6,12,2,90,2,12],['Kutu Dondurma','Dondurma','🍨',35,55,3,90,2,8],['Dondurulmuş Pizza','Dondurma','🍕',45,70,4,90,2,6],['Dondurulmuş Sebze','Dondurma','🥦',20,32,3,90,2,8],
['Kıyma','Et & Balık','🥩',85,125,3,4,1,6],['Tavuk','Et & Balık','🍗',50,78,3,5,1,6],['Sucuk','Et & Balık','🌭',70,105,4,30,1,6],['Balık','Et & Balık','🐟',60,95,5,3,1,6],
['Cips','Atıştırmalık','🥔',9,15,1,120,0,12],['Çikolata','Atıştırmalık','🍫',7,13,1,200,0,14],['Bisküvi','Atıştırmalık','🍪',6,11,1,200,0,14],['Kraker','Atıştırmalık','🥨',5,9,2,150,0,14],['Kuruyemiş','Atıştırmalık','🥜',25,40,3,150,0,10],['Sakız','Atıştırmalık','🍬',3,6,1,300,0,16],['Gofret','Atıştırmalık','🧇',4,8,1,200,0,14],
['Makarna','Kuru Gıda','🍝',7,12,1,400,0,14],['Pirinç','Kuru Gıda','🍚',28,42,1,400,0,8],['Bulgur','Kuru Gıda','🌾',20,32,1,400,0,8],['Un','Kuru Gıda','🌾',25,38,1,300,0,8],['Şeker','Kuru Gıda','🍚',22,34,1,500,0,8],['Ayçiçek Yağı','Kuru Gıda','🫒',60,88,2,300,0,6],['Çay','Kuru Gıda','🍵',40,60,1,400,0,8],['Kahve','Kuru Gıda','☕',35,55,2,300,0,8],['Salça','Kuru Gıda','🥫',18,28,1,300,0,10],['Mercimek','Kuru Gıda','🫘',24,38,2,400,0,8],
['Deterjan','Temizlik','🧴',50,78,1,999,0,6],['Sabun','Temizlik','🧼',11,18,1,999,0,14],['Çamaşır Suyu','Temizlik','🧴',18,29,1,999,0,8],['Bulaşık Deterjanı','Temizlik','🧴',22,35,1,999,0,8],['Peçete','Temizlik','🧻',9,15,1,999,0,12],['Tuvalet Kağıdı','Temizlik','🧻',40,62,1,999,0,8],['Yumuşatıcı','Temizlik','🧴',32,50,3,999,0,6],
['Ampul','Ev','💡',12,20,2,999,0,12],['Pil','Ev','🔋',15,25,2,999,0,12],['Mum','Ev','🕯️',8,14,2,999,0,12],['Çakmak','Ev','🔥',6,11,1,999,0,14],['Çöp Poşeti','Ev','🛍️',14,22,1,999,0,10],['Tava','Ev','🍳',120,185,5,999,0,4],['Termos','Ev','🫖',90,140,5,999,0,4],
['Top','Oyuncak','⚽',28,45,2,999,0,6],['Oyuncak Bebek','Oyuncak','🪆',55,90,3,999,0,6],['Oyuncak Araba','Oyuncak','🚗',35,58,3,999,0,8],['Yapım Seti','Oyuncak','🧱',140,220,5,999,0,4],['Puzzle','Oyuncak','🧩',45,70,4,999,0,6],
['Kulaklık','Elektronik','🎧',85,135,4,999,0,5],['Şarj Kablosu','Elektronik','🔌',30,50,3,999,0,8],['Powerbank','Elektronik','🔋',110,170,5,999,0,5],['Bluetooth Hoparlör','Elektronik','🔊',160,250,6,999,0,4],['El Feneri','Elektronik','🔦',28,45,3,999,0,8],
['Kedi Maması','Evcil Hayvan','🐱',32,50,2,999,0,8],['Köpek Maması','Evcil Hayvan','🐶',48,75,2,999,0,6],['Kedi Kumu','Evcil Hayvan','🪣',35,55,3,999,0,6],['Balık Yemi','Evcil Hayvan','🐠',8,14,3,999,0,12],
['Şampuan','Kozmetik','🧴',26,42,2,999,0,8],['Diş Macunu','Kozmetik','🪥',14,23,1,999,0,12],['Parfüm','Kozmetik','🧪',110,175,5,999,0,4],['Ruj','Kozmetik','💄',40,65,4,999,0,8],['Deodorant','Kozmetik','🧴',28,45,2,999,0,10],['Tıraş Köpüğü','Kozmetik','🪒',22,35,3,999,0,8],
['Bebek Bezi','Bebek','👶',115,165,2,999,0,4],['Bebek Maması','Bebek','🍼',32,50,2,400,0,8],['Biberon','Bebek','🍼',35,55,3,999,0,6],['Islak Mendil','Bebek','🧻',14,22,2,999,0,10],['Bebek Şampuanı','Bebek','🧴',24,38,3,999,0,8]
];
const FRESH=new Set(['Meyve','Sebze','Fırın','Et & Balık']);
const PRODS=[],PBY={};
BASE.forEach((b,bi)=>{[0,1,2].forEach(t=>{if(t===0&&FRESH.has(b[1]))return;
  const m=[.8,1,1.45][t],n=t===0?'Ekonomik '+b[0]:t===2?(FRESH.has(b[1])?'Organik ':'Premium ')+b[0]:b[0];
  const p={id:'p'+bi+'_'+t,bi,n,cat:b[1],ic:b[2],cost:Math.round(b[3]*m*10)/10,price:Math.round(b[4]*m*10)/10,lvl:b[5]+(t===2?2:0),exp:b[6],cold:b[7],cap:b[8],tier:t,col:CCOL[b[1]]};
  PRODS.push(p);PBY[p.id]=p})});
/* müşteri tipleri */
const CTYPES=[
 {id:'normal',n:'Müşteri',ic:'🙂',col:0x4a7ab0,w:30,pat:80,items:[2,5],spd:1,card:.45,sens:1,bag:.4},
 {id:'aceleci',n:'Aceleci',ic:'😤',col:0xd04a3a,w:12,pat:35,items:[1,3],spd:1.5,card:.6,sens:.8,bag:.2},
 {id:'sabirli',n:'Sabırlı',ic:'😌',col:0x6ab06a,w:12,pat:140,items:[3,6],spd:.9,card:.4,sens:1.1,bag:.6},
 {id:'sinirli',n:'Sinirli',ic:'😠',col:0x8a2a2a,w:8,pat:45,items:[2,5],spd:1.1,card:.4,sens:1.4,bag:.3,mad:2},
 {id:'zengin',n:'Zengin',ic:'🤑',col:0xd8b030,w:6,pat:70,items:[3,6],spd:1,card:.85,sens:.4,bag:.8,prem:1},
 {id:'aile',n:'Çocuklu Aile',ic:'👨‍👩‍👧',col:0xe08a3a,w:9,pat:90,items:[6,11],spd:.85,card:.5,sens:1,bag:.7,fam:1},
 {id:'yasli',n:'Yaşlı',ic:'👵',col:0x9a8ab0,w:8,pat:160,items:[2,5],spd:.6,card:.1,sens:1.3,bag:.5},
 {id:'ogrenci',n:'Öğrenci',ic:'🎒',col:0x3ab0b0,w:10,pat:60,items:[2,4],spd:1.2,card:.5,sens:1.6,bag:.1,cheap:1},
 {id:'toplu',n:'Toplu Alışverişçi',ic:'🛒',col:0x7a4ab0,w:5,pat:120,items:[10,18],spd:.8,card:.7,sens:1,bag:.9,bulk:1}
];
const CTBY={};CTYPES.forEach(c=>CTBY[c.id]=c);
/* teçhizat (raf) yerleşimi */
const FXD=[];
{const xs=[-9,-6,-3,0];
 xs.forEach((x,i)=>{FXD.push({id:'gA'+(i+1),type:'gond',x,z:-4,rot:0,cost:900+i*100,lvl:1+i,own:i<2,cold:0},{id:'gB'+(i+1),type:'gond',x,z:1,rot:0,cost:1000+i*100,lvl:2+i,own:false,cold:0});
  FXD.push({id:'fr'+(i+1),type:'fridge',x,z:-8.3,rot:0,cost:1800+i*300,lvl:1+i*2,own:i===0,cold:1})});
 [5,8].forEach((x,i)=>FXD.push({id:'fz'+(i+1),type:'freezer',x,z:-8.0,rot:0,cost:2400+i*500,lvl:2+i*2,own:i===0,cold:2}))}
FXD.forEach(f=>{f.ns=f.type==='gond'?12:f.type==='fridge'?8:6});
const FXBY={};FXD.forEach(f=>FXBY[f.id]=f);
/* kayıt */
const SKEY='marketustasi1';
function newSave(){const S={v:1,money:5000,day:1,time:8*60,xp:0,rep:3,infl:1,fx:{},price:{},orders:[],boxes:[],trend:{},supp:{},stats:{cust:0,sold:0,income:0,expense:0,lost:0,best:0},today:{cust:0,income:0,expense:0,lost:0,sold:0},nextDeliv:0,log:[],upg:{},staff:[],cats:{},quest:{},ach:{},camp:null,ten:{}};
  FXD.forEach(f=>{S.fx[f.id]={own:f.own?1:0,slots:Array.from({length:f.ns},()=>({p:'',n:0,ex:0}))}});return S}
let SAVE=newSave();
function loadSave(){try{const s=JSON.parse(localStorage.getItem(SKEY)||'null');if(s&&s.v===1){const b=newSave();SAVE=Object.assign(b,s);SAVE.today=Object.assign(b.today,s.today);SAVE.stats=Object.assign(b.stats,s.stats);FXD.forEach(f=>{if(!SAVE.fx[f.id])SAVE.fx[f.id]=b.fx[f.id]});return true}}catch(e){}return false}
const save=()=>{try{localStorage.setItem(SKEY,JSON.stringify(SAVE))}catch(e){}};
/* ekonomi */
const level=()=>Math.min(30,1+Math.floor(Math.sqrt(SAVE.xp/40)));
const xpForLevel=l=>(l-1)*(l-1)*40;
const trendOf=pid=>{const t=SAVE.trend[PBY[pid].bi];return t==null?1:t};
const suppOf=pid=>{const t=SAVE.supp[PBY[pid].bi];return t==null?1:t};
const mref=pid=>PBY[pid].price*SAVE.infl*trendOf(pid);                     // piyasa fiyatı
let buyCost=pid=>Math.round(PBY[pid].cost*SAVE.infl*suppOf(pid)*10)/10; // tedarik maliyeti
const myPrice=pid=>SAVE.price[pid]!=null?SAVE.price[pid]:Math.round(PBY[pid].price*SAVE.infl*10)/10;
const unlocked=p=>p.lvl-(SAVE.cats[p.cat]?2:0)<=level();
function addMoney(n,kind){SAVE.money+=n;if(n>0){SAVE.today.income+=n;SAVE.stats.income+=n}else{SAVE.today.expense-=n;SAVE.stats.expense-=n}}

/* kampanya, özel günler, araştırma */
const campPrice=pid=>{const c=SAVE.camp;let p=myPrice(pid);if(c&&c.until>=SAVE.day&&PBY[pid].cat===c.cat)p=Math.round(p*(1-c.pct/100)*10)/10;return p};
const EVENTS=[{d:5,n:'🎉 Bayram',cats:['Atıştırmalık','Kuru Gıda','Süt & Yumurta'],mul:1.5},{d:12,n:'🎒 Okul Açılışı',cats:['Atıştırmalık','İçecek','Oyuncak'],mul:1.3},{d:20,n:'☀️ Sıcak Hava',cats:['İçecek','Dondurma','Meyve'],mul:1.4},{d:27,n:'🎄 Yılbaşı',cats:['İçecek','Atıştırmalık','Elektronik','Kozmetik'],mul:1.5}];
const todayEvent=()=>{const d=((SAVE.day-1)%30)+1;return EVENTS.find(e=>d>=e.d&&d<e.d+2)||null};
const seasonName=()=>['İlkbahar','Yaz','Sonbahar','Kış'][Math.floor((SAVE.day-1)/30)%4];

/* ---------- dünya: market binası, raflar, kasa ---------- */
const W={col:[],fx:{},slotMeshes:[],boxes:[],reg:{x:9,z:3.9},rp:{x:8.5,z:2.7},cashier:{x:9,z:5.4},door:{x:-6,z:9},deliv:{x:-10.2,z:6.2},bin:{x:-11.2,z:-2}};
const MX=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8,metalness:.05},o||{}));
function bx(w,h,d,c,x,y,z,par,o){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),c.isMaterial?c:MX(c,o));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;(par||scene).add(m);return m}
function addCol(x,z,hw,hd,id){const c={x,z,hw,hd,id};W.col.push(c);return c}
const _tx={};
function emojiTex(ic){if(_tx[ic])return _tx[ic];const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.font='46px serif';g.textAlign='center';g.textBaseline='middle';g.fillText(ic,32,36);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return _tx[ic]=t}
function textTex(txt,w,h,fg,bg,font){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h)}g.fillStyle=fg;g.font=font||'bold 64px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,h/2+4);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t}
const slotMat={};const smat=c=>slotMat[c]||(slotMat[c]=MX(c,{roughness:.6}));
function buildWorld(){
  // zemin (market) + kaldırım + yol
  const ft=document.createElement('canvas');ft.width=ft.height=128;{const g=ft.getContext('2d');g.fillStyle='#d9d5c8';g.fillRect(0,0,128,128);g.fillStyle='#c4bfaf';g.fillRect(0,0,64,64);g.fillRect(64,64,64,64)}
  const ftx=new THREE.CanvasTexture(ft);ftx.wrapS=ftx.wrapT=THREE.RepeatWrapping;ftx.repeat.set(12,10);ftx.encoding=THREE.sRGBEncoding;
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(24,18),new THREE.MeshStandardMaterial({map:ftx,roughness:.35,metalness:.1}));fl.rotation.x=-Math.PI/2;fl.position.set(0,0,0);fl.receiveShadow=true;scene.add(fl);
  bx(80,.2,16,0x8a8a8a,0,-.12,17.5);      // kaldırım+yol alanı
  bx(80,.2,10,0x3a3a40,0,-.1,27);        // yol
  for(let i=-6;i<=6;i++)bx(2.2,.02,.25,0xf0e060,i*6,.02,27);
  bx(80,.2,40,0x6a8a5a,0,-.2,-30);        // arka çim
  // duvarlar
  const wl=0xe8e2d4,wh=3.6;
  bx(24.4,wh,.4,wl,0,wh/2,-9.2);          // arka
  bx(.4,wh,18.4,wl,-12.2,wh/2,0);         // sol
  bx(.4,wh,18.4,wl,12.2,wh/2,0);          // sağ
  // ön duvar: kapı boşluğu x -7..-5
  bx(5,wh,.4,wl,-9.5,wh/2,9.2);bx(.4,.9,.4,wl,-7.2,wh-.45,9.2);bx(2,1,.4,wl,-6,wh-.5,9.2);
  bx(1.5,wh,.4,wl,-4.25,wh/2,9.2);bx(1.5,wh,.4,wl,11.25,wh/2,9.2);
  bx(4.6,.9,.4,wl,-2.5,.45,9.2);bx(4.6,.9,.4,wl,6.5,.45,9.2);bx(5,.9,.4,wl,10,.45,9.2);       // vitrin altı
  bx(14,.7,.4,wl,3.5,wh-.35,9.2);                                                              // vitrin üstü
  const gl=new THREE.Mesh(new THREE.BoxGeometry(14,2.0,.08),new THREE.MeshStandardMaterial({color:0x9fd0f0,transparent:true,opacity:.25,roughness:.05,metalness:.3}));gl.position.set(3.5,1.9,9.2);scene.add(gl);
  bx(.2,2.0,.2,0x555a60,-2.5,1.9,9.2);bx(.2,2.0,.2,0x555a60,6.5,1.9,9.2);
  // tavan + lambalar
  bx(24.4,.3,18.4,0xf4f4ee,0,wh+.15,0);
  for(let x=-9;x<=9;x+=6)for(let z=-6;z<=6;z+=6){const l=bx(3.2,.1,.5,MX(0xffffff,{emissive:0xfff4d8,emissiveIntensity:1.2}),x,wh-.02,z);l.castShadow=false}
  const pl=new THREE.PointLight(0xfff0d8,.5,28);pl.position.set(-5,3.1,-2);scene.add(pl);const pl2=pl.clone();pl2.position.set(6,3.1,2);scene.add(pl2);
  // tabela
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(9,1.4),new THREE.MeshBasicMaterial({map:textTex('MARKET USTASI',512,80,'#fff','#c8281c','bold 56px system-ui')}));sg.position.set(3.5,wh+1.2,9.45);scene.add(sg);W.sign=sg;
  bx(9.2,1.6,.2,0x333333,3.5,wh+1.2,9.35);
  // kapı çerçevesi
  bx(.15,3,.3,0x444444,-7,1.5,9.2);bx(.15,3,.3,0x444444,-5,1.5,9.2);
  W.doorGlass=new THREE.Mesh(new THREE.BoxGeometry(2,2.6,.06),new THREE.MeshStandardMaterial({color:0xaee0ff,transparent:true,opacity:.28}));W.doorGlass.position.set(-6,1.4,9.2);scene.add(W.doorGlass);
  // çevre binalar
  [[-30,-4],[-18,-12],[22,-14],[34,-2],[-34,12],[34,16]].forEach(([x,z],i)=>bx(10+i%3*3,10+i*2,10,[0xb0a090,0xa09ab0,0x90a0a0,0xb09a90,0xa0a090,0x9aa8b8][i],x,5+i,z-10-(i>3?0:12)));
  // teslimat bölgesi işareti + kapı
  bx(3.2,.02,3.2,0xf0c020,W.deliv.x,.02,W.deliv.z).material.transparent=false;
  const dl=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.6),new THREE.MeshBasicMaterial({map:textTex('TESLİMAT',256,64,'#222','#f0c020','bold 36px system-ui')}));dl.position.set(W.deliv.x,.04,W.deliv.z+2.0);dl.rotation.x=-Math.PI/2;scene.add(dl);
  // çöp kovası
  bx(.7,.9,.7,0x3a5a3a,W.bin.x,.45,W.bin.z);addCol(W.bin.x,W.bin.z,.4,.4);
  // kasa tezgâhı
  const cnt=bx(4.2,1.0,.9,0x4a4a52,9,.5,3.95);addCol(9,3.95,2.1,.5);bx(4.2,.08,1.0,0xd8d8d8,9,1.04,3.95);
  bx(.5,.35,.4,0x222222,7.9,1.25,3.95);                         // barkod okuyucu
  const scr=bx(.5,.4,.08,MX(0x222222,{emissive:0x22aa66,emissiveIntensity:.8}),9.2,1.4,4.2);                      // ekran
  bx(1.6,.05,.7,0x333333,10.1,1.08,3.95);                         // bant
  bx(.8,.8,.5,0x6a6a70,11.2,.4,4.5);                              // yan dolap
  // kasiyer sandalyesi
  bx(.5,.1,.5,0x333333,9,.55,5.0);bx(.5,.6,.1,0x333333,9,.9,5.28);
  // arka duvarda saat
  const ck=new THREE.Mesh(new THREE.CircleGeometry(.5,24),new THREE.MeshBasicMaterial({color:0xfafafa}));ck.position.set(-1,2.8,-8.98);scene.add(ck);
  W.clockHand=new THREE.Mesh(new THREE.BoxGeometry(.05,.4,.02),new THREE.MeshBasicMaterial({color:0x111}));W.clockHand.position.set(-1,2.8,-8.96);W.clockHand.geometry.translate(0,.2,0);scene.add(W.clockHand);
  // tır (teslimat arabası)
  W.truck=buildTruck();W.truck.position.set(-30,0,13.5);scene.add(W.truck);
  // raflar
  FXD.forEach(f=>buildFixture(f));
  rebuildCols();
}
function buildTruck(){const g=new THREE.Group();bx(7,2.6,2.6,0xe8e8e8,0,1.9,0,g);bx(2,2,2.5,0xc0392b,4.5,1.5,0,g);bx(.3,.9,2.2,0x9ec8e8,5.6,1.8,0,g);[[-2,1.3],[-2,-1.3],[2,1.3],[2,-1.3],[4.5,1.2],[4.5,-1.2]].forEach(p=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.4,12),MX(0x222));w.rotation.x=Math.PI/2;w.position.set(p[0],.55,p[1]);g.add(w)});
  const t=new THREE.Mesh(new THREE.PlaneGeometry(4.5,1.2),new THREE.MeshBasicMaterial({map:textTex('MARKET TEDARİK',512,128,'#fff','#2a6ac4','bold 54px system-ui')}));t.position.set(0,2,1.32);g.add(t);const t2=t.clone();t2.position.z=-1.32;t2.rotation.y=Math.PI;g.add(t2);return g}
function buildFixture(f){
  const g=new THREE.Group();g.position.set(f.x,0,f.z);scene.add(g);const F={f,g,slots:[],acc:[],ghost:null};W.fx[f.id]=F;
  const SL=SAVE.fx[f.id].slots;
  if(f.type==='gond'){
    bx(3,.1,1.2,0x555a60,0,.05,0,g);[.1,.75,1.4,2.05].forEach(y=>bx(2.9,.05,1.1,0xcfd2d6,0,y,0,g));bx(.08,2.1,1.2,0x555a60,-1.5,1.05,0,g);bx(.08,2.1,1.2,0x555a60,1.5,1.05,0,g);bx(.08,2.1,1.2,0x555a60,0,1.05,0,g);
    for(let side=0;side<2;side++)for(let lv=0;lv<3;lv++)for(let c=0;c<2;c++){const i=side*6+lv*2+c;const sx=-.75+c*1.5,sy=.13+lv*.65,sz=side?-.3:.3;makeSlot(F,i,sx,sy,sz,side?Math.PI:0,.55,.5)}
    F.acc=[{x:f.x,z:f.z+1.35,side:0},{x:f.x,z:f.z-1.35,side:1}];
  }else if(f.type==='fridge'){
    bx(3,2.3,.9,0x9aa8b4,0,1.15,-.1,g);bx(.08,2.1,.9,0x8a98a4,-1.5,1.15,-.1,g);bx(.08,2.1,.9,0x8a98a4,1.5,1.15,-.1,g);
    for(let lv=0;lv<4;lv++)for(let c=0;c<2;c++){const i=lv*2+c;makeSlot(F,i,-.75+c*1.5,.18+lv*.52,.15,0,.45,.5)}
    F.acc=[{x:f.x,z:f.z+1.3,side:0}];
    const gl=new THREE.Mesh(new THREE.PlaneGeometry(2.9,2.1),new THREE.MeshStandardMaterial({color:0xcfeaf6,transparent:true,opacity:.18}));gl.position.set(0,1.15,.5);g.add(gl);
  }else{
    bx(3,.8,1.2,0xe8e8f0,0,.4,0,g);bx(2.8,.06,1.0,MX(0xbfe6f4,{transparent:true,opacity:.4}),0,.86,0,g);
    for(let r=0;r<2;r++)for(let c=0;c<3;c++){const i=r*3+c;makeSlot(F,i,-1+c*1,.5,-.25+r*.5,0,.3,.4)}
    F.acc=[{x:f.x,z:f.z+1.3,side:0}];
  }
  // alınmamış: yarı saydam taşıyıcı
  F.tag=new THREE.Sprite(new THREE.SpriteMaterial({map:textTex('🛒 SATIN AL',256,64,'#fff','rgba(0,0,0,.6)','bold 30px system-ui'),transparent:true,depthTest:false}));F.tag.scale.set(1.5,.375,1);F.tag.position.set(0,2.8,0);F.tag.renderOrder=9;g.add(F.tag);
  g.visible=true;refreshFixture(F);
}
function makeSlot(F,i,x,y,z,rotY,h,d){
  const m=new THREE.Mesh(new THREE.BoxGeometry(.7,h,d),smat(0xaaaaaa));m.castShadow=true;
  const hold=new THREE.Group();hold.position.set(x,y,z);hold.rotation.y=rotY;F.g.add(hold);
  m.position.set(0,h/2,0);hold.add(m);
  m.userData={fx:F.f.id,i,h,d};m.visible=false;F.slots[i]={mesh:m,h,d,hold};W.slotMeshes.push(m);
}
const ptex={};
function prodMat(p,bad){const k=p.id+(bad?'b':'');if(ptex[k])return ptex[k];const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');
  const col='#'+(bad?0x5a6a2a:p.col).toString(16).padStart(6,'0');g.fillStyle=col;g.fillRect(0,0,96,96);g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=5;g.strokeRect(2,2,92,92);g.fillStyle='rgba(255,255,255,.28)';g.fillRect(6,6,84,20);
  g.font='54px serif';g.textAlign='center';g.textBaseline='middle';g.fillText(bad?'🤢':p.ic,48,56);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,2);return ptex[k]=new THREE.MeshStandardMaterial({map:t,roughness:.55})}
function refreshSlot(fid,i){
  const F=W.fx[fid],S=SAVE.fx[fid].slots[i],s=F.slots[i];if(!s)return;const m=s.mesh;
  if(!S.p||S.n<=0){m.visible=false;return}
  const p=PBY[S.p];m.visible=true;m.material=prodMat(p,S.ex<0);const fill=clamp(S.n/p.cap,.15,1);m.scale.set(1,1,fill);m.position.z=-s.d*(1-fill)/2;
}
function refreshFixture(F){const own=SAVE.fx[F.f.id].own;F.tag.visible=!own;
  F.g.children.forEach(c=>{if(c!==F.tag&&c.isMesh)c.visible=!!own});
  F.slots.forEach((s,i)=>{if(!own){s.mesh.visible=false}else refreshSlot(F.f.id,i);s.hold.visible=!!own});
  F.g.children.forEach(c=>{if(c.isGroup)c.visible=!!own});
  if(!own){if(!F.ghost){F.ghost=new THREE.Mesh(new THREE.BoxGeometry(F.f.type==='freezer'?3:3,F.f.type==='gond'?2:F.f.type==='fridge'?2.3:.9,F.f.type==='gond'?1.2:1),new THREE.MeshBasicMaterial({color:0x4ac8e8,transparent:true,opacity:.1,depthWrite:false}));F.ghost.position.y=F.f.type==='gond'?1:F.f.type==='fridge'?1.15:.45;F.g.add(F.ghost)}F.ghost.visible=true}else if(F.ghost)F.ghost.visible=false}
function rebuildCols(){
  W.col=W.col.filter(c=>!c.id||!c.id.startsWith('fx:'));
  // duvarlar
  const base=[[0,-9.2,12.4,.3],[-12.2,0,.3,9.2],[12.2,0,.3,9.2],[-9.5,9.2,2.5,.3],[3.6,9.2,8.6,.3]];
  W.walls=base;
  FXD.forEach(f=>{if(SAVE.fx[f.id].own)W.col.push({x:f.x,z:f.z+(f.type==='gond'?0:.0),hw:1.55,hd:f.type==='gond'?.65:.55,id:'fx:'+f.id})});
  buildGrid();
}
/* navigasyon ızgarası (A*) */
const GX0=-12,GZ0=-9.5,GS=.5,GW=48,GH=52;let GRID=null;
function buildGrid(){
  GRID=new Uint8Array(GW*GH);
  const blk=(x,z,hw,hd,m)=>{const i0=Math.floor((x-hw-m-GX0)/GS),i1=Math.floor((x+hw+m-GX0)/GS),j0=Math.floor((z-hd-m-GZ0)/GS),j1=Math.floor((z+hd+m-GZ0)/GS);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(i>=0&&i<GW&&j>=0&&j<GH)GRID[j*GW+i]=1};
  W.walls.forEach(w=>blk(w[0],w[1],w[2],w[3],.25));
  W.col.forEach(c=>{if(c.id&&c.id.startsWith('fx:'))blk(c.x,c.z,c.hw,c.hd,.35);else if(c.id==='cnt'||true)blk(c.x,c.z,c.hw,c.hd,.25)});
  // kapı aralığını aç
  for(let j=Math.floor((8.7-GZ0)/GS);j<=Math.floor((9.8-GZ0)/GS);j++)for(let i=Math.floor((-6.9-GX0)/GS);i<=Math.floor((-5.1-GX0)/GS);i++)GRID[j*GW+i]=0;
  // dış sınır: dükkân dışı yürünebilir şerit z 9.8..14, x -14..14 (ızgara x ≥ -12) ; yan bloklar
}
function pathTo(sx,sz,tx,tz){
  const gi=(x,z)=>[clamp(Math.floor((x-GX0)/GS),0,GW-1),clamp(Math.floor((z-GZ0)/GS),0,GH-1)];
  let [si,sj]=gi(sx,sz),[ti,tj]=gi(tx,tz);
  const near=(i,j)=>{if(!GRID[j*GW+i])return[i,j];for(let r=1;r<6;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const x=i+a,y=j+b;if(x>=0&&y>=0&&x<GW&&y<GH&&!GRID[y*GW+x])return[x,y]}return[i,j]};
  [si,sj]=near(si,sj);[ti,tj]=near(ti,tj);
  const N=GW*GH,g=new Float32Array(N).fill(1e9),from=new Int32Array(N).fill(-1),closed=new Uint8Array(N);
  const heap=[];const push=(k,f)=>{heap.push([f,k]);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}};
  const pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let a=2*i+1,b=a+1,m=i;if(a<heap.length&&heap[a][0]<heap[m][0])m=a;if(b<heap.length&&heap[b][0]<heap[m][0])m=b;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return t};
  const s=sj*GW+si,t=tj*GW+ti;g[s]=0;push(s,0);
  while(heap.length){const [,k]=pop();if(closed[k])continue;closed[k]=1;if(k===t)break;const ki=k%GW,kj=(k/GW)|0;
    for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const ni=ki+di,nj=kj+dj;if(ni<0||nj<0||ni>=GW||nj>=GH)continue;const nk=nj*GW+ni;if(GRID[nk]||closed[nk])continue;if(di&&dj&&(GRID[kj*GW+ni]||GRID[nj*GW+ki]))continue;
      const c=g[k]+((di&&dj)?1.414:1);if(c<g[nk]){g[nk]=c;from[nk]=k;push(nk,c+Math.hypot(ni-ti,nj-tj))}}}
  if(from[t]<0&&s!==t)return[{x:tx,z:tz}];
  const out=[];let k=t;while(k>=0&&k!==s){out.push({x:GX0+(k%GW+.5)*GS,z:GZ0+((k/GW|0)+.5)*GS});k=from[k]}out.reverse();
  // sadeleştir: aynı doğrultudaki noktaları at
  const sm=[];let last=null;for(let i=0;i<out.length;i++){const p=out[i],n=out[i+1];if(!last||!n||Math.abs((p.x-last.x)*(n.z-p.z)-(p.z-last.z)*(n.x-p.x))>.01){sm.push(p)}last=p}
  sm.push({x:tx,z:tz});return sm;
}

/* ---------- oyuncu, etkileşim, koliler, teslimat ---------- */
const P={x:8.6,z:6.2,y:1.65,vy:0,carry:null,sp:0,bob:0,hold:0};
IN.yaw=0;
function colResolve(x,z,r){
  W.col.forEach(c=>{const dx=x-c.x,dz=z-c.z,ox=c.hw+r-Math.abs(dx),oz=c.hd+r-Math.abs(dz);if(ox>0&&oz>0){if(ox<oz)x+=ox*Math.sign(dx||1);else z+=oz*Math.sign(dz||1)}});
  W.walls.forEach(c=>{const dx=x-c[0],dz=z-c[1],ox=c[2]+r-Math.abs(dx),oz=c[3]+r-Math.abs(dz);if(ox>0&&oz>0){if(ox<oz)x+=ox*Math.sign(dx||1);else z+=oz*Math.sign(dz||1)}});
  return[x,z];
}
function playerMove(dt){
  let mx=IN.mx,mz=IN.mz;const k=IN.keys;if(k.KeyW||k.ArrowUp)mz-=1;if(k.KeyS||k.ArrowDown)mz+=1;if(k.KeyA||k.ArrowLeft)mx-=1;if(k.KeyD||k.ArrowRight)mx+=1;
  const m=Math.hypot(mx,mz);if(m>1){mx/=m;mz/=m}
  const run=IN.run||k.ShiftLeft,spd=(IN.crouch?1.5:run?5.2:3.3)*(P.carry?.88:1);
  const fx=-Math.sin(IN.yaw),fz=-Math.cos(IN.yaw),rx=Math.cos(IN.yaw),rz=-Math.sin(IN.yaw);
  let vx=(fx*-mz+rx*mx)*spd,vz=(fz*-mz+rz*mx)*spd;
  let nx=P.x+vx*dt,nz=P.z+vz*dt;[nx,nz]=colResolve(nx,nz,.35);
  if(nz<9.4){nx=clamp(nx,-11.6,11.6);nz=Math.max(nz,-8.6)}else{nx=clamp(nx,-44,44);nz=Math.min(nz,40.5)}
  P.x=nx;P.z=nz;P.sp=Math.hypot(vx,vz);P.bob+=P.sp*dt*2.2;
  const th=IN.crouch?1.0:1.65;P.y+=(th-P.y)*Math.min(1,dt*9);
  cam.position.set(P.x,P.y+Math.sin(P.bob)*.03*(P.sp>0?1:0),P.z);cam.rotation.set(IN.pitch,IN.yaw,0);
}
/* koliler */
const boxMat=new THREE.MeshStandardMaterial({color:0xb98a52,roughness:.9});
function makeBoxMesh(pid){const g=new THREE.Group();const m=new THREE.Mesh(new THREE.BoxGeometry(.7,.5,.5),boxMat);m.position.y=.25;m.castShadow=true;g.add(m);
  const p=PBY[pid];const l=new THREE.Mesh(new THREE.PlaneGeometry(.34,.34),new THREE.MeshBasicMaterial({map:emojiTex(p.ic),transparent:true}));l.position.set(0,.27,.26);g.add(l);const l2=l.clone();l2.position.z=-.26;l2.rotation.y=Math.PI;g.add(l2);
  const lid=new THREE.Mesh(new THREE.BoxGeometry(.72,.03,.52),MX(p.col));lid.position.y=.51;g.add(lid);return g}
function spawnBoxMesh(b){if(b.mesh)scene.remove(b.mesh);b.mesh=makeBoxMesh(b.pid);b.mesh.position.set(b.x,b.y||0,b.z);b.mesh.rotation.y=b.r||0;scene.add(b.mesh)}
function delivSpot(i){const c=i%4,r=(i/4|0)%4,l=(i/16|0);return{x:W.deliv.x-1+c*.8,z:W.deliv.z-1+r*.7,y:l*.52}}
let BOXES=[];
function rebuildBoxes(){BOXES.forEach(b=>b.mesh&&scene.remove(b.mesh));BOXES=SAVE.boxes.map(b=>{const o=Object.assign({},b);spawnBoxMesh(o);return o});}
function syncBoxSave(){SAVE.boxes=BOXES.map(b=>({pid:b.pid,n:b.n,x:b.x,z:b.z,y:b.y||0,r:b.r||0}))}
function nearBox(){let best=null,bd=1.9;BOXES.forEach(b=>{const d=Math.hypot(b.x-P.x,b.z-P.z);if(d<bd){bd=d;best=b}});return best}
function deliverOrders(){
  const nowAbs=SAVE.day*1440+SAVE.time;const due=SAVE.orders.filter(o=>o.at<=nowAbs);const rest=SAVE.orders.filter(o=>!due.includes(o));
  if(!due.length){SAVE.orders=rest;return 0}
  SAVE.orders=rest;let cnt=0;
  due.forEach(o=>{let left=o.n;const pc=PBY[o.pid];const per=Math.max(pc.cap*2,12);while(left>0){const n=Math.min(per,left);left-=n;const sp=delivSpot(BOXES.length);const b={pid:o.pid,n,x:sp.x,z:sp.z,y:sp.y,r:0,ex:pc.exp};spawnBoxMesh(b);BOXES.push(b);cnt++}});
  syncBoxSave();return cnt;
}
/* raf işlemleri */
function fxNear(){let best=null,bd=3.4;FXD.forEach(f=>{if(!SAVE.fx[f.id].own)return;const F=W.fx[f.id];F.acc.forEach(a=>{const d=Math.hypot(a.x-P.x,a.z-P.z);if(d<bd){bd=d;best={F,a,d}}})});return best}
function slotUnderCrosshair(F){
  const rc=new THREE.Raycaster();rc.setFromCamera({x:0,y:0},cam);rc.far=4.2;
  const ms=F.slots.map(s=>s.mesh).filter(m=>m.visible||true);
  // görünmeyen (boş) rafları da seçebilmek için geçici görünür yap
  const vis=ms.map(m=>m.visible);ms.forEach(m=>{m.visible=true});const h=rc.intersectObjects(ms,false);ms.forEach((m,i)=>m.visible=vis[i]);
  return h.length?h[0].object.userData.i:-1;
}
function stockInto(fid,pid,n,exDays){ // rafa dizer; yerleştirilen adedi döndürür
  const F=SAVE.fx[fid],f=FXBY[fid],p=PBY[pid];if(f.cold!==p.cold)return 0;let put=0;
  const trySlot=(S,i)=>{if(put>=n)return;const room=p.cap-S.n;if(room<=0)return;const k=Math.min(room,n-put);if(S.n===0){S.p=pid;S.ex=exDays}else S.ex=Math.min(S.ex,exDays);S.n+=k;put+=k;refreshSlot(fid,i)};
  F.slots.forEach((S,i)=>{if(S.p===pid&&S.n>0)trySlot(S,i)});F.slots.forEach((S,i)=>{if(S.n===0)trySlot(S,i)});return put;
}
function fxAccepts(fid,pid){return FXBY[fid].cold===PBY[pid].cold}

/* ---------- müşteri yapay zekâsı ---------- */
const CUS=[];let custId=0;
const QX=8.5,QZ0=2.7,QDZ=1.15;
const qPos=i=>({x:QX,z:QZ0-QDZ*i});
function bubbleMat(ic){return new THREE.SpriteMaterial({map:emojiTex(ic),transparent:true,depthTest:false})}
function makeCustomerMesh(t){
  const g=new THREE.Group();const skin=pick([0xe8c39a,0xd2a074,0x9c6a44,0xf0d2b4]);const hairc=pick([0x2a1a10,0x5a3a1a,0x8a8a8a,0xd8b060,0x111]);
  const sc=t.id==='yasli'?.95:t.id==='ogrenci'?.97:1;
  const body=new THREE.Mesh(new THREE.BoxGeometry(.5,.7,.3),MX(t.col));body.position.y=1.15;body.castShadow=true;g.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.17,12,10),MX(skin));head.position.y=1.68;head.castShadow=true;g.add(head);
  const hair=new THREE.Mesh(new THREE.SphereGeometry(.18,10,8,0,Math.PI*2,0,Math.PI/2),MX(hairc));hair.position.y=1.7;g.add(hair);
  const lg=new THREE.Group(),ll=new THREE.Mesh(new THREE.BoxGeometry(.2,.8,.22),MX(0x2a3040)),rl=ll.clone();ll.position.set(-.14,.4,0);rl.position.set(.14,.4,0);g.add(ll,rl);g.userData.ll=ll;g.userData.rl=rl;
  [-1,1].forEach(s=>{const a=new THREE.Mesh(new THREE.BoxGeometry(.14,.55,.16),MX(t.col));a.position.set(s*.33,1.18,0);g.add(a)});
  g.scale.setScalar(sc);
  const bub=new THREE.Sprite(bubbleMat(t.ic));bub.scale.set(.5,.5,1);bub.position.y=2.35;bub.renderOrder=10;g.add(bub);g.userData.bub=bub;
  if(t.fam){const k=new THREE.Mesh(new THREE.BoxGeometry(.3,.5,.2),MX(0xe84a8a));k.position.set(.5,.75,.1);g.add(k);const kh=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),MX(skin));kh.position.set(.5,1.12,.1);g.add(kh)}
  return g;
}
function wantList(t){
  const L=level(),pool=PRODS.filter(p=>unlocked(p)&&hasStockOrKnown(p));const n=ri(t.items[0],t.items[1]);const out=[];
  let cand=pool.length?pool:PRODS.filter(p=>p.lvl<=1&&p.tier===1);
  if(t.cheap)cand=cand.filter(p=>p.tier===0||p.price<20);if(!cand.length)cand=pool;
  if(t.prem){const pr=cand.filter(p=>p.tier===2);if(pr.length>3)cand=cand.concat(pr,pr)}
  if(t.fam){const f=cand.filter(p=>['Oyuncak','Atıştırmalık','Bebek','Süt & Yumurta'].includes(p.cat));if(f.length)cand=cand.concat(f,f)}
  // kampanya kategorisine ağırlık
  if(SAVE.camp&&SAVE.camp.until>=SAVE.day){const f=cand.filter(p=>p.cat===SAVE.camp.cat);if(f.length)cand=cand.concat(f,f,f)}
  {const ev=todayEvent();if(ev){const f=cand.filter(p=>ev.cats.includes(p.cat));if(f.length)cand=cand.concat(f,f,f)}}
  for(let i=0;i<n;i++){const p=pick(cand);if(out.some(o=>o.pid===p.id))continue;out.push({pid:p.id,q:t.bulk?ri(2,4):(p.price<30?ri(1,3):1),got:0,st:0})}
  return out;
}
function hasStockOrKnown(p){return true}
function findStock(pid){ // ürünü içeren raf+slot (en çok stok)
  let best=null;FXD.forEach(f=>{const X=SAVE.fx[f.id];if(!X.own)return;X.slots.forEach((S,i)=>{if(S.p===pid&&S.n>0&&(!best||S.n>best.S.n))best={fid:f.id,i,S}})});return best}
function spawnCustomer(){
  if(CUS.length>=maxCust())return;
  const tot=CTYPES.reduce((a,c)=>a+c.w,0);let r=Math.random()*tot,t=CTYPES[0];for(const c of CTYPES){if((r-=c.w)<=0){t=c;break}}
  const mesh=makeCustomerMesh(t);const x=-6+rnd(-.5,.5),z=14;mesh.position.set(x,0,z);scene.add(mesh);
  const c={id:++custId,t,mesh,x,z,st:'enter',path:[],pat:t.pat,pat0:t.pat,want:wantList(t),wi:-1,cart:[],sat:1,tm:0,spd:t.spd*rnd(.9,1.1),pay:Math.random()<t.card?'kart':'nakit',bag:Math.random()<t.bag,miss:0,qi:-1,tt:0};
  setPath(c,-6,7.6);CUS.push(c);SND.door();if(typeof thiefCheck==='function')thiefCheck(c);
}
const maxCust=()=>4+Math.floor(level()*1.2)+(SAVE.upg.big?4:0);
function setPath(c,x,z){c.path=pathTo(c.x,c.z,x,z)}
function sayTxt(c,txt){const b=c.mesh.userData.bub;b.material=new THREE.SpriteMaterial({map:textTex(txt,320,80,'#222','#fff','bold 34px system-ui'),transparent:true,depthTest:false});b.scale.set(1.5,.375,1);b.visible=true;c.bubT=2.6;c.txtB=1}
function say(c,ic,t){if(c.txtB){c.mesh.userData.bub.scale.set(.5,.5,1);c.txtB=0}c.mesh.userData.bub.material=bubbleMat(ic);c.mesh.userData.bub.visible=true;c.bubT=t||2.2}
function custMove(c,dt){
  if(!c.path.length)return true;const p=c.path[0];const dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz);const sp=1.5*c.spd;
  if(d<.12){c.path.shift();return !c.path.length}
  const s=Math.min(d,sp*dt);c.x+=dx/d*s;c.z+=dz/d*s;const ty=Math.atan2(dx,dz);c.mesh.rotation.y+=wrapA(ty-c.mesh.rotation.y)*Math.min(1,dt*8);
  c.mesh.userData.ll.rotation.x=Math.sin(c.tm*8*c.spd)*.6;c.mesh.userData.rl.rotation.x=-Math.sin(c.tm*8*c.spd)*.6;return false;
}
function leave(c,happy){c.st='leave';c.happy=happy;setPath(c,-6,14.5)}
function updCustomer(c,dt){
  c.tm+=dt;if(c.bubT!=null){c.bubT-=dt;if(c.bubT<=0){c.bubT=null;c.mesh.userData.bub.visible=false}}
  switch(c.st){
  case 'enter':if(custMove(c,dt)){c.st='shop';c.wi=-1;c.wait=.3}break;
  case 'shop':{
    c.pat-=dt*.25;
    if(c.walking){if(custMove(c,dt)){c.walking=false;c.st='pick';c.wait=.7}break}
    c.wait-=dt;if(c.wait>0)break;
    c.wi++;if(c.wi>=c.want.length){finishShopping(c);break}
    const w=c.want[c.wi],p=PBY[w.pid];const st=findStock(w.pid);
    if(!st){w.st=2;c.miss++;sayTxt(c,p.n+' bitmiş!');c.wait=.5;SAVE.today.lost+=1;noteMiss(w.pid);break}
    const ratio=campPrice(w.pid)/mref(w.pid);const lim=1.12+.2/c.t.sens;
    if(ratio>lim){w.st=3;say(c,'💸');c.wait=.6;c.sat-=.12;break}
    if(ratio>1.0&&Math.random()<(ratio-1)*3*c.t.sens){w.st=3;say(c,'💸');c.wait=.6;c.sat-=.08;break}
    w.fid=st.fid;w.slot=st.i;const F=W.fx[st.fid];const a=F.acc.reduce((b,q)=>Math.hypot(q.x-c.x,q.z-c.z)<Math.hypot(b.x-c.x,b.z-c.z)?q:b);
    c.path=pathTo(c.x,c.z,a.x+rnd(-.5,.5),a.z+(a.side===1?-.05:.05));c.walking=true;break}
  case 'pick':{c.wait-=dt;if(c.wait>0)break;const w=c.want[c.wi],S=SAVE.fx[w.fid].slots[w.slot];
    if(S.p===w.pid&&S.n>0){const k=Math.min(w.q,S.n);S.n-=k;if(S.n<=0){S.p='';S.ex=0}refreshSlot(w.fid,w.slot);const bad=S.ex<0&&S.p;const pr=campPrice(w.pid);c.cart.push({pid:w.pid,q:k,pr,bad:S.ex<0});w.st=1;SND.pop();if(S.ex<0){c.sat-=.5;say(c,'🤢');SAVE.today.lost+=0}}
    else{w.st=2;say(c,'😕');c.miss++;noteMiss(w.pid)}
    c.st='shop';c.wait=.2;break}
  case 'toq':{c.pat-=dt*(c.t.mad||1);if(c.walking){if(custMove(c,dt)){c.walking=false}}else{ // sıraya yürü
      const q=qPos(c.qi);const d=Math.hypot(q.x-c.x,q.z-c.z);if(d>.15&&!c.path.length)c.path=pathTo(c.x,c.z,q.x,q.z);if(c.path.length)custMove(c,dt);else{c.mesh.rotation.y+=wrapA(0-c.mesh.rotation.y)*Math.min(1,dt*6)}}
    const front=CUS.filter(o=>o.st==='toq').sort((a,b)=>a.qi-b.qi);if(c.qi>0&&front.indexOf(c)<c.qi){c.qi=front.indexOf(c);c.path=[]}
    if(c.pat<c.pat0*.35&&!c.warned){c.warned=1;say(c,'😠',3)}
    if(c.pat<=0){say(c,'🤬');c.sat=0;SAVE.today.lost+=c.cart.length;SAVE.stats.lost+=1;logEv('😠 '+c.t.n+' sıradan sıkılıp gitti');c.cart=[];leave(c,false)}
    break}
  case 'steal':stealTick(c,dt);break;
  case 'leave':if(custMove(c,dt)){scene.remove(c.mesh);c.dead=true;rateDone(c)}break;
  }
  c.mesh.position.set(c.x,0,c.z);
}
const missCount={};function noteMiss(pid){missCount[pid]=(missCount[pid]||0)+1}
function finishShopping(c){
  if(c.thief&&c.cart.length){c.st='steal';c.path=pathTo(c.x,c.z,-6,14.5);return}
  if(!c.cart.length){say(c,'😞');c.sat=.2;leave(c,false);logEv('😞 '+c.t.n+' aradığını bulamadı');return}
  c.st='toq';c.qi=CUS.filter(o=>o.st==='toq').length;c.path=[];const q=qPos(c.qi);c.path=pathTo(c.x,c.z,q.x,q.z);
}
function rateDone(c){
  // memnuniyet → itibar (hareketli ortalama)
  let s=clamp(c.sat-c.miss*.12-(typeof DIRT!=='undefined'?Math.min(.3,DIRT.length*.03):0),0,1);if(c.happy===false)s=Math.min(s,.25);
  const star=1+4*s;SAVE.rep=SAVE.rep*.97+star*.03;SAVE.stats.cust++;SAVE.today.cust++;
}
function frontCustomer(){const q=CUS.filter(o=>o.st==='toq');q.sort((a,b)=>a.qi-b.qi);const f=q[0];if(f&&Math.hypot(f.x-qPos(0).x,f.z-qPos(0).z)<.5&&!f.path.length)return f;return null}
function logEv(t){SAVE.log.unshift(t);if(SAVE.log.length>30)SAVE.log.pop()}
let spawnT=0;
function custTick(dt){
  const open=isOpen();
  if(open){spawnT-=dt;if(spawnT<=0){const hr=SAVE.time/60;const peak=(hr>=12&&hr<14)||(hr>=17&&hr<20)?1.7:1;const repM=.55+.17*SAVE.rep;const campM=(SAVE.camp&&SAVE.camp.until>=SAVE.day?1.35:1)*(todayEvent()?todayEvent().mul:1)*(SAVE.upg.loyal?1.12:1)*rivalMul();const priceM=1/(.6+.4*avgPriceIdx());spawnT=(12/(peak*repM*campM*priceM))*rnd(.7,1.3)/(1+level()*.04);spawnCustomer()}}
  CUS.forEach(c=>updCustomer(c,dt));
  for(let i=CUS.length-1;i>=0;i--)if(CUS[i].dead)CUS.splice(i,1);
}
function avgPriceIdx(){let s=0,n=0;FXD.forEach(f=>{const X=SAVE.fx[f.id];if(!X.own)return;X.slots.forEach(S=>{if(S.p&&S.n>0){s+=myPrice(S.p)/mref(S.p);n++}})});return n?clamp(s/n,.6,1.6):1}

/* ---------- arayüz: HUD, tablet, kasa ---------- */
const UIs={tablet:'tablet',co:'co',sum:'sum',pause:'pause'};
let PAUSED=true,tab='ord',selCat='Hepsi',cart={};
_uiopen=()=>['tablet','co','sum','pause','start'].some(i=>$(i).style.display==='flex');
function toast(t,ms){const e=$('toast');e.textContent=t;e.style.opacity=1;clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.opacity=0,ms||1800)}
const rowUI=(par,l,sub,btn)=>{const d=document.createElement('div');d.className='row';d.innerHTML=`<div>${l}${sub?`<small>${sub}</small>`:''}</div>`;if(btn)d.appendChild(btn);par.appendChild(d);return d};
const mkBtn=(t,f,dis,cls)=>{const b=document.createElement('button');b.className='go'+(cls?' '+cls:'');b.textContent=t;b.disabled=!!dis;b.onclick=()=>{f();SND.click()};return b};
function openOv(id){$(id).style.display='flex';PAUSED=true}
function closeOv(id){$(id).style.display='none';if(!_uiopen())PAUSED=false}
/* HUD güncelle */
const isOpen=()=>SAVE.time>=8*60&&SAVE.time<22*60;
function hud(){
  $('money').textContent=fmt(SAVE.money);
  const h=Math.floor(SAVE.time/60),m=Math.floor(SAVE.time%60);$('clock').textContent='Gün '+SAVE.day+' · '+String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+(isOpen()?' · AÇIK':' · KAPALI');
  const L=level(),a=xpForLevel(L),b=xpForLevel(L+1);$('bar').firstChild.style.width=(L>=30?100:clamp((SAVE.xp-a)/(b-a),0,1)*100)+'%';$('lvl').textContent='Seviye '+L;
  $('repbox').firstChild.textContent='⭐ '+SAVE.rep.toFixed(1);const q=CUS.filter(c=>c.st==='toq').length;$('mood').textContent='Müşteri '+CUS.length+(q?' · sıra '+q:'');
  const cr=P.carry;$('carry').style.display=cr?'block':'none';if(cr)$('carry').textContent='📦 '+PBY[cr.pid].ic+' '+PBY[cr.pid].n+' ×'+cr.n;
}
/* etkileşim bilgisi */
let NEAR=null;
function nearInfo(){
  if(PAUSED)return null;
  if(typeof nearX==='function'){const r=nearX();if(r)return r}
  const fc=frontCustomer();
  if(fc&&Math.hypot(P.x-W.cashier.x,P.z-W.cashier.z)<2.6)return{k:'co',c:fc,lab:'KASA',h:fc.t.ic+' '+fc.t.n+' bekliyor — kasaya bas'};
  if(!P.carry){const b=nearBox();if(b)return{k:'box',b,lab:'KOLİYİ\nAL',h:'Koli: '+PBY[b.pid].n+' ×'+b.n}}
  const f=fxNear();
  if(f){const F=f.F;
    if(P.carry){if(fxAccepts(F.f.id,P.carry.pid))return{k:'stock',f,lab:'DİZ',h:PBY[P.carry.pid].n+' → '+(F.f.type==='gond'?'raf':F.f.type==='fridge'?'buzdolabı':'dondurucu'),hold:1};}
    else{const si=slotUnderCrosshair(F);const S=si>=0?SAVE.fx[F.f.id].slots[si]:null;
      if(S&&S.p&&S.n>0){const p=PBY[S.p];if(S.ex<0)return{k:'trash',f,si,lab:'ÇÖPE\nAT',h:'🤢 '+p.n+' bozulmuş ×'+S.n};return{k:'take',f,si,lab:'RAFTAN\nAL',h:p.ic+' '+p.n+' · stok '+S.n+' · '+fmt(myPrice(S.p))+(SAVE.day>0&&p.exp<900?' · SKT '+S.ex+' gün':'')}}}
  }
  if(P.carry){return{k:'drop',lab:'BIRAK',h:'Koliyi yere bırak'}}
  if(Math.hypot(P.x-W.bin.x,P.z-W.bin.z)<2){return null}
  return null;
}
function doAct(n,dt){
  if(!n)return;if(n.run){n.run(n,dt);return}
  if(n.k==='co'){openCheckout(n.c);return}
  if(n.k==='box'){const b=n.b;P.carry={pid:b.pid,n:b.n,ex:b.ex||PBY[b.pid].exp};scene.remove(b.mesh);BOXES.splice(BOXES.indexOf(b),1);syncBoxSave();SND.pop();return}
  if(n.k==='drop'){const c=P.carry;const b={pid:c.pid,n:c.n,x:P.x-Math.sin(IN.yaw)*-1.0,z:P.z-Math.cos(IN.yaw)*1.0,y:0,r:IN.yaw,ex:c.ex};[b.x,b.z]=colResolve(b.x,b.z,.3);spawnBoxMesh(b);BOXES.push(b);syncBoxSave();P.carry=null;SND.thud();return}
  if(n.k==='take'){const S=SAVE.fx[n.f.F.f.id].slots[n.si];P.carry={pid:S.p,n:S.n,ex:S.ex};S.p='';S.n=0;S.ex=0;refreshSlot(n.f.F.f.id,n.si);SND.pop();return}
  if(n.k==='trash'){const S=SAVE.fx[n.f.F.f.id].slots[n.si];const loss=S.n;S.p='';S.n=0;S.ex=0;refreshSlot(n.f.F.f.id,n.si);toast('🗑️ '+loss+' bozuk ürün çöpe atıldı');SND.thud();return}
  if(n.k==='stock'){ // basılı tutarak dizer
    P.hold-=dt;if(P.hold>0)return;P.hold=.12;const c=P.carry;const put=stockInto(n.f.F.f.id,c.pid,Math.min(c.n,2),c.ex);
    if(put<=0){toast('Bu rafta bu ürüne yer yok');P.hold=.8;return}c.n-=put;SND.pop();if(c.n<=0){P.carry=null;toast('Koli boşaldı')}return}
}
/* kasa */
let CO=null;
function openCheckout(c){
  const items=c.cart.map(x=>({pid:x.pid,q:x.q,pr:x.pr,scanned:0}));
  CO={c,items,si:0,scanned:0,bag:0,paid:0,given:0,state:'scan',cashGiven:0,err:0};openOv('co');renderCO();
}
function coTotal(){let t=0;CO.items.forEach(i=>{if(i.scanned)t+=i.pr*i.q});return Math.round((t+CO.bag*1)*100)/100}
function coFull(){let t=0;CO.items.forEach(i=>t+=i.pr*i.q);return Math.round(t*100)/100}
let scanHold=null;
function renderCO(){
  const B=$('cobody'),c=CO.c;B.innerHTML='';
  const hd=document.createElement('div');hd.innerHTML=`<div style="font-size:15px"><b>${c.t.ic} ${c.t.n}</b> · ${c.pay==='kart'?'💳 Kart':'💵 Nakit'} · sabır ${Math.max(0,Math.round(c.pat/c.pat0*100))}%</div>`;B.appendChild(hd);
  const all=CO.items.every(i=>i.scanned);
  const list=document.createElement('div');list.style.cssText='max-height:36vh;overflow:auto;margin:6px 0';
  CO.items.forEach(i=>{const p=PBY[i.pid];rowUI(list,(i.scanned?'✅ ':'▫️ ')+p.ic+' '+p.n+' ×'+i.q,null,(()=>{const s=document.createElement('b');s.textContent=i.scanned?fmt(i.pr*i.q):'—';return s})())});B.appendChild(list);
  const tot=document.createElement('div');tot.innerHTML=`<div class="big">Toplam: ${fmt(coTotal())}</div>`;B.appendChild(tot);
  if(CO.state==='scan'){
    const btn=document.createElement('button');btn.className='go';btn.style.cssText='width:100%;font-size:18px;padding:14px;margin-top:6px';btn.textContent=all?'Okutma bitti':'📷 OKUT ('+CO.items.filter(i=>i.scanned).length+'/'+CO.items.length+') — basılı tut';
    const doScan=()=>{const it=CO.items.find(i=>!i.scanned);if(!it){clearInterval(scanHold);scanHold=null;renderCO();return}it.scanned=1;SND.beep();renderCO2()};
    btn.disabled=all;btn.onpointerdown=e=>{e.preventDefault();doScan();clearInterval(scanHold);scanHold=setInterval(doScan,170)};
    const stop=()=>{clearInterval(scanHold);scanHold=null};btn.onpointerup=stop;btn.onpointerleave=stop;btn.onpointercancel=stop;B.appendChild(btn);
    if(all){const bag=document.createElement('div');bag.style.marginTop='8px';if(c.bag){bag.innerHTML='<span class="chip">Müşteri poşet istiyor</span> ';bag.appendChild(mkBtn(CO.bag?'Poşet verildi (+₺1)':'Poşet ver (+₺1)',()=>{CO.bag=CO.bag?0:1;renderCO()},false,CO.bag?'g':''))}B.appendChild(bag);
      B.appendChild(mkBtn('Ödemeye geç',()=>{CO.state='pay';if(c.pay==='nakit'){const t=coTotal();const bills=[5,10,20,50,100,200];let g=bills.find(b=>b>=t)||Math.ceil(t/50)*50;if(Math.random()<.35)g=bills.find(b=>b>=t+5)||g;CO.cashGiven=g}renderCO()},false,'g')).style.cssText='margin-top:8px;width:100%;padding:12px'}
  }else{
    const t=coTotal();
    if(c.pay==='kart'){B.appendChild(mkBtn('💳 Kartı POS\'a okut — '+fmt(t),()=>{SND.beep();finishCO()},false,'g')).style.cssText='margin-top:8px;width:100%;padding:14px;font-size:17px'}
    else{
      const need=Math.round((CO.cashGiven-t)*100)/100;
      const d=document.createElement('div');d.innerHTML=`<div>Müşteri verdi: <b>${fmt(CO.cashGiven)}</b> · Para üstü: <b style="color:#7bd44a">${fmt(need)}</b></div><div>Senin verdiğin: <b class="big">${fmt(CO.given)}</b></div>`;B.appendChild(d);
      const row=document.createElement('div');row.className='cash';
      [[200,0],[100,0],[50,0],[20,0],[10,0],[5,0],[1,1],[.5,1],[.25,1]].forEach(([v,k])=>{const b=document.createElement('button');if(k)b.className='k';b.textContent=fmt(v);b.onclick=()=>{CO.given=Math.round((CO.given+v)*100)/100;SND.click();renderCO()};row.appendChild(b)});B.appendChild(row);
      const r2=document.createElement('div');r2.style.cssText='display:flex;gap:8px';
      r2.appendChild(mkBtn('Sıfırla',()=>{CO.given=0;renderCO()},false,'r'));
      if(SAVE.upg.autoCh)r2.appendChild(mkBtn('Otomatik',()=>{CO.given=need;renderCO()},false,'y'));
      r2.appendChild(mkBtn('Para üstünü ver',()=>{if(Math.abs(CO.given-need)<.005)finishCO();else{CO.err++;SAVE.rep=Math.max(1,SAVE.rep-.04);toast('❌ Yanlış para üstü! '+(CO.given>need?'Fazla verdin':'Eksik verdin'));SND.bad();CO.given=0;CO.c.sat-=.15;renderCO();if(CO.err>=3){finishCO(true)}}},false,'g'));B.appendChild(r2);
    }
  }
  B.appendChild(mkBtn('İptal / sonra',()=>{closeCO()},false,'r')).style.cssText='margin-top:8px';
}
function renderCO2(){ // okutma sırasında sadece listeyi güncelle (basılı tutma kopmasın)
  const B=$('cobody');const rows=B.querySelectorAll('.row');CO.items.forEach((i,k)=>{if(rows[k]){rows[k].firstChild.firstChild.textContent;rows[k].innerHTML=`<div>${i.scanned?'✅ ':'▫️ '}${PBY[i.pid].ic} ${PBY[i.pid].n} ×${i.q}</div><b>${i.scanned?fmt(i.pr*i.q):'—'}</b>`}});
  const big=B.querySelector('.big');if(big)big.textContent='Toplam: '+fmt(coTotal());const btn=B.querySelector('button.go');const n=CO.items.filter(i=>i.scanned).length;if(btn&&n<CO.items.length)btn.textContent='📷 OKUT ('+n+'/'+CO.items.length+') — basılı tut';
  if(n>=CO.items.length){clearInterval(scanHold);scanHold=null;renderCO()}
}
function closeCO(){clearInterval(scanHold);CO=null;closeOv('co')}
function finishCO(angry){
  const c=CO.c;const total=coTotal();let sold=0;CO.items.forEach(i=>sold+=i.q);
  addMoney(total);SAVE.stats.sold+=sold;SAVE.today.sold+=sold;SAVE.xp+=8+sold;SND.coin();
  c.cart=[];c.sat=Math.min(1,c.sat);const L=level();
  say(c,angry?'😠':c.sat>.7?'😊':'🙂');leave(c,!angry);
  const nm=CO;CO=null;closeOv('co');toast('🧾 Fiş kesildi · '+fmt(total)+(level()>L?' · SEVİYE '+level()+'!':''));
  if(level()>L){SND.ok();logEv('⬆️ Seviye '+level()+' oldu')}
  onSale&&onSale(total,sold,c);
}
let onSale=null;
/* tablet */
function openTablet(t){if(t)tab=t;openOv('tablet');renderTablet()}
function renderTablet(){
  const T=$('ttabs');T.innerHTML='';[['ord','📦 Sipariş'],['prc','🏷️ Fiyat'],['up','🏪 Mağaza'],['st','📊 Durum']].concat(typeof EXTRA_TABS!=='undefined'?EXTRA_TABS:[]).forEach(([k,n])=>{const b=document.createElement('button');b.textContent=n;if(k===tab)b.classList.add('sel');b.onclick=()=>{tab=k;renderTablet()};T.appendChild(b)});
  const L=$('tlist');L.innerHTML='';rowUI(L,'<b>Paran</b>',null,(()=>{const s=document.createElement('b');s.style.color='#ffe27a';s.textContent=fmt(SAVE.money);return s})());
  if(tab==='ord')drawOrder(L);else if(tab==='prc')drawPrices(L);else if(tab==='up')drawUpgrades(L);else if(tab==='st')drawStatus(L);else if(typeof TAB_FN!=='undefined'&&TAB_FN[tab])TAB_FN[tab](L);
}
function nextDelivery(){const now=SAVE.day*1440+SAVE.time;const slots=[9*60,15*60];for(const d of [SAVE.day,SAVE.day+1])for(const s of slots){const t=d*1440+s;if(t>now+20)return t}return now+600}
function delivTxt(t){const d=Math.floor(t/1440),m=t%1440;return (d>SAVE.day?'yarın ':'bugün ')+String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
function drawOrder(L){
  const cats=['Hepsi'].concat(CATS);const sel=document.createElement('select');sel.className='sel2';cats.forEach(c=>{const o=document.createElement('option');o.textContent=c;if(c===selCat)o.selected=true;sel.appendChild(o)});sel.onchange=()=>{selCat=sel.value;renderTablet()};
  rowUI(L,'Kategori',null,sel);
  const total=Object.keys(cart).reduce((a,k)=>a+cart[k]*buyCost(k),0);
  const pend=SAVE.orders.length?'Bekleyen sipariş: '+SAVE.orders.length+' kalem':'';
  rowUI(L,'<b>Sepet: '+fmt(total)+'</b>',pend+' · teslimat: '+delivTxt(nextDelivery()),(()=>{const d=document.createElement('div');d.appendChild(mkBtn('Sipariş ver',()=>{if(!total)return;if(SAVE.money<total){toast('Yetersiz para');return}const at=nextDelivery();Object.keys(cart).forEach(k=>{if(cart[k]>0)SAVE.orders.push({pid:k,n:cart[k],at,cost:buyCost(k)})});addMoney(-total);ctr('orders');cart={};toast('📦 Sipariş verildi, '+delivTxt(at)+' gelir');renderTablet()},!total||SAVE.money<total,'g'));return d})());
  PRODS.filter(p=>selCat==='Hepsi'||p.cat===selCat).forEach(p=>{
    const lock=!unlocked(p);const c=cart[p.id]||0;const d=document.createElement('div');d.style.cssText='display:flex;gap:4px;align-items:center';
    if(lock){const s=document.createElement('small');s.textContent='Sv '+p.lvl;d.appendChild(s)}else{
      [['−',-1],['+1',1],['+10',10]].forEach(([t,v])=>d.appendChild(mkBtn(t,()=>{cart[p.id]=Math.max(0,(cart[p.id]||0)+v);renderTablet()},false)));const q=document.createElement('b');q.textContent=c;q.style.minWidth='22px';q.style.textAlign='center';d.insertBefore(q,d.children[1])}
    const sugg=mref(p.id);rowUI(L,(lock?'🔒 ':'')+p.ic+' <b>'+p.n+'</b>','Alış '+fmt(buyCost(p.id))+' · piyasa '+fmt(sugg)+' · '+(p.cold===1?'❄️ soğuk':p.cold===2?'🧊 dondurucu':'raf')+(p.exp<900?' · SKT '+p.exp+'g':''),d).style.opacity=lock?.5:1;
  });
}
function drawPrices(L){
  rowUI(L,'<b>Satış fiyatları</b>',null);
  const seen=PRODS.filter(p=>unlocked(p)&&(SAVE.price[p.id]!=null||hasAnyStock(p.id)));
  if(!seen.length){rowUI(L,'Henüz ürün yok','Önce sipariş verip rafa diz.');return}
  seen.forEach(p=>{const my=myPrice(p.id),ref=mref(p.id),cost=buyCost(p.id);const d=document.createElement('div');d.style.cssText='display:flex;gap:4px;align-items:center';
    [['−10%',v=>v*.9],['−1',v=>v-1],['+1',v=>v+1],['+10%',v=>v*1.1]].forEach(([t,fn])=>d.appendChild(mkBtn(t,()=>{SAVE.price[p.id]=Math.max(.5,Math.round(fn(my)*10)/10);renderTablet()})));
    const mg=Math.round((my-cost)/my*100);rowUI(L,p.ic+' <b>'+p.n+'</b>','Satış '+fmt(my)+' · piyasa '+fmt(ref)+' · alış '+fmt(cost)+' · kâr %'+mg+(my>ref*1.2?' · ⚠️ pahalı':my<cost?' · ⚠️ zararda':''),d)});
}
const hasAnyStock=pid=>FXD.some(f=>SAVE.fx[f.id].own&&SAVE.fx[f.id].slots.some(S=>S.p===pid&&S.n>0));
function drawUpgrades(L){
  rowUI(L,'<b>Raflar ve dolaplar</b>','Yeni ünite alınca ürün kapasitesi artar');
  FXD.filter(f=>!SAVE.fx[f.id].own).forEach(f=>{const lock=f.lvl>level();rowUI(L,(f.type==='gond'?'🗄️ Raf ünitesi':f.type==='fridge'?'❄️ Buzdolabı':'🧊 Dondurucu')+' <small style="display:inline">('+f.id+')</small>',lock?'Seviye '+f.lvl+' gerekli':'12 / 8 / 6 ürün yeri',mkBtn(fmt(f.cost),()=>{if(SAVE.money<f.cost||lock)return;addMoney(-f.cost);SAVE.fx[f.id].own=1;refreshFixture(W.fx[f.id]);rebuildCols();toast('Satın alındı');renderTablet()},lock||SAVE.money<f.cost,'g'))});
  if(typeof drawUpgradesX==='function')drawUpgradesX(L);
}
function drawStatus(L){
  const s=SAVE.stats,t=SAVE.today;
  rowUI(L,'<b>Bugün</b>',null);rowUI(L,'Müşteri',null,(()=>{const b=document.createElement('b');b.textContent=t.cust;return b})());rowUI(L,'Satılan ürün',null,(()=>{const b=document.createElement('b');b.textContent=t.sold;return b})());rowUI(L,'Gelir / gider',null,(()=>{const b=document.createElement('b');b.textContent=fmt(t.income)+' / '+fmt(t.expense);return b})());
  rowUI(L,'<b>Toplam</b>',null);rowUI(L,'Müşteri / satış',null,(()=>{const b=document.createElement('b');b.textContent=s.cust+' / '+s.sold;return b})());rowUI(L,'İtibar',null,(()=>{const b=document.createElement('b');b.textContent='⭐ '+SAVE.rep.toFixed(2);return b})());
  rowUI(L,'Enflasyon',null,(()=>{const b=document.createElement('b');b.textContent='%'+Math.round((SAVE.infl-1)*1000)/10;return b})());
  rowUI(L,'<b>Son olaylar</b>',null);SAVE.log.slice(0,8).forEach(t=>rowUI(L,t,null));
}

/* ---------- aşama 2: personel, kampanya, görev/başarım, kredi, rakip, araştırma, kendi marka ---------- */
const STYPES={kasiyer:{n:'Kasiyer',ic:'🧑‍💼',wage:120,col:0x2a6ab0},raf:{n:'Raf Görevlisi',ic:'📦',wage:105,col:0x3a9a5a},depo:{n:'Depocu',ic:'🏗️',wage:115,col:0x8a6a3a},temizlik:{n:'Temizlik Görevlisi',ic:'🧹',wage:90,col:0x3ab0b0},guvenlik:{n:'Güvenlik',ic:'🛡️',wage:130,col:0x333a4a},mudur:{n:'Müdür Yardımcısı',ic:'🎩',wage:210,col:0x7a3a8a}};
const SNAMES=['Ahmet','Ayşe','Mehmet','Fatma','Ali','Zeynep','Mustafa','Elif','Hasan','Emine','Hüseyin','Merve','İbrahim','Büşra','Murat','Selin','Emre','Derya','Burak','Esra'];
let STAFF=[];const maxStaff=()=>2+Math.floor(level()/2);
const mgrMul=()=>SAVE.staff.some(s=>s.t==='mudur')?1.15:1;
const sSpeed=s=>(.6+.4*s.sk/100)*(.7+.3*s.sat/100)*mgrMul();
function staffMesh(s){const t=STYPES[s.t];const g=makeCustomerMesh({id:'staff',col:t.col,ic:t.ic});g.userData.bub.visible=false;
  const tag=new THREE.Sprite(new THREE.SpriteMaterial({map:textTex(s.name+' · '+t.n,320,64,'#fff','rgba(20,60,120,.8)','bold 26px system-ui'),transparent:true,depthTest:false}));tag.scale.set(1.3,.26,1);tag.position.y=2.1;tag.renderOrder=9;g.add(tag);return g}
const HOME={kasiyer:{x:10.2,z:5.4},raf:{x:6,z:6.5},depo:{x:-8,z:7.2},temizlik:{x:-10,z:3},guvenlik:{x:-4.5,z:7.5},mudur:{x:5,z:7.5}};
function syncStaff(){STAFF.forEach(o=>o.mesh&&scene.remove(o.mesh));STAFF=SAVE.staff.map(s=>{const m=staffMesh(s);const h=HOME[s.t];m.position.set(h.x,0,h.z);scene.add(m);return {s,mesh:m,x:h.x,z:h.z,path:[],st:'idle',tm:0,carry:null,w:0}})}
function hire(t){const T=STYPES[t];const cost=T.wage*3;if(SAVE.money<cost)return toast('Yetersiz para');if(SAVE.staff.length>=maxStaff())return toast('Personel sınırı (seviye)');
  addMoney(-cost);SAVE.staff.push({id:Date.now()%1e7+Math.floor(Math.random()*999),t,name:pick(SNAMES),sk:ri(25,45),sat:75,wage:Math.round(T.wage*rnd(.9,1.1)),days:0});syncStaff();toast('✅ '+T.n+' işe alındı');ctr('hired')}
function ctr(k,n){SAVE.ctr=SAVE.ctr||{};SAVE.ctr[k]=(SAVE.ctr[k]||0)+(n||1)}
function staffAI(o,dt){
  const s=o.s,sp=sSpeed(s);o.tm+=dt;
  const walk=()=>{if(!o.path.length)return true;const p=o.path[0],dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz);if(d<.15){o.path.shift();return !o.path.length}const st=Math.min(d,1.7*sp*dt);o.x+=dx/d*st;o.z+=dz/d*st;o.mesh.rotation.y+=wrapA(Math.atan2(dx,dz)-o.mesh.rotation.y)*Math.min(1,dt*8);o.mesh.userData.ll.rotation.x=Math.sin(o.tm*8)*.6;o.mesh.userData.rl.rotation.x=-Math.sin(o.tm*8)*.6;return false};
  if(s.t==='kasiyer'){
    if(o.path.length){walk()}else{const h=HOME.kasiyer;if(Math.hypot(o.x-h.x,o.z-h.z)>.4)o.path=pathTo(o.x,o.z,h.x,h.z);o.mesh.rotation.y+=wrapA(Math.PI-o.mesh.rotation.y)*Math.min(1,dt*5)}
    const fc=frontCustomer();if(fc&&!CO){fc.autoT=(fc.autoT||0)+dt*sp;if(fc.autoT>3.5+fc.cart.length*.35){autoServe(fc,s)}}
  }else if(s.t==='raf'||s.t==='depo'){
    if(o.st==='idle'){o.w-=dt;if(o.w>0){walk();}else{o.w=1.2;const b=BOXES.find(b=>!b.taken&&FXD.some(f=>SAVE.fx[f.id].own&&fxAccepts(f.id,b.pid)&&hasRoom(f.id,b.pid)));if(b){b.taken=o;o.box=b;o.path=pathTo(o.x,o.z,b.x,b.z+.6);o.st='tobox'}else{const h=HOME[s.t];if(Math.hypot(o.x-h.x,o.z-h.z)>.6&&!o.path.length)o.path=pathTo(o.x,o.z,h.x,h.z)}}}
    else if(o.st==='tobox'){if(!BOXES.includes(o.box)){o.st='idle';o.box=null;return}if(walk()){o.carry={pid:o.box.pid,n:o.box.n,ex:o.box.ex};scene.remove(o.box.mesh);BOXES.splice(BOXES.indexOf(o.box),1);syncBoxSave();o.box=null;
        const f=FXD.find(f=>SAVE.fx[f.id].own&&fxAccepts(f.id,o.carry.pid)&&hasRoom(f.id,o.carry.pid));if(!f){dropBack(o);return}o.fx=f.id;const a=W.fx[f.id].acc[0];o.path=pathTo(o.x,o.z,a.x,a.z);o.st='tofx'}}
    else if(o.st==='tofx'){if(walk()){o.st='stock';o.w=.3}}
    else if(o.st==='stock'){o.w-=dt*sp;if(o.w<=0){o.w=.35;const put=stockInto(o.fx,o.carry.pid,Math.min(2,o.carry.n),o.carry.ex);o.carry.n-=put;if(put>0){ctr('stocked',put);s.sk=Math.min(100,s.sk+.04)}if(o.carry.n<=0||put<=0){if(o.carry.n>0){const f=FXD.find(f=>SAVE.fx[f.id].own&&fxAccepts(f.id,o.carry.pid)&&hasRoom(f.id,o.carry.pid)&&f.id!==o.fx);if(f){o.fx=f.id;const a=W.fx[f.id].acc[0];o.path=pathTo(o.x,o.z,a.x,a.z);o.st='tofx';return}dropBack(o);return}o.carry=null;o.st='idle';o.w=.5}}}
  }
  o.mesh.position.set(o.x,0,o.z);
}
function hasRoom(fid,pid){return SAVE.fx[fid].slots.some(S=>S.n===0||(S.p===pid&&S.n<PBY[pid].cap))}
function dropBack(o){const sp=delivSpot(BOXES.length);const b={pid:o.carry.pid,n:o.carry.n,x:o.x,z:o.z,y:0,r:0,ex:o.carry.ex};spawnBoxMesh(b);BOXES.push(b);b.taken=null;syncBoxSave();o.carry=null;o.st='idle';o.w=4}
function autoServe(c,s){
  let tot=0,cnt=0;c.cart.forEach(i=>{tot+=i.pr*i.q;cnt+=i.q});tot=Math.round(tot*100)/100;
  if(Math.random()<.12*(1-s.sk/120)){c.sat-=.25;logEv('💱 '+s.name+' para üstünde hata yaptı');s.sat=Math.max(0,s.sat-2)}
  addMoney(tot);SAVE.stats.sold+=cnt;SAVE.today.sold+=cnt;SAVE.xp+=8+cnt;c.cart=[];SND.coin();s.sk=Math.min(100,s.sk+.25);
  say(c,'🙂');leave(c,true);onSale(tot,cnt,c);
}
/* kendi marka, araştırma, yükseltmeler */
const UPGS=[
 {id:'self',n:'Self-servis kasa',d:'Kartlı müşterileri kasiyersiz hızlıca tamamlar',cost:6000,lvl:4},
 {id:'loyal',n:'Sadakat kartı programı',d:'Müşteri akışı +%12',cost:2500,lvl:2},
 {id:'autoCh',n:'Kasa otomatik para üstü',d:'Kasada "Otomatik" düğmesi',cost:1800,lvl:3},
 {id:'big',n:'Daha büyük bina (müşteri kapasitesi +4)',d:'Aynı anda daha çok müşteri',cost:9000,lvl:6},
 {id:'auto',n:'Otomatik dizme',d:'Koliyle rafa yaklaşınca basmadan dizer',cost:800,lvl:1},
 {id:'ord',n:'Otomatik sipariş (depocu ile)',d:'Depocu, azalan ürünleri kendisi sipariş eder',cost:3500,lvl:5}
];
function drawUpgradesX(L){
  rowUI(L,'<b>Yükseltmeler</b>',null);UPGS.forEach(u=>{const has=SAVE.upg[u.id],lock=u.lvl>level();rowUI(L,'⚙️ <b>'+u.n+'</b>',u.d+(lock?' · Seviye '+u.lvl:''),mkBtn(has?'✓':fmt(u.cost),()=>{if(SAVE.money<u.cost||has||lock)return;addMoney(-u.cost);SAVE.upg[u.id]=1;ctr('upg');toast('Satın alındı: '+u.n);renderTablet()},has||lock||SAVE.money<u.cost,'g'))});
  rowUI(L,'<b>Kategori araştırması</b>','Kategorinin ürünlerine 2 seviye erken erişim');
  CATS.forEach(c=>{const has=SAVE.cats[c];const cost=800;rowUI(L,'🔬 '+c,null,mkBtn(has?'✓':fmt(cost),()=>{if(SAVE.money<cost||has)return;addMoney(-cost);SAVE.cats[c]=1;ctr('research');toast('Araştırma tamam: '+c);renderTablet()},has||SAVE.money<cost))});
  rowUI(L,'<b>Kendi markan</b>','Seviye 6+: kategori seç → o kategoride alış maliyeti −%30');
  CATS.forEach(c=>{const has=SAVE.own&&SAVE.own[c];const cost=3000,lock=level()<6;rowUI(L,'🏷️ Ustası '+c,lock?'Seviye 6 gerekli':null,mkBtn(has?'✓':fmt(cost),()=>{if(SAVE.money<cost||has||lock)return;addMoney(-cost);SAVE.own=SAVE.own||{};SAVE.own[c]=1;ctr('brand');toast('Kendi markan: '+c);renderTablet()},has||lock||SAVE.money<cost))});
}
{const _bc=buyCost;buyCost=function(pid){let c=_bc(pid);if(SAVE.own&&SAVE.own[PBY[pid].cat]&&PBY[pid].tier<2)c=Math.round(c*.7*10)/10;return c}}
/* rakip market */
const rivalIdx=()=>1+.12*Math.sin(SAVE.day*.9)+(SAVE.riv||0);
const rivalMul=()=>clamp(rivalIdx()/Math.max(.7,avgPriceIdx()),.7,1.25);
/* kredi */
function drawBank(L){
  const ln=SAVE.loan;rowUI(L,'<b>🏦 Banka</b>',ln?'Kalan borç '+fmt(ln.left)+' · günlük taksit '+fmt(ln.inst)+' · '+ln.days+' gün kaldı':'Kredi al: %1,5 günlük faiz, 10 günde ödenir');
  if(!ln)[5000,15000,40000].forEach(a=>rowUI(L,'Kredi '+fmt(a),'Toplam geri ödeme '+fmt(a*1.15),mkBtn('Al',()=>{addMoney(a);SAVE.loan={left:Math.round(a*1.15),inst:Math.round(a*1.15/10),days:10};logEv('🏦 '+fmt(a)+' kredi alındı');renderTablet()},level()<3,'y')));
  else rowUI(L,'Erken öde',null,mkBtn(fmt(ln.left),()=>{if(SAVE.money<ln.left)return;addMoney(-ln.left);SAVE.loan=null;ctr('loanPaid');renderTablet()},SAVE.money<ln.left,'g'));
}
/* personel sekmesi */
function drawStaff(L){
  rowUI(L,'<b>Personel '+SAVE.staff.length+'/'+maxStaff()+'</b>','Maaşlar gün sonunda ödenir. Memnuniyet düşerse işten ayrılırlar.');
  SAVE.staff.forEach((s,i)=>{const T=STYPES[s.t];const d=document.createElement('div');d.style.cssText='display:flex;gap:4px';d.appendChild(mkBtn('Zam %10',()=>{s.wage=Math.round(s.wage*1.1);s.sat=Math.min(100,s.sat+15);renderTablet()},false,'y'));d.appendChild(mkBtn('Çıkar',()=>{SAVE.staff.splice(i,1);syncStaff();renderTablet()},false,'r'));
    rowUI(L,T.ic+' <b>'+s.name+'</b> · '+T.n,'Maaş '+fmt(s.wage)+'/gün · tecrübe '+Math.round(s.sk)+' · performans %'+Math.round(sSpeed(s)*100)+' · memnuniyet %'+Math.round(s.sat),d)});
  rowUI(L,'<b>İşe al</b>','İşe alım ücreti = 3 günlük maaş');
  Object.keys(STYPES).forEach(k=>rowUI(L,STYPES[k].ic+' '+STYPES[k].n,'Maaş ~'+fmt(STYPES[k].wage)+'/gün',mkBtn(fmt(STYPES[k].wage*3),()=>{hire(k);renderTablet()},SAVE.money<STYPES[k].wage*3||SAVE.staff.length>=maxStaff(),'g')));
}
/* kampanya */
let campSel={cat:'İçecek',pct:15,days:2};
function drawCamp(L){
  const c=SAVE.camp&&SAVE.camp.until>=SAVE.day?SAVE.camp:null;
  if(c)rowUI(L,'<b>📣 Aktif kampanya: '+c.cat+' %'+c.pct+' indirim</b>','Bitiş: gün '+c.until);
  const sel=document.createElement('select');sel.className='sel2';CATS.forEach(x=>{const o=document.createElement('option');o.textContent=x;if(x===campSel.cat)o.selected=true;sel.appendChild(o)});sel.onchange=()=>{campSel.cat=sel.value;renderTablet()};rowUI(L,'Kategori',null,sel);
  rowUI(L,'İndirim: %'+campSel.pct,null,(()=>{const d=document.createElement('div');d.appendChild(mkBtn('−',()=>{campSel.pct=Math.max(5,campSel.pct-5);renderTablet()}));d.appendChild(mkBtn('+',()=>{campSel.pct=Math.min(50,campSel.pct+5);renderTablet()}));return d})());
  rowUI(L,'Süre: '+campSel.days+' gün',null,(()=>{const d=document.createElement('div');d.appendChild(mkBtn('−',()=>{campSel.days=Math.max(1,campSel.days-1);renderTablet()}));d.appendChild(mkBtn('+',()=>{campSel.days=Math.min(7,campSel.days+1);renderTablet()}));return d})());
  const fee=150+campSel.days*100;rowUI(L,'<b>Kampanyayı başlat</b>','Reklam ücreti '+fmt(fee)+' · müşteri akışı +%35 · seçili kategoriye talep ↑',mkBtn(fmt(fee),()=>{if(SAVE.money<fee)return;addMoney(-fee);SAVE.camp={cat:campSel.cat,pct:campSel.pct,until:SAVE.day+campSel.days-1};ctr('camp');logEv('📣 Kampanya: '+campSel.cat+' %'+campSel.pct);toast('📣 Kampanya başladı');renderTablet()},SAVE.money<fee,'g'));
  const ev=todayEvent();rowUI(L,'<b>🗓️ '+seasonName()+'</b>',ev?ev.n+' — '+ev.cats.join(', ')+' talebi yüksek':'Özel gün yok. Sonraki: gün '+(EVENTS.find(e=>e.d>((SAVE.day-1)%30)+1)||EVENTS[0]).d);
}
/* görevler + başarımlar */
const TRK={
 cust:{n:'müşteri ağırla',v:()=>SAVE.stats.cust,t:[10,25,50,100,200,400,800,1500,3000,6000]},
 sold:{n:'ürün sat',v:()=>SAVE.stats.sold,t:[20,60,150,300,600,1200,2500,5000,10000,20000]},
 income:{n:'₺ toplam gelir',v:()=>SAVE.stats.income,t:[1000,3000,8000,20000,50000,120000,300000,700000,1500000,4000000]},
 level:{n:'. seviyeye ulaş',v:()=>level(),t:[2,3,5,7,10,13,16,20,25,30]},
 rep:{n:' yıldız itibar',v:()=>SAVE.rep,t:[3.5,4,4.3,4.6,4.8]},
 staff:{n:' çalışan işe al',v:()=>SAVE.ctr&&SAVE.ctr.hired||0,t:[1,2,3,4,5,6,8,10]},
 fx:{n:' raf/dolap ünitesi',v:()=>FXD.filter(f=>SAVE.fx[f.id].own).length,t:[5,6,8,10,12,14,16]},
 camp:{n:' kampanya yap',v:()=>SAVE.ctr&&SAVE.ctr.camp||0,t:[1,3,6,10,15]},
 days:{n:' gün işlet',v:()=>SAVE.day-1,t:[3,7,15,30,60,100]},
 kinds:{n:' çeşit ürün rafta',v:()=>new Set(FXD.flatMap(f=>SAVE.fx[f.id].own?SAVE.fx[f.id].slots.filter(S=>S.n>0).map(S=>S.p):[])).size,t:[3,6,10,15,20,30,40,60]},
 best:{n:'₺ tek günde net kâr',v:()=>SAVE.stats.best,t:[200,600,1500,4000,10000,25000]},
 ord:{n:' sipariş ver',v:()=>SAVE.ctr&&SAVE.ctr.orders||0,t:[3,10,25,60,120,250]},
 res:{n:' kategori araştır',v:()=>SAVE.ctr&&SAVE.ctr.research||0,t:[1,3,5,8]},
 upg:{n:' yükseltme al',v:()=>SAVE.ctr&&SAVE.ctr.upg||0,t:[1,2,3,4,5,6]},
 brand:{n:' kendi marka çıkar',v:()=>SAVE.ctr&&SAVE.ctr.brand||0,t:[1,3]},
 loan:{n:' krediyi tamamen öde',v:()=>SAVE.ctr&&SAVE.ctr.loanPaid||0,t:[1,3]},
 stocked:{n:' ürünü rafa diz',v:()=>SAVE.ctr&&SAVE.ctr.stocked||0,t:[50,200,600,1500,4000,10000,25000]}
};
const QUESTS=[];Object.keys(TRK).forEach(k=>TRK[k].t.forEach((n,i)=>QUESTS.push({id:k+i,k,n,tier:i,txt:(TRK[k].t[i]%1?n.toFixed(1):n.toLocaleString('tr-TR'))+TRK[k].n,rw:Math.round(120*Math.pow(i+1,1.7))})));
const ACH=[];Object.keys(TRK).forEach(k=>{const base=TRK[k].t;const top=base[base.length-1];const cnt=k==='rep'?6:k==='level'?15:k==='loan'||k==='brand'?5:k==='res'?9:k==='upg'?10:k==='camp'?10:k==='staff'?12:k==='fx'?14:k==='days'?14:k==='kinds'?18:k==='ord'?14:k==='stocked'?16:20;
  for(let i=0;i<cnt;i++){const n=k==='rep'?+(3.2+i*.3).toFixed(1):k==='level'?2+i*2:Math.max(1,Math.round(base[0]*Math.pow(Math.pow(top*1.6/base[0],1/(cnt-1)),i)));ACH.push({id:'a'+k+i,k,n,txt:n.toLocaleString('tr-TR')+TRK[k].n})}});
function questDone(q){return TRK[q.k].v()>=q.n}
function checkProgress(){
  let any=false;ACH.forEach(a=>{if(!SAVE.ach[a.id]&&TRK[a.k].v()>=a.n){SAVE.ach[a.id]=1;SAVE.xp+=5;any=true;toast('🏅 Başarım: '+a.txt,2400)}});
}
function drawQuests(L){
  const open=QUESTS.filter(q=>!SAVE.quest[q.id]);const doneN=QUESTS.length-open.length;
  rowUI(L,'<b>📜 Görevler '+doneN+'/'+QUESTS.length+'</b>','Hedefe ulaşınca ödülü topla');
  // her kanaldan sıradaki görev
  const next={};open.forEach(q=>{if(!next[q.k])next[q.k]=q});
  Object.values(next).sort((a,b)=>(questDone(b)-questDone(a))||a.tier-b.tier).slice(0,12).forEach(q=>{const v=TRK[q.k].v(),ok=v>=q.n;rowUI(L,(ok?'✅ ':'▫️ ')+'<b>'+q.txt+'</b>','İlerleme '+(q.k==='rep'?v.toFixed(1):Math.floor(v).toLocaleString('tr-TR'))+' / '+q.n.toLocaleString('tr-TR')+' · Ödül '+fmt(q.rw),ok?mkBtn('Topla',()=>{SAVE.quest[q.id]=1;addMoney(q.rw);SAVE.xp+=q.rw/10;SND.ok();toast('🎁 +'+fmt(q.rw));renderTablet()},false,'g'):null)});
}
function drawAch(L){
  const n=ACH.filter(a=>SAVE.ach[a.id]).length;rowUI(L,'<b>🏅 Başarımlar '+n+'/'+ACH.length+'</b>','Otomatik kazanılır (+XP)');
  ACH.filter(a=>!SAVE.ach[a.id]).sort((a,b)=>(TRK[b.k].v()/b.n)-(TRK[a.k].v()/a.n)).slice(0,8).forEach(a=>rowUI(L,'▫️ '+a.txt,'%'+Math.min(99,Math.floor(TRK[a.k].v()/a.n*100))));
  ACH.filter(a=>SAVE.ach[a.id]).slice(-5).forEach(a=>rowUI(L,'🏅 '+a.txt,null));
}
const EXTRA_TABS=[['stf','👥 Personel'],['cmp','📣 Kampanya'],['qst','📜 Görev'],['ach','🏅 Başarım'],['bnk','🏦 Banka']];
const TAB_FN={stf:drawStaff,cmp:drawCamp,qst:drawQuests,ach:drawAch,bnk:drawBank};
/* gün sonu */
function dayStage2(){
  // maaşlar (gün başında ödenir; gün içi mesaiyi karşılar)
  let wages=0;SAVE.staff.forEach(s=>{wages+=s.wage;s.days++;s.sat=clamp(s.sat+(s.wage>=STYPES[s.t].wage*1.05?2:-3)+(mgrMul()>1?1:0),0,100)});
  if(wages){addMoney(-wages);logEv('💼 Maaşlar ödendi '+fmt(wages))}
  // istifa
  const quit=SAVE.staff.filter(s=>s.sat<15);if(quit.length){SAVE.staff=SAVE.staff.filter(s=>s.sat>=15);quit.forEach(s=>logEv('🚪 '+s.name+' memnuniyetsizlikten ayrıldı'));toast('🚪 Bir çalışan ayrıldı')}
  syncStaff();
  // kredi taksiti
  if(SAVE.loan){const L=SAVE.loan,p=Math.min(L.inst,L.left);addMoney(-p);L.left-=p;L.days--;logEv('🏦 Kredi taksiti '+fmt(p));if(L.left<=0){SAVE.loan=null;ctr('loanPaid')}}
  // rakip dalgalanması
  SAVE.riv=clamp((SAVE.riv||0)+rnd(-.04,.04),-.15,.2);if(Math.random()<.1){SAVE.riv=-.15;logEv('🏪 Rakip market fiyat kırdı!')}
  // fatura / kira
  const rent=Math.round(60+level()*20);addMoney(-rent);logEv('🧾 Kira/fatura '+fmt(rent));
  // sadakat/olay
  const ev=todayEvent();if(ev)logEv(ev.n+' başladı');
  checkProgress();
}
function endOfDayX(B){const wages=SAVE.staff.reduce((a,s)=>a+s.wage,0);if(SAVE.loan)rowUI(B,'🏦 Kalan kredi',null,(()=>{const b=document.createElement('b');b.textContent=fmt(SAVE.loan.left);return b})());rowUI(B,'🏪 Rakip fiyat endeksi',null,(()=>{const b=document.createElement('b');b.textContent=rivalIdx().toFixed(2);return b})());const ev=todayEvent();if(ev)rowUI(B,ev.n,null);}
/* saha tick */
let autoOrdT=0;
function tick2(dt){
  STAFF.forEach(o=>staffAI(o,dt));
  FXD.forEach(f=>{const F=W.fx[f.id];if(F.tag.visible)F.tag.material.opacity=Math.hypot(P.x-f.x,P.z-f.z)<7?1:0});
  // self servis: kartlı ön müşteri
  if(SAVE.upg.self&&!CO){const fc=frontCustomer();if(fc&&fc.pay==='kart'&&!STAFF.some(o=>o.s.t==='kasiyer')){fc.autoT=(fc.autoT||0)+dt;if(fc.autoT>4)autoServe(fc,{sk:30,name:'Self-servis',sat:50})}else if(fc&&fc.pay==='kart'){}}
  // otomatik sipariş (depocu)
  if(SAVE.upg.ord&&STAFF.some(o=>o.s.t==='depo')){autoOrdT-=dt;if(autoOrdT<=0){autoOrdT=25;autoOrder()}}
  // otomatik dizme
  if(SET.auto===undefined)SET.auto=0;
  checkT=(typeof checkT==='undefined'?0:checkT)+dt;if(checkT>3){checkT=0;checkProgress()}
}
let checkT=0;
function autoOrder(){
  const known=new Set();FXD.forEach(f=>SAVE.fx[f.id].slots.forEach(S=>{if(S.p)known.add(S.p)}));Object.keys(SAVE.price).forEach(k=>known.add(k));
  const at=nextDelivery();let spent=0;known.forEach(pid=>{const p=PBY[pid];if(!unlocked(p))return;let tot=0;FXD.forEach(f=>SAVE.fx[f.id].slots.forEach(S=>{if(S.p===pid)tot+=S.n}));SAVE.boxes.forEach(b=>{if(b.pid===pid)tot+=b.n});SAVE.orders.forEach(o=>{if(o.pid===pid)tot+=o.n});
    if(tot<=p.cap*.8){const n=p.cap*2,cost=n*buyCost(pid);if(SAVE.money>cost+500){addMoney(-cost);SAVE.orders.push({pid,n,at,cost:buyCost(pid)});ctr('orders');spent+=cost}}});
  if(spent)logEv('📦 Otomatik sipariş '+fmt(spent));
}
/* kasada hızlı oto-diz (seçenek) */
onSale=(tot,sold,c)=>{SAVE.xp+=0;checkProgress()};

/* ---------- aşama 3: güvenlik, temizlik, elektrik, soğuk zincir, hava, şehir, şube, online sipariş, olaylar ---------- */
const DIRT=[];
/* ===== güvenlik / hırsız ===== */
let thiefP=()=>(SAVE.upg.alarm?.05:.08)*(level()>=3?1:0);
function thiefCheck(c){
  if(Math.random()>thiefP()||c.t.id==='hirsiz')return;c.thief=true;
  c.mesh.children.forEach(o=>{if(o.isMesh&&o.material&&o.material.color&&o.geometry.type==='BoxGeometry'&&o.position.y>1&&o.position.y<1.3)o.material=MX(0x1a1a1a)});
  c.hat=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.1,10),MX(0x111));c.hat.position.y=1.88;c.mesh.add(c.hat);
}
function stealTick(c,dt){
  if(custMove(c,dt)||c.z>=10){
    if(c.z>=9.2&&Math.random()<(SAVE.upg.alarm?.6:0)&&!c.done){caught(c,'alarm');return}
    scene.remove(c.mesh);c.dead=true;const v=c.cart.reduce((a,i)=>a+i.pr*i.q,0);SAVE.today.lost+=1;SAVE.stats.theft=(SAVE.stats.theft||0)+1;addMoney(0);logEv('🕵️ Hırsız '+fmt(v)+' değerinde mal çaldı');toast('🕵️ Hırsız kaçtı! −'+fmt(v)+' mal');SAVE.rep=Math.max(1,SAVE.rep-.05);return}
  c.mesh.userData.bub.visible=!!SAVE.upg.cam;if(SAVE.upg.cam){c.mesh.userData.bub.material=bubbleMat('🕵️');c.bubT=null}
  const g=STAFF.find(o=>o.s.t==='guvenlik');if(g&&Math.hypot(g.x-c.x,g.z-c.z)<7){c.gt=(c.gt||0)+dt*sSpeed(g.s);if(c.gt>2.5)caught(c,'guard')}
  // güvenlik görevlisi hırsıza yürür
  if(g&&!g.path.length&&Math.hypot(g.x-c.x,g.z-c.z)>1.5)g.path=pathTo(g.x,g.z,c.x,c.z);
}
function caught(c,by){if(c.done)return;c.done=true;c.cart=[];scene.remove(c.mesh);c.dead=true;SAVE.stats.caught=(SAVE.stats.caught||0)+1;addMoney(80);SAVE.rep=Math.min(5,SAVE.rep+.03);SND.ok();
  toast('🚓 Hırsız '+(by==='player'?'yakalandı! Polis aldı':by==='guard'?'güvenlikçe yakalandı':'alarma yakalandı')+' · +₺80 ödül');logEv('🚓 Hırsız yakalandı ('+by+')')}
/* ===== temizlik ===== */
function spawnDirt(x,z){if(DIRT.length>=14)return;const k=Math.random()<.5;const m=new THREE.Mesh(new THREE.CircleGeometry(rnd(.35,.6),12),new THREE.MeshStandardMaterial({color:k?0xb08a3a:0x6a5a3a,roughness:.5,transparent:true,opacity:.85}));m.rotation.x=-Math.PI/2;m.position.set(x,.03,z);scene.add(m);DIRT.push({m,x,z,t:0})}
function cleanDirt(d){scene.remove(d.m);DIRT.splice(DIRT.indexOf(d),1)}
let dirtT=20;
/* ===== elektrik / soğuk zincir ===== */
SAVE.pw=SAVE.pw||{off:0,until:0,out:0};SAVE.gfuel=SAVE.gfuel==null?100:SAVE.gfuel;
const powerOn=()=>!(SAVE.pw.off&&!(SAVE.upg.gen&&SAVE.gfuel>0));
const absNow=()=>SAVE.day*1440+SAVE.time;
function setLights(on){W.lamps=W.lamps||scene.children.filter(o=>o.isMesh&&o.material&&o.material.emissive&&o.material.emissiveIntensity===1.2);W.lamps.forEach(l=>l.material.emissiveIntensity=on?1.2:.05);scene.traverse(o=>{if(o.isPointLight)o.intensity=on?.5:.05})}
let lastLamp=true;
function tempOf(f){const X=SAVE.fx[f.id];return X.temp==null?(f.cold===2?-18:4):X.temp}
/* ===== hava + gün/gece ===== */
const WX={t:'clear',r:0,snow:0,fog:0};
function pickWeather(){const sn=seasonName();const r=Math.random();let t='clear';if(sn==='Kış')t=r<.35?'snow':r<.5?'fog':'clear';else if(sn==='Sonbahar')t=r<.4?'rain':r<.5?'fog':'clear';else if(sn==='İlkbahar')t=r<.25?'rain':'clear';else t=r<.05?'rain':'clear';SAVE.wx=t;logEv({clear:'☀️ Hava açık',rain:'🌧️ Yağmurlu hava',snow:'❄️ Kar yağıyor',fog:'🌫️ Sisli hava'}[t])}
let rainMesh=null;
function buildRain(){const n=500,pos=new Float32Array(n*6);for(let i=0;i<n;i++){const x=rnd(-40,40),y=rnd(0,25),z=rnd(8,45);pos.set([x,y,z,x-.1,y+.8,z],i*6)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));rainMesh=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xb8c8d8,transparent:true,opacity:.6}));rainMesh.frustumCulled=false;rainMesh.visible=false;scene.add(rainMesh);
  const sp=new Float32Array(400*3);for(let i=0;i<400;i++)sp.set([rnd(-40,40),rnd(0,25),rnd(8,45)],i*3);const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));W.snow=new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:.25}));W.snow.frustumCulled=false;W.snow.visible=false;scene.add(W.snow)}
buildRain();
const DAYC=new THREE.Color(0x9fd0f0),NIGHTC=new THREE.Color(0x0a1428),DUSKC=new THREE.Color(0xf09a60),GRAYC=new THREE.Color(0x8a96a2);
function dayF(){const h=SAVE.time/60;if(h<5.5||h>21)return 0;if(h<7.5)return(h-5.5)/2;if(h<18)return 1;if(h<20.5)return 1-(h-18)/2.5*.9;return .1*(1-(h-20.5)/.5)}
function skyTick(dt){
  const wx=SAVE.wx||'clear';const f=dayF();const hr=SAVE.time/60;const dusk=(hr>17&&hr<20.5)||(hr>5.5&&hr<7.5)?1:0;
  const sky=NIGHTC.clone().lerp(DAYC,f);if(dusk)sky.lerp(DUSKC,.35);if(wx!=='clear')sky.lerp(GRAYC,.5*f+.2);scene.background=sky;scene.fog.color.copy(sky);scene.fog.far=wx==='fog'?45:130;
  sun.intensity=(.12+.85*f)*(wx==='clear'?1:.6);hemi.intensity=.35+.45*f;
  // lamba (tavan) gece parlak
  rainMesh.visible=wx==='rain';W.snow.visible=wx==='snow';
  if(rainMesh.visible){const p=rainMesh.geometry.attributes.position.array;for(let i=0;i<500;i++){p[i*6+1]-=dt*22;p[i*6+4]-=dt*22;if(p[i*6+1]<0){const y=rnd(18,26);p[i*6+1]=y;p[i*6+4]=y+.8}}rainMesh.geometry.attributes.position.needsUpdate=true}
  if(W.snow.visible){const p=W.snow.geometry.attributes.position.array;for(let i=0;i<400;i++){p[i*3+1]-=dt*2.2;p[i*3]+=Math.sin(SAVE.time*3+i)*dt*.3;if(p[i*3+1]<0)p[i*3+1]=rnd(18,26)}W.snow.geometry.attributes.position.needsUpdate=true}
}
const wxMul=()=>({clear:1,rain:.85,snow:.72,fog:.9})[SAVE.wx||'clear'];
/* ===== şehir ===== */
const CITY=[
 {id:'banka',n:'BANKA',x:-30,col:0x3a6aa0,fn:()=>openTablet('bnk')},
 {id:'rest',n:'RESTORAN',x:-18,col:0xc86a3a,fn:()=>{const n=SAVE.staff.length;if(!n)return toast('Çalışanın yok');const c=100*n;if(SAVE.money<c)return toast('Yetersiz para');addMoney(-c);SAVE.staff.forEach(s=>s.sat=Math.min(100,s.sat+12));toast('🍽️ Çalışanlara yemek ısmarladın (+memnuniyet) '+fmt(c))}},
 {id:'top',n:'TOPTANCI',x:-6,col:0x7a8a3a,fn:()=>openTablet('wh')},
 {id:'bel',n:'BELEDİYE',x:6,col:0x8a8a9a,fn:()=>openTablet('sub')},
 {id:'ev',n:'EV',x:18,col:0xa87a5a,fn:()=>{syncBoxSave();save();toast('🏠 Ev: oyun kaydedildi. Akşam markete dön!')}},
 {id:'ben',n:'BENZİNLİK',x:30,col:0xc83a3a,fn:()=>{const n=100-SAVE.gfuel;const c=Math.round(n*2);if(n<1)return toast('Jeneratör deposu dolu');if(SAVE.money<c)return toast('Yetersiz para');addMoney(-c);SAVE.gfuel=100;toast('⛽ Jeneratör yakıtı dolduruldu '+fmt(c))}}
];
function buildCity(){
  bx(90,.1,6,0x9a9a9a,0,-.05,36.5);                       // karşı kaldırım
  bx(90,.1,10,0x6a8a5a,0,-.1,46);
  CITY.forEach((b,i)=>{
    bx(9,8,8,b.col,b.x,4,45);bx(9.4,.5,8.4,0x333333,b.x,8.2,45);
    const sg=new THREE.Mesh(new THREE.PlaneGeometry(7,1.2),new THREE.MeshBasicMaterial({map:textTex(b.n,320,56,'#fff','rgba(20,20,30,.9)','bold 34px system-ui')}));sg.position.set(b.x,6.6,40.95);sg.rotation.y=Math.PI;scene.add(sg);
    bx(2,3,.3,0x222a30,b.x,1.5,40.9);
    const mk=new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.4,.05,20),new THREE.MeshBasicMaterial({color:0xffe27a,transparent:true,opacity:.5}));mk.position.set(b.x,.06,38.4);scene.add(mk);
    W.col.push({x:b.x,z:45,hw:4.5,hd:4,id:'city'});b.z=38.4});
  // gaz pompaları (benzinlik)
  bx(1,2,.6,0xe8e8e8,30,1,37.5);
  // sokak lambaları + parklar
  for(let x=-40;x<=40;x+=10)bx(.2,5,.2,0x444444,x,2.5,13.2);
  // araçlar (süs)
  W.cars=[];for(let i=0;i<5;i++){const g=new THREE.Group();const col=pick([0xc83a3a,0x3a6ac8,0xe8c83a,0x4ac878,0xe8e8e8]);bx(3.6,1,1.7,col,0,.8,0,g);bx(2,.8,1.6,col,-.2,1.6,0,g);[[-1.2,.85],[1.2,.85],[-1.2,-.85],[1.2,-.85]].forEach(p=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,.3,10),MX(0x222));w.rotation.x=Math.PI/2;w.position.set(p[0],.4,p[1]);g.add(w)});g.position.set(-40+i*18,0,i%2?25:29.5);g.userData.dir=i%2?1:-1;g.rotation.y=i%2?0:Math.PI;scene.add(g);W.cars.push(g)}
  // kendi aracın
  W.own=new THREE.Group();bx(3.6,1,1.7,0x2a6ac4,0,.8,0,W.own);bx(2,.8,1.6,0x2a6ac4,-.2,1.6,0,W.own);W.own.position.set(14,0,12.2);W.own.visible=false;scene.add(W.own);
}
buildCity();
function nearX(){
  if(PAUSED)return null;
  // şehir noktaları
  if(P.z>20)for(const b of CITY)if(Math.hypot(P.x-b.x,P.z-b.z)<3){return{k:'x',lab:'GİR',h:b.n+' — bas',run:()=>{b.fn()}}}
  // hırsız yakalama
  const th=CUS.find(c=>c.st==='steal'&&Math.hypot(c.x-P.x,c.z-P.z)<2.4);if(th)return{k:'x',lab:'YAKALA',h:'🕵️ Hırsız! Yakala',run:()=>caught(th,'player')};
  // kirlilik
  if(!P.carry){const d=DIRT.find(d=>Math.hypot(d.x-P.x,d.z-P.z)<1.9);if(d)return{k:'x',lab:'TEMİZLE',h:'🧹 Kirli zemin — basılı tut',hold:1,run:(n,dt)=>{d.t+=dt;if(d.t>.8){cleanDirt(d);SND.pop()}}}}
  // buzdolabı bilgisi
  return null;
}
/* ===== şube, toptancı, online sipariş, olaylar ===== */
function whDiscount(){return .85}
function whCap(){return SAVE.upg.kamyon?200:SAVE.upg.panelvan?80:30}
function drawWh(L){
  SAVE.whToday=SAVE.whToday||{day:0,n:0};if(SAVE.whToday.day!==SAVE.day)SAVE.whToday={day:SAVE.day,n:0};
  rowUI(L,'<b>🏬 Toptancı</b>','Ürünler %15 ucuz, 1 saatte teslim · bugünkü kapasite '+SAVE.whToday.n+'/'+whCap()+' adet ('+(SAVE.upg.kamyon?'kamyonet':SAVE.upg.panelvan?'panelvan':'el arabası')+')');
  const sel=document.createElement('select');sel.className='sel2';['Hepsi'].concat(CATS).forEach(c=>{const o=document.createElement('option');o.textContent=c;if(c===selCat)o.selected=true;sel.appendChild(o)});sel.onchange=()=>{selCat=sel.value;renderTablet()};rowUI(L,'Kategori',null,sel);
  PRODS.filter(p=>unlocked(p)&&(selCat==='Hepsi'||p.cat===selCat)).forEach(p=>{const pr=Math.round(buyCost(p.id)*whDiscount()*10)/10;rowUI(L,p.ic+' <b>'+p.n+'</b>','Toptan '+fmt(pr)+' (normal '+fmt(buyCost(p.id))+')',mkBtn('×'+p.cap+' al',()=>{const n=p.cap,c=pr*n;if(SAVE.money<c)return toast('Yetersiz para');if(SAVE.whToday.n+n>whCap())return toast('Günlük taşıma kapasitesi doldu');addMoney(-c);SAVE.whToday.n+=n;SAVE.orders.push({pid:p.id,n,at:absNow()+60,cost:pr});ctr('orders');toast('🏬 Toptan sipariş: 1 saatte teslim');renderTablet()},false,'g'))});
}
const BR_N=['Çarşı Şubesi','Sahil Şubesi','Üniversite Şubesi'];
function drawBranch(L){
  SAVE.br=SAVE.br||[];rowUI(L,'<b>🏛️ Belediye — Şubeler</b>','Şube lisansı + kuruluş: seviye 10+. Şubeler günlük kâr getirir; stok yatırımı ve müdür gerekir.');
  SAVE.br.forEach((b,i)=>{const d=document.createElement('div');d.style.cssText='display:flex;gap:4px';d.appendChild(mkBtn('Stok +₺2000',()=>{if(SAVE.money<2000)return;addMoney(-2000);b.stock+=2000;renderTablet()},SAVE.money<2000));d.appendChild(mkBtn(b.mgr?'Müdür ✓':'Müdür ₺1500',()=>{if(b.mgr||SAVE.money<1500)return;addMoney(-1500);b.mgr=1;renderTablet()},b.mgr||SAVE.money<1500,'g'));
    rowUI(L,'🏬 <b>'+b.n+'</b>','Stok yatırımı '+fmt(b.stock)+' · son kâr '+fmt(b.last||0)+' · müdür '+(b.mgr?'var':'yok (kâr yarım)'),d)});
  if(SAVE.br.length<3){const cost=25000*(SAVE.br.length+1),lock=level()<10;rowUI(L,'Yeni şube: '+BR_N[SAVE.br.length],lock?'Seviye 10 gerekli':'Lisans + kuruluş '+fmt(cost),mkBtn(fmt(cost),()=>{if(SAVE.money<cost||lock)return;addMoney(-cost);SAVE.br.push({n:BR_N[SAVE.br.length],stock:3000,mgr:0,last:0});logEv('🏬 Yeni şube açıldı');toast('🏬 Yeni şube!');ctr('branch');renderTablet()},lock||SAVE.money<cost,'g'))}
  const tax=Math.round((SAVE.today.income||0)*.0);rowUI(L,'🧾 Vergi','Her 10 günde gelirin %3\'ü otomatik ödenir');
  rowUI(L,'<b>Araçlar</b>',null);
  [['transpalet','Elektrikli transpalet','Aynı üründen en çok 3 koliyi birleştirip taşırsın',3500,3],['forklift','Forklift','Koli taşıma ×2, dizme hızı ×2',7000,5],['panelvan','Panelvan','Toptancıdan günlük 80 adet',10000,6],['kamyonet','Kamyonet','Toptancıdan günlük 200 adet',16000,8],['cam','Güvenlik kameraları','Hırsız şüphelisi işaretlenir',2500,3],['alarm','Alarm sistemi','Hırsız kapıda %60 yakalanır',3000,4],['gen','Jeneratör','Elektrik kesintisinde soğutucular çalışır (yakıt gerekir)',7000,5]].forEach(([k,n,d,c,l])=>{const has=SAVE.upg[k],lock=l>level();rowUI(L,'🚛 <b>'+n+'</b>',d+(lock?' · Seviye '+l:''),mkBtn(has?'✓':fmt(c),()=>{if(SAVE.money<c||has||lock)return;addMoney(-c);SAVE.upg[k]=1;ctr('upg');if(k==='kamyonet')SAVE.upg.panelvan=1;if(W.own)W.own.visible=!!SAVE.upg.panelvan;toast('Alındı: '+n);renderTablet()},has||lock||SAVE.money<c,'g'))});
}
let ONL=[];
function genOnline(){ONL=[];const n=ri(1,3+Math.floor(level()/4));const pool=PRODS.filter(p=>unlocked(p)&&p.tier===1);for(let i=0;i<n;i++){const it=[];for(let k=0;k<ri(2,4);k++){const p=pick(pool);if(!it.some(x=>x.pid===p.id))it.push({pid:p.id,q:ri(1,3)})}ONL.push({items:it,fee:ri(15,35),by:SAVE.day*1440+SAVE.time+240})}SAVE.onl=ONL}
function drawOnline(L){
  ONL=SAVE.onl||[];rowUI(L,'<b>📲 Online siparişler</b>','Ürünleri raftan hazırlar, kurye alır. Kurye ücreti dahil %20 kâr payı.');
  if(!ONL.length)rowUI(L,'Bekleyen sipariş yok',null);
  ONL.forEach((o,i)=>{const have=o.items.every(x=>stockTotal(x.pid)>=x.q);const price=o.items.reduce((a,x)=>a+myPrice(x.pid)*x.q,0);const tot=Math.round(price*1.2+o.fee);
    rowUI(L,'📦 '+o.items.map(x=>PBY[x.pid].ic+'×'+x.q).join(' '),'Toplam '+fmt(tot)+' · '+(have?'stokta':'stok yetersiz'),mkBtn('Hazırla',()=>{if(!have)return;o.items.forEach(x=>takeStock(x.pid,x.q));addMoney(tot);SAVE.stats.sold+=o.items.reduce((a,x)=>a+x.q,0);ONL.splice(i,1);SAVE.xp+=10;ctr('online');SND.coin();toast('📲 Kurye teslim aldı · +'+fmt(tot));logEv('📲 Online sipariş '+fmt(tot));courierAnim();renderTablet()},!have,'g'))});
}
function stockTotal(pid){let t=0;FXD.forEach(f=>SAVE.fx[f.id].own&&SAVE.fx[f.id].slots.forEach(S=>{if(S.p===pid&&S.ex>=0)t+=S.n}));return t}
function takeStock(pid,q){FXD.forEach(f=>{const X=SAVE.fx[f.id];if(!X.own)return;X.slots.forEach((S,i)=>{if(q>0&&S.p===pid&&S.ex>=0){const k=Math.min(q,S.n);S.n-=k;q-=k;if(S.n<=0){S.p='';S.ex=0}refreshSlot(f.id,i)}})})}
let COUR=null;function courierAnim(){if(COUR)scene.remove(COUR.m);const g=new THREE.Group();bx(1.6,.5,.5,0xe8403a,0,.5,0,g);bx(.5,.5,.5,0xe8e8e8,-.6,.95,0,g);[.7,-.7].forEach(x=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,.2,10),MX(0x222));w.rotation.x=Math.PI/2;w.position.set(x,.3,0);g.add(w)});g.position.set(-6,0,12);scene.add(g);COUR={m:g,t:0}}
const EVTS=[
 {id:'denetim',n:'🕵️ Müfettiş denetimi',w:2,f:()=>{let bad=0;FXD.forEach(f=>SAVE.fx[f.id].slots.forEach(S=>{if(S.p&&S.n>0&&S.ex<0)bad+=S.n}));const dirt=DIRT.length;if(bad||dirt>4){const fine=Math.min(SAVE.money,300+bad*20);addMoney(-fine);toast('🕵️ Denetim: bozuk ürün/kirli market — ceza '+fmt(fine));SAVE.rep=Math.max(1,SAVE.rep-.15)}else{addMoney(250);SAVE.rep=Math.min(5,SAVE.rep+.1);toast('🕵️ Denetim: market temiz! Ödül +₺250')}}},
 {id:'vip',n:'🤑 VIP müşteri günü',w:2,f:()=>{SAVE.vip=SAVE.day;toast('🤑 Bugün zengin müşteriler sık geliyor!')}},
 {id:'gazete',n:'📰 Yerel gazete haberi',w:2,f:()=>{SAVE.rep=Math.min(5,SAVE.rep+.15);toast('📰 Gazete marketini övdü: itibar ↑')}},
 {id:'kesinti',n:'⚡ Elektrik kesintisi',w:2,f:()=>{SAVE.pw={off:1,until:absNow()+ri(120,300),out:0};toast('⚡ Elektrik kesildi!',4000);SND.bad()}},
 {id:'hirsiz',n:'🕵️ Hırsızlık dalgası',w:1,f:()=>{SAVE.theftDay=SAVE.day;toast('🕵️ Mahallede hırsızlık uyarısı: dikkatli ol!')}},
 {id:'su',n:'💧 Su baskını',w:1,f:()=>{for(let i=0;i<6;i++)spawnDirt(rnd(-8,6),rnd(-6,6));toast('💧 Boru patladı! Zemini temizle')}},
 {id:'kasa',n:'🧾 Kasa arızası',w:1,f:()=>{SAVE.kasaDay=SAVE.day;toast('🧾 Kasa yavaş çalışıyor (bugün müşteri sabrı düşük)')}},
 {id:'unlu',n:'⭐ Ünlü ziyareti',w:1,f:()=>{SAVE.rep=Math.min(5,SAVE.rep+.2);for(let i=0;i<4;i++)spawnCustomer();toast('⭐ Ünlü markete geldi — kalabalık!')}},
 {id:'cocuk',n:'🧒 Kaybolan çocuk',w:1,f:()=>{toast('🧒 Kayıp çocuk anonsu: müşteriler endişeli, bugün müşteri sabrı ↑ (yardımsever havası)');SAVE.rep=Math.min(5,SAVE.rep+.05)}}
];
function dayStage3(){
  pickWeather();SAVE.pw.off=0;
  // elektrik faturası
  let fr=0,fz=0,gn=0;FXD.forEach(f=>{if(!SAVE.fx[f.id].own)return;if(f.type==='fridge')fr++;else if(f.type==='freezer')fz++;else gn++});
  const bill=Math.round((30+fr*12+fz*20+gn*3)*SAVE.infl);addMoney(-bill);logEv('💡 Elektrik faturası '+fmt(bill));
  // 10 günde bir vergi
  if(SAVE.day%10===0){const tax=Math.round(SAVE.stats.income*.0+ (SAVE.today.income||0)*.03*10);if(tax>0){addMoney(-tax);logEv('🧾 Vergi '+fmt(tax))}}
  // şubeler
  (SAVE.br||[]).forEach(b=>{const base=(18+level()*2)*(SAVE.rep/3)*(Math.min(1,b.stock/3000));let prof=Math.round(base*rnd(6,10)*(b.mgr?1:.5)*Math.max(.5,wxMul()));b.stock=Math.max(0,b.stock-Math.round(prof*.6));b.last=prof;addMoney(prof);logEv('🏬 '+b.n+' kârı '+fmt(prof))});
  if((SAVE.br||[]).length)ctr('branchDay');
  // soğuk zincir sıfırla
  FXD.forEach(f=>{SAVE.fx[f.id].temp=null});SAVE.pw.out=0;
  genOnline();
  // olay
  const tot=EVTS.reduce((a,e)=>a+e.w,0);if(Math.random()<.55){let r=Math.random()*tot,ev=EVTS[0];for(const e of EVTS){if((r-=e.w)<=0){ev=e;break}}logEv(ev.n);setTimeout(()=>{try{ev.f()}catch(e){}},2500)}
  checkProgress&&checkProgress();
}
function tick3(dt){
  skyTick(dt);
  // elektrik kesintisi yönetimi
  const pw=SAVE.pw;if(pw.off&&absNow()>=pw.until){pw.off=0;toast('💡 Elektrik geldi')}
  const on=powerOn();if(on!==lastLamp){lastLamp=on;setLights(on)}
  if(pw.off){const dm=dt*TIMESCALE;if(SAVE.upg.gen){SAVE.gfuel=Math.max(0,SAVE.gfuel-dm*.4)}
    if(!on){pw.out=(pw.out||0)+dm;
      FXD.forEach(f=>{
        if(!f.cold||!SAVE.fx[f.id].own)return;
        const X=SAVE.fx[f.id],lim=f.cold===2?240:150;
        if(pw.out>lim&&!X.warm){X.warm=1;let n=0;
          X.slots.forEach((S,i)=>{if(S.p&&S.n>0&&S.ex>=0){S.ex=-1;n+=S.n;refreshSlot(f.id,i)}});
          if(n){logEv('🌡️ Soğuk zincir koptu: '+n+' ürün bozuldu');toast('🌡️ Soğuk zincir koptu! Ürünler bozuldu',3500)}
        }
      });
    }
  }else FXD.forEach(f=>{if(SAVE.fx[f.id])SAVE.fx[f.id].warm=0});
  // kolide soğuk zincir: 3 saat yerde kalırsa bozulur
  BOXES.forEach(b=>{if(PBY[b.pid].cold&&b.ex>=0){b.age=(b.age||0)+dt*TIMESCALE;if(b.age>180){b.ex=-1;toast('🌡️ Soğuk ürün kolisi dışarıda kaldı, bozuldu')}}});
  // kirlenme
  if(CUS.length&&isOpen()){dirtT-=dt*(SAVE.wx==='rain'?2:1);if(dirtT<=0){dirtT=rnd(20,45);const c=pick(CUS);spawnDirt(c.x+rnd(-.5,.5),clamp(c.z,-6,8))}}
  // temizlikçi
  STAFF.forEach(o=>{if(o.s.t==='temizlik'){const d=DIRT[0];if(d){if(!o.path.length&&Math.hypot(o.x-d.x,o.z-d.z)>.9)o.path=pathTo(o.x,o.z,d.x,d.z);else if(Math.hypot(o.x-d.x,o.z-d.z)<=1.1){d.t+=dt*sSpeed(o.s);if(d.t>2.2){cleanDirt(d);o.s.sk=Math.min(100,o.s.sk+.3)}}}}});
  // sokak araçları
  if(W.cars)W.cars.forEach(c=>{c.position.x+=c.userData.dir*dt*6;if(c.position.x>46)c.position.x=-46;if(c.position.x<-46)c.position.x=46});
  if(COUR){COUR.t+=dt;COUR.m.position.x+=dt*9;if(COUR.t>6){scene.remove(COUR.m);COUR=null}}
  if(W.own)W.own.visible=!!SAVE.upg.panelvan;
}
Object.assign(TAB_FN,{wh:drawWh,sub:drawBranch,onl:drawOnline});
EXTRA_TABS.push(['onl','📲 Online'],['wh','🏬 Toptancı'],['sub','🏛️ Şube/Araç']);
// transpalet/forklift: koli birleştirme + hızlı dizme (alma sırasında)
{const _dn=doAct;doAct=function(n,dt){
  if(n&&n.k==='box'&&(SAVE.upg.transpalet||SAVE.upg.forklift)){const cap=SAVE.upg.forklift?6:3;const b=n.b;const same=BOXES.filter(o=>o!==b&&o.pid===b.pid&&Math.hypot(o.x-b.x,o.z-b.z)<3.2).slice(0,cap-1);let tot=b.n;same.forEach(o=>{tot+=o.n;scene.remove(o.mesh);BOXES.splice(BOXES.indexOf(o),1)});b.n=tot;}
  return _dn(n,dt)}}

/* ---------- ana döngü, gün döngüsü, kayıt, başlangıç ---------- */
const TIMESCALE=2.4;                 // gerçek saniye başına oyun dakikası
let lastT=0,saveT=0,gameOn=false,frameAcc=0,truckSt={m:'idle',t:0};
function dailyUpdate(){
  // piyasa dalgalanması + enflasyon + tedarik zammı
  SAVE.infl*=1.003+rnd(0,.002);
  BASE.forEach((b,bi)=>{const t=SAVE.trend[bi]==null?1:SAVE.trend[bi];SAVE.trend[bi]=clamp(t+(1-t)*.15+rnd(-.05,.05),.8,1.3);const s=SAVE.supp[bi]==null?1:SAVE.supp[bi];SAVE.supp[bi]=clamp(s+(1-s)*.15+rnd(-.04,.04),.85,1.5)});
  if(Math.random()<.18){const cat=pick(CATS);BASE.forEach((b,bi)=>{if(b[1]===cat)SAVE.supp[bi]=clamp((SAVE.supp[bi]||1)*1.25,.85,1.6)});SAVE.event='📈 Tedarikçi zammı: '+cat+' ürünleri pahalandı';logEv(SAVE.event)}else SAVE.event=null;
  // raf ömrü
  FXD.forEach(f=>{const X=SAVE.fx[f.id];X.slots.forEach((S,i)=>{if(S.p&&S.n>0&&PBY[S.p].exp<900){S.ex--;if(S.ex===-1){logEv('🤢 '+PBY[S.p].n+' bozuldu ('+f.id+')')}refreshSlot(f.id,i)}})});
  BOXES.forEach(b=>{if(b.ex!=null&&PBY[b.pid].exp<900)b.ex--});
  if(typeof dayStage2==='function')dayStage2();if(typeof dayStage3==='function')dayStage3();
}
function endOfDay(){
  const t=SAVE.today;let bad=0;FXD.forEach(f=>SAVE.fx[f.id].slots.forEach(S=>{if(S.p&&S.n>0&&S.ex<0)bad+=S.n}));
  if(bad){const pen=Math.min(SAVE.money,bad*2);addMoney(-pen);}
  const net=t.income-t.expense;if(net>SAVE.stats.best)SAVE.stats.best=net;
  $('sumt').textContent='Gün '+SAVE.day+' sonu';
  const B=$('sumb');B.innerHTML='';rowUI(B,'Müşteri',null,(()=>{const b=document.createElement('b');b.textContent=t.cust;return b})());rowUI(B,'Satılan ürün',null,(()=>{const b=document.createElement('b');b.textContent=t.sold;return b})());
  rowUI(B,'Gelir',null,(()=>{const b=document.createElement('b');b.textContent=fmt(t.income);return b})());rowUI(B,'Gider (sipariş/maaş/fatura)',null,(()=>{const b=document.createElement('b');b.textContent=fmt(t.expense);return b})());
  rowUI(B,'<b>Net</b>',null,(()=>{const b=document.createElement('b');b.style.color=net>=0?'#7bd44a':'#ff7a6a';b.textContent=fmt(net);return b})());
  rowUI(B,'Kaçan/Kaybedilen müşteri',null,(()=>{const b=document.createElement('b');b.textContent=t.lost;return b})());rowUI(B,'İtibar',null,(()=>{const b=document.createElement('b');b.textContent='⭐ '+SAVE.rep.toFixed(2);return b})());
  if(bad)rowUI(B,'🤢 Bozuk ürün cezası',null,(()=>{const b=document.createElement('b');b.textContent='−'+fmt(bad*2);return b})());
  if(typeof endOfDayX==='function')endOfDayX(B);
  // bar grafiği (son günler)
  SAVE.hist=SAVE.hist||[];SAVE.hist.push({d:SAVE.day,n:net});if(SAVE.hist.length>14)SAVE.hist.shift();
  const gr=document.createElement('div');gr.style.cssText='display:flex;align-items:flex-end;gap:3px;height:60px;margin-top:8px';const mx=Math.max(1,...SAVE.hist.map(h=>Math.abs(h.n)));SAVE.hist.forEach(h=>{const i=document.createElement('i');i.style.cssText=`flex:1;display:block;height:${Math.max(3,Math.abs(h.n)/mx*56)}px;background:${h.n>=0?'#7bd44a':'#ff7a6a'}`;gr.appendChild(i)});B.appendChild(gr);
  openOv('sum');save();
}
$('sumok').onclick=()=>{closeOv('sum');SAVE.day++;SAVE.time=8*60;SAVE.today={cust:0,income:0,expense:0,lost:0,sold:0};dailyUpdate();toast('☀️ Gün '+SAVE.day+' başladı'+(SAVE.event?' · '+SAVE.event:''),3000);save()};
function truckTick(dt){
  const T=W.truck;
  if(truckSt.m==='idle'){const d=deliverDue();if(d&&gameOn){truckSt.m='in';T.position.x=-34}}
  else if(truckSt.m==='in'){T.position.x=Math.min(-9.5,T.position.x+dt*9);if(T.position.x>=-9.5){truckSt={m:'wait',t:3.5};const n=deliverOrders();toast('🚚 Tedarik tırı geldi — '+n+' koli teslimat bölgesinde');SND.door()}}
  else if(truckSt.m==='wait'){truckSt.t-=dt;if(truckSt.t<=0)truckSt.m='out'}
  else if(truckSt.m==='out'){T.position.x+=dt*9;if(T.position.x>34){truckSt.m='idle';T.position.x=-34}}
}
const deliverDue=()=>{const now=SAVE.day*1440+SAVE.time;return SAVE.orders.some(o=>o.at<=now)};
function frame(now){
  requestAnimationFrame(frame);const lim=1000/SET.fps;if(now-lastT<lim-2)return;const dt=Math.min(.05,(now-lastT)/1000||.016);lastT=now;
  if(!gameOn){const t=now/6000;cam.position.set(Math.sin(t)*16,5,12+Math.cos(t)*3);cam.rotation.set(-.15,Math.sin(t)*.4,0);renderer.render(scene,cam);return}
  if(!PAUSED){
    SAVE.time+=dt*TIMESCALE;
    if(SAVE.time>=22*60&&!P.closing){P.closing=true;toast('🔔 Market kapandı. Müşterilerin çıkmasını bekle')}
    if(P.closing&&(CUS.length===0||SAVE.time>=23*60)){P.closing=false;CUS.forEach(c=>scene.remove(c.mesh));CUS.length=0;endOfDay()}
    playerMove(dt);custTick(dt);truckTick(dt);
    NEAR=nearInfo();const a=$('act');if(NEAR){a.classList.remove('off');a.textContent=NEAR.lab;$('hint').style.display='block';$('hint').textContent=NEAR.h}else{a.classList.add('off');a.textContent='—';$('hint').style.display='none'}
    if(NEAR&&(IN.actEdge||(NEAR.hold&&(IN.act||SAVE.upg.auto))))doAct(NEAR,dt);IN.actEdge=false;
    if(typeof tick2==='function')tick2(dt);if(typeof tick3==='function')tick3(dt);
    saveT+=dt;if(saveT>20){saveT=0;syncBoxSave();save()}
    // duvar saati
    W.clockHand.rotation.z=-(SAVE.time/60%12)/12*Math.PI*2;
  }else IN.actEdge=false;
  hudT+=dt;if(hudT>.25){hudT=0;hud()}
  renderer.render(scene,cam);
}
let hudT=0;
/* ayarlar */
function openPause(){const B=$('pausebody');B.innerHTML='';
  const sl=(l,k,mn,mx,st,fn)=>{const d=document.createElement('div');d.className='row';d.innerHTML=`<div>${l}</div>`;const i=document.createElement('input');i.type='range';i.min=mn;i.max=mx;i.step=st;i.value=SET[k];i.style.maxWidth='55%';i.oninput=()=>{SET[k]=+i.value;saveSet();fn&&fn()};d.appendChild(i);B.appendChild(d)};
  sl('Ses','vol',0,100,5,()=>{if(AU.m)AU.m.gain.value=SET.vol/100});sl('Kamera hassasiyeti','sens',.4,2.5,.1);
  const g=document.createElement('div');g.className='row';g.innerHTML='<div>Grafik</div>';const gs=document.createElement('select');gs.className='sel2';['Düşük','Orta','Yüksek'].forEach((n,i)=>{const o=document.createElement('option');o.value=i;o.textContent=n;if(i===SET.gfx)o.selected=true;gs.appendChild(o)});gs.onchange=()=>{SET.gfx=+gs.value;saveSet();applyGfx()};g.appendChild(gs);B.appendChild(g);
  const f=document.createElement('div');f.className='row';f.innerHTML='<div>FPS sınırı</div>';const fs=document.createElement('select');fs.className='sel2';[30,60,90,120].forEach(n=>{const o=document.createElement('option');o.value=n;o.textContent=n;if(n===SET.fps)o.selected=true;fs.appendChild(o)});fs.onchange=()=>{SET.fps=+fs.value;saveSet()};f.appendChild(fs);B.appendChild(f);
  const lg=document.createElement('div');lg.className='row';lg.innerHTML='<div>Dil</div><b>Türkçe</b>';B.appendChild(lg);
  const sv=document.createElement('div');sv.className='row';sv.innerHTML='<div>Kayıt<small>Otomatik kayıt her 20 sn ve gün sonunda · bu cihazda saklanır</small></div>';sv.appendChild(mkBtn('Şimdi kaydet',()=>{syncBoxSave();save();toast('Kaydedildi')}));B.appendChild(sv);
  openOv('pause')}
$('bpause').onclick=openPause;$('presume').onclick=()=>closeOv('pause');$('btab').onclick=()=>{if(gameOn)openTablet()};$('tclose').onclick=()=>closeOv('tablet');
$('preset').onclick=()=>{if(confirm('Tüm ilerleme silinsin mi?')){localStorage.removeItem(SKEY);location.reload()}};
window.marketGeri=()=>{if(_uiopen()&&$('start').style.display!=='flex'){['tablet','co','sum','pause'].forEach(i=>$(i).style.display==='flex'&&closeOv(i));return true}return false};
/* başlat */
function init(){
  buildWorld();const had=loadSave();SAVE.staff=Array.isArray(SAVE.staff)?SAVE.staff:[];SAVE.ctr=SAVE.ctr||{};SAVE.own=SAVE.own||{};syncStaff();rebuildBoxes();FXD.forEach(f=>refreshFixture(W.fx[f.id]));rebuildCols();
  if(!had){ // başlangıç: birkaç ürün hazır
    const seed=[['p0_1',10],['p18_1',12],['p35_1',10]];seed.forEach(([pid,n])=>{});
  }
  $('loadbar').firstChild.style.width='100%';const b=$('bgo');b.disabled=false;b.textContent=had?'▶ DEVAM ET':'▶ OYNA';
  b.onclick=()=>{auInit();$('start').style.display='none';PAUSED=false;gameOn=true;P.x=8.6;P.z=6.2;lastT=performance.now();if(!had){toast('Hoş geldin! Tableti aç (📱), ürün sipariş ver. Tır gelince koliyi rafa diz.',5000);SAVE.orders.push({pid:'p18_1',n:24,at:SAVE.day*1440+9*60+0,cost:0},{pid:'p42_1',n:12,at:SAVE.day*1440+9*60,cost:0},{pid:'p24_1',n:10,at:SAVE.day*1440+9*60,cost:0});SAVE.time=8*60+50}};
  requestAnimationFrame(frame);
}
init();
window.__mu={SAVE,P,IN,CUS,W,PBY,PRODS,cam,get NEAR(){return NEAR},openTablet,openCheckout,spawnCustomer,stockInto,hud,get CO(){return CO}};

