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
  const L=$('tlist');L.innerHTML='';
  {const ks=tab==='ord'?Object.keys(cart).filter(k=>cart[k]>0):[];const ct=ks.reduce((a,k)=>a+cart[k]*buyCost(k),0),un=ks.reduce((a,k)=>a+cart[k],0),left=SAVE.money-ct;
   const r=rowUI(L,'<b>Paran</b>',null,(()=>{const d=document.createElement('div');d.style.cssText='text-align:right;line-height:1.35';
     d.innerHTML='<b style="color:#ffe27a;font-size:16px">'+fmt(SAVE.money)+'</b>'+(ks.length?'<div style="font-size:13px;color:#cfe3f1">Seçili: <b>'+fmt(ct)+'</b> · '+ks.length+' kalem, '+un+' adet</div><div style="font-size:13px;font-weight:800;color:'+(left<0?'#ff7a7a':'#8ff0b0')+'">'+(left<0?'Eksik: '+fmt(-left):'Kalan: '+fmt(left))+'</div>':'');return d})());
   r.style.cssText='position:sticky;top:-1px;z-index:5;background:#16212c;box-shadow:0 4px 8px #0008'}
  if(tab==='ord')drawOrder(L);else if(tab==='prc')drawPrices(L);else if(tab==='up')drawUpgrades(L);else if(tab==='st')drawStatus(L);else if(typeof TAB_FN!=='undefined'&&TAB_FN[tab])TAB_FN[tab](L);
}
function nextDelivery(){const now=SAVE.day*1440+SAVE.time;const slots=[9*60,15*60];for(const d of [SAVE.day,SAVE.day+1])for(const s of slots){const t=d*1440+s;if(t>now+20)return t}return now+600}
function delivTxt(t){const d=Math.floor(t/1440),m=t%1440;return (d>SAVE.day?'yarın ':'bugün ')+String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
function drawOrder(L){
  const cats=['Hepsi','🔥 Talep görenler'].concat(CATS);const sel=document.createElement('select');sel.className='sel2';cats.forEach(c=>{const o=document.createElement('option');o.textContent=c;if(c===selCat)o.selected=true;sel.appendChild(o)});sel.onchange=()=>{selCat=sel.value;renderTablet()};
  rowUI(L,'Kategori',null,sel);
  const total=Object.keys(cart).reduce((a,k)=>a+cart[k]*buyCost(k),0);
  const pend=SAVE.orders.length?'Bekleyen sipariş: '+SAVE.orders.length+' kalem':'';
  rowUI(L,'<b>Sepet: '+fmt(total)+'</b>',(pend?pend+' · ':'')+'teslimat: '+delivTxt(nextDelivery()),(()=>{const d=document.createElement('div');if(total)d.appendChild(mkBtn('Sepeti boşalt',()=>{cart={};renderTablet()},false,'r'));d.appendChild(mkBtn(total&&SAVE.money<total?'Yetersiz para':'Sipariş ver',()=>{if(!total)return;if(SAVE.money<total){toast('Yetersiz para');return}const at=nextDelivery();Object.keys(cart).forEach(k=>{if(cart[k]>0)SAVE.orders.push({pid:k,n:cart[k],at,cost:buyCost(k)})});addMoney(-total);ctr('orders');cart={};toast('📦 Sipariş verildi, '+delivTxt(at)+' gelir');renderTablet()},!total||SAVE.money<total,'g'));return d})());
  const HOTSEL=selCat==='🔥 Talep görenler';const DM={};PRODS.forEach(p=>DM[p.id]=demandOf(p));
  PRODS.filter(p=>HOTSEL?(unlocked(p)&&DM[p.id].sc>0):(selCat==='Hepsi'||p.cat===selCat)).sort((a,b)=>HOTSEL?DM[b.id].sc-DM[a.id].sc:0).forEach(p=>{
    const lock=!unlocked(p);const c=cart[p.id]||0;const d=document.createElement('div');d.style.cssText='display:flex;gap:4px;align-items:center';
    if(lock){const s=document.createElement('small');s.textContent='Sv '+p.lvl;d.appendChild(s)}else{
      [['−',-1],['+1',1],['+10',10]].forEach(([t,v])=>d.appendChild(mkBtn(t,()=>{cart[p.id]=Math.max(0,(cart[p.id]||0)+v);renderTablet()},false)));const q=document.createElement('b');q.textContent=c;q.style.minWidth='22px';q.style.textAlign='center';d.insertBefore(q,d.children[1])}
    const sugg=mref(p.id);const dm=DM[p.id];const st=stockOf(p.id);rowUI(L,(lock?'🔒 ':'')+(dm.hot&&!lock?'🔥 ':'')+p.ic+' <b>'+p.n+'</b>'+(dm.tags.length&&!lock?'<div style="color:#ffb74d;font-size:12px;margin-top:2px">'+dm.tags.join(' · ')+'</div>':''),'Elde '+st+' · Alış '+fmt(buyCost(p.id))+' · piyasa '+fmt(sugg)+' · '+(p.cold===1?'❄️ soğuk':p.cold===2?'🧊 dondurucu':'raf')+(p.exp<900?' · SKT '+p.exp+'g':'')+(c?' · <b style="color:#ffe27a">Sepette ×'+c+' = '+fmt(c*buyCost(p.id))+'</b>':''),d).style.opacity=lock?.5:1;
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
