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
function loadSave(){let s=null;try{s=JSON.parse(localStorage.getItem(SKEY)||'null')}catch(e){if(typeof bkLatest==='function')s=bkLatest()}try{if(s&&s.v===1){const b=newSave();SAVE=Object.assign(b,s);SAVE.today=Object.assign(b.today,s.today);SAVE.stats=Object.assign(b.stats,s.stats);FXD.forEach(f=>{if(!SAVE.fx[f.id])SAVE.fx[f.id]=b.fx[f.id]});return true}}catch(e){}return false}
const save=()=>{if(window.__nosave)return;try{localStorage.setItem(SKEY,JSON.stringify(SAVE))}catch(e){}};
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
