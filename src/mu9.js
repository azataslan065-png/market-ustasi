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
const KMAP={banka:'c/building-skyscraper-e',rest:'c/building-c',top:'i/building-f',bel:'c/building-f',ev:'s/building-type-d',ben:'i/building-h'};
const CARK=['v/sedan','v/sedan-sports','v/suv','v/suv-luxury','v/taxi','v/hatchback-sports','v/van','v/police','v/delivery','v/truck'];
let CAR_ROT=Math.PI/2,LAMP_ROT=0;
function buildCityBack(){
  if(!KC.ok)return;const sk=['c/building-skyscraper-a','c/building-skyscraper-b','c/building-skyscraper-c','c/building-skyscraper-d','c/building-skyscraper-e'];
  const lo=Object.keys(KC.geo).filter(k=>k.startsWith('c/low-detail'));
  // yol karoları (10 m)
  for(let x=-45;x<=45;x+=10)placeS('r/road-straight',x,27,10,Math.PI/2,false,.012);
  // arka sıra: ortada gökdelen, uçlarda sanayi
  for(let x=-54,i=0;x<=54;x+=12,i++){if(Math.abs(x)>30){const ind=['i/building-d','i/building-e','i/building-g','i/building-m','i/building-t'][i%5];placeBld(ind,x,60,9,Math.PI,false);if(i%2)placeS('i/chimney-large',x+(x>0?5:-5),66,6,0,false)}else placeBld(sk[i%5],x+rnd(-1,1),58+rnd(0,3),10.5,Math.PI,false)}
  placeS('i/water-tower',-46,53,6,0,false);placeS('i/windmill',48,54,6,0,false);placeS('i/detail-tank-large',-38,54,5,0,false);
  for(let i=0;i<3;i++)placeS('i/shipping-container-'+'abc'[i],-36+i*2.6,50,8,0,false);
  placeS('i/solar-panel-landscape-group',40,52,5,Math.PI,false);
  for(let x=-60,i=0;x<=60;x+=7,i++)placeBld(lo[i%lo.length],x,76,6.5,Math.PI,false);
  // yanlarda banliyö evleri
  for(let z=16,i=0;z<=52;z+=12,i++){const k=['s/building-type-b','s/building-type-e','s/building-type-f','s/building-type-k'][i%4];placeBld(k,-52,z+6,8,Math.PI/2,false);placeBld(k,52,z+6,8,-Math.PI/2,false);placeS('s/tree-large',-46,z+6,4.5,0,false);placeS('s/tree-large',46,z+6,4.5,0,false)}
  // karşı kaldırımda ağaçlar, tabelalar
  [-24,-12,0,12,24,36].forEach(x=>placeS('s/tree-large',x,36.4,4.2,0,false));
  placeS('r/road-sign-street',-40,21.8,4.5,0,false);placeS('r/road-sign-stop',40,21.8,4.5,Math.PI,false);
  // sokak lambaları
  for(let x=-42;x<=42;x+=12)placeS('r/light-square',x,21.4,5.5,LAMP_ROT,false);
  placeS('r/construction-cone',-14,23,4,0,false);placeS('r/construction-barrier',-15.2,23,4,0,false);
}
function buildCity(){
  bx(90,.1,6,0x9a9a9a,0,-.05,36.5);                       // karşı kaldırım
  bx(90,.1,10,0x6a8a5a,0,-.1,46);
  CITY.forEach((b,i)=>{
    if(KC.ok){const m=placeBld(KMAP[b.id],b.x,46,7.5,Math.PI,true);b.front=46-KC.info[KMAP[b.id]].d*m.scale.x/2}else{bx(9,8,8,b.col,b.x,4,45);bx(9.4,.5,8.4,0x333333,b.x,8.2,45)}
    const sg=new THREE.Mesh(new THREE.PlaneGeometry(7,1.2),new THREE.MeshBasicMaterial({map:textTex(b.n,320,56,'#fff','rgba(20,20,30,.9)','bold 34px system-ui')}));sg.position.set(b.x,KC.ok?3.4:6.6,KC.ok?b.front-.15:40.95);if(KC.ok)sg.scale.set(.75,.8,1);sg.rotation.y=Math.PI;scene.add(sg);
    if(!KC.ok)bx(2,3,.3,0x222a30,b.x,1.5,40.9);
    const mk=new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.4,.05,20),new THREE.MeshBasicMaterial({color:0xffe27a,transparent:true,opacity:.5}));mk.position.set(b.x,.06,38.4);scene.add(mk);
    W.col.push({x:b.x,z:45,hw:4.5,hd:4,id:'city'});b.z=38.4});
  // gaz pompaları (benzinlik)
  bx(1,2,.6,0xe8e8e8,30,1,37.5);
  // sokak lambaları + parklar
  for(let x=-40;x<=40;x+=10)bx(.2,5,.2,0x444444,x,2.5,13.2);
  // araçlar (süs)
  W.cars=[];for(let i=0;i<5;i++){let g;if(KC.ok){g=new THREE.Group();const m=placeS(pick(CARK),0,0,1.6,0,true);scene.remove(m);m.rotation.y=(i%2?1:-1)*CAR_ROT;g.add(m)}else{g=new THREE.Group();bx(3.6,1,1.7,0x888888,0,.8,0,g)}
    g.position.set(-40+i*18,0,i%2?25:29.5);g.userData.dir=i%2?1:-1;scene.add(g);W.cars.push(g)}
  // kendi aracın
  W.own=new THREE.Group();if(KC.ok){const m=placeS('v/van',0,0,1.6,0,true);scene.remove(m);W.own.add(m)}else{bx(3.6,1,1.7,0x2a6ac4,0,.8,0,W.own)}W.own.position.set(14,0,12.2);W.own.visible=false;scene.add(W.own);
}
function initCity(){buildCity();buildCityBack()}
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
