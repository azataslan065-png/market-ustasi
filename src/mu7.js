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
$('sumok').onclick=()=>{closeOv('sum');for(const k in missCount)delete missCount[k];SAVE.day++;SAVE.time=8*60;SAVE.today={cust:0,income:0,expense:0,lost:0,sold:0};dailyUpdate();toast('☀️ Gün '+SAVE.day+' başladı'+(SAVE.event?' · '+SAVE.event:''),3000);save()};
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
    if(typeof tick2==='function')tick2(dt);if(typeof tick3==='function')tick3(dt);personsUpdate(dt);screensTick(dt);
    saveT+=dt;if(saveT>8){saveT=0;syncBoxSave();save()}
    // duvar saati
    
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
  const sv=document.createElement('div');sv.className='row';sv.innerHTML='<div>Kayıt<small>Otomatik kayıt her 8 sn, her dokunuşta, uygulamadan çıkarken ve gün sonunda · bu cihazda saklanır</small></div>';sv.appendChild(mkBtn('Şimdi kaydet',()=>{syncBoxSave();save();toast('Kaydedildi')}));B.appendChild(sv);
  const cr=document.createElement('div');cr.style.cssText='font-size:11px;opacity:.65;padding:8px 4px;line-height:1.4';cr.innerHTML='İnsan modeli: "man sitting" — Ace-of_spades (Sketchfab), CC-BY-4.0';B.appendChild(cr);
  openOv('pause')}
$('bpause').onclick=openPause;$('presume').onclick=()=>closeOv('pause');$('btab').onclick=()=>{if(gameOn)openTablet()};$('tclose').onclick=()=>closeOv('tablet');
$('preset').onclick=()=>{if(confirm('Tüm ilerleme silinsin mi?')){localStorage.removeItem(SKEY);location.reload()}};
window.marketGeri=()=>{if(_uiopen()&&$('start').style.display!=='flex'){['tablet','co','sum','pause'].forEach(i=>$(i).style.display==='flex'&&closeOv(i));return true}return false};
/* başlat */
function init(){
  buildWorld();initCity();const had=loadSave();SAVE.staff=Array.isArray(SAVE.staff)?SAVE.staff:[];SAVE.ctr=SAVE.ctr||{};SAVE.own=SAVE.own||{};syncStaff();rebuildBoxes();FXD.forEach(f=>refreshFixture(W.fx[f.id]));rebuildCols();
  if(!had){ // başlangıç: birkaç ürün hazır
    const seed=[['p0_1',10],['p18_1',12],['p35_1',10]];seed.forEach(([pid,n])=>{});
  }
  $('loadbar').firstChild.style.width='100%';const b=$('bgo');b.disabled=false;b.textContent=had?'▶ DEVAM ET':'▶ OYNA';
  b.onclick=()=>{auInit();$('start').style.display='none';PAUSED=false;gameOn=true;P.x=8.6;P.z=6.2;lastT=performance.now();if(!had){toast('Hoş geldin! Tableti aç (📱), ürün sipariş ver. Tır gelince koliyi rafa diz.',5000);SAVE.orders.push({pid:'p18_1',n:24,at:SAVE.day*1440+9*60+0,cost:0},{pid:'p42_1',n:12,at:SAVE.day*1440+9*60,cost:0},{pid:'p24_1',n:10,at:SAVE.day*1440+9*60,cost:0});SAVE.time=8*60+50}};
  requestAnimationFrame(frame);
}
Promise.all([loadChar(),loadCity()]).then(()=>{init();
window.__mu={SAVE,P,IN,CUS,W,PBY,PRODS,cam,get NEAR(){return NEAR},openTablet,openCheckout,spawnCustomer,stockInto,hud,get CO(){return CO}};
});
