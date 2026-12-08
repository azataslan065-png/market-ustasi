/* ---------- aşama 2: personel, kampanya, görev/başarım, kredi, rakip, araştırma, kendi marka ---------- */
const STYPES={kasiyer:{n:'Kasiyer',ic:'🧑‍💼',wage:120,col:0x2a6ab0},raf:{n:'Raf Görevlisi',ic:'📦',wage:105,col:0x3a9a5a},depo:{n:'Depocu',ic:'🏗️',wage:115,col:0x8a6a3a},temizlik:{n:'Temizlik Görevlisi',ic:'🧹',wage:90,col:0x3ab0b0},guvenlik:{n:'Güvenlik',ic:'🛡️',wage:130,col:0x333a4a},mudur:{n:'Müdür Yardımcısı',ic:'🎩',wage:210,col:0x7a3a8a}};
const SNAMES=['Ahmet','Mehmet','Ali','Mustafa','Hasan','Hüseyin','İbrahim','Murat','Emre','Burak','Can','Kerem','Oğuz','Tolga','Serkan','Volkan','Yusuf','Barış','Cem','Onur'];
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
  const walk=()=>{if(!o.path.length)return true;const p=o.path[0],dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz);if(d<.15){o.path.shift();return !o.path.length}const st=Math.min(d,1.7*sp*dt);o.x+=dx/d*st;o.z+=dz/d*st;o.mesh.rotation.y+=wrapA(Math.atan2(dx,dz)-o.mesh.rotation.y)*Math.min(1,dt*8);pMove(o.mesh,1);return false};
  if(s.t==='kasiyer'){
    if(o.path.length){walk()}else{const h=HOME.kasiyer;if(Math.hypot(o.x-h.x,o.z-h.z)>.4)o.path=pathTo(o.x,o.z,h.x,h.z);o.mesh.rotation.y+=wrapA(Math.PI-o.mesh.rotation.y)*Math.min(1,dt*5)}
    const fc=frontCustomer();if(fc&&!CO){fc.autoT=(fc.autoT||0)+dt*sp;if(fc.autoT>3.5+fc.cart.length*.35){autoServe(fc,s)}}
  }else if(s.t==='temizlik'){
    if(!o.dirt||!DIRT.includes(o.dirt)){o.dirt=null;o.cl=0;let b=1e9;DIRT.forEach(d=>{const k=Math.hypot(d.x-o.x,d.z-o.z);if(k<b){b=k;o.dirt=d}});o.path=[]}
    const d=o.dirt;
    if(d){const dist=Math.hypot(o.x-d.x,o.z-d.z);
      if(dist>1.0){if(!o.path.length){o.path=pathTo(o.x,o.z,d.x,d.z);if(!o.path.length)o.path=[{x:d.x,z:d.z}]}walk()}
      else{o.path=[];o.mesh.rotation.y+=wrapA(Math.atan2(d.x-o.x,d.z-o.z)-o.mesh.rotation.y)*Math.min(1,dt*8);o.cl=(o.cl||0)+dt*sp;if(o.cl>2.2){cleanDirt(d);o.dirt=null;o.cl=0;s.sk=Math.min(100,s.sk+.3);ctr('cleaned')}}
    }else{if(o.path.length)walk();else{const h=HOME.temizlik;if(Math.hypot(o.x-h.x,o.z-h.z)>.5)o.path=pathTo(o.x,o.z,h.x,h.z)}}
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
const LN=()=>{if(SAVE.loan){(SAVE.loans=SAVE.loans||[]).push({principal:SAVE.loan.left,left:SAVE.loan.left,inst:SAVE.loan.inst,days:SAVE.loan.days,rate:.015});SAVE.loan=null}return SAVE.loans=SAVE.loans||[]};
const debtTotal=()=>LN().reduce((a,l)=>a+l.left,0);
const creditLimit=()=>Math.round(((SAVE.rep-1)*5000+level()*800)/100)*100;
const loanRate=()=>clamp(.021-(SAVE.rep-1)*.003,.009,.021);
let bankSel={amt:5000,term:10,msg:'',offer:0};
function bankCheck(amt){ // banka kararı: {ok,max,why}
  const n=LN().length,debt=debtTotal(),lim=creditLimit(),avail=Math.max(0,lim-debt);
  if(n>=3)return{ok:false,max:0,why:'En fazla 3 aktif kredi çekebilirsin. Birini kapat.'};
  if(level()<2)return{ok:false,max:0,why:'Banka için en az Seviye 2 gerekli.'};
  if(SAVE.rep<1.5)return{ok:false,max:0,why:'Market puanın ('+SAVE.rep.toFixed(1)+'⭐) düşük. Banka en az 1,5⭐ istiyor.'};
  if(avail<1000)return{ok:false,max:avail,why:'Limitin dolu: borcun '+fmt(debt)+' / limit '+fmt(lim)+'. Puanını yükselt veya borç öde.'};
  if(amt<=avail)return{ok:true,max:avail,why:''};
  return{ok:false,max:Math.floor(avail/100)*100,why:'Talebin limiti aşıyor. Banka en fazla '+fmt(Math.floor(avail/100)*100)+' onaylayabilir.'}}
function takeLoan(amt,term){const r=loanRate(),tot=Math.round(amt*(1+r*term));LN().push({principal:amt,left:tot,inst:Math.ceil(tot/term),days:term,rate:r});addMoney(amt);logEv('🏦 '+fmt(amt)+' kredi alındı ('+term+' gün, toplam '+fmt(tot)+')');toast('🏦 Kredi onaylandı: '+fmt(amt));ctr('loanTaken')}
function drawBank(L){
  const loans=LN(),lim=creditLimit(),debt=debtTotal(),avail=Math.max(0,lim-debt);
  rowUI(L,'<b>🏦 Banka</b>','Market puanın '+SAVE.rep.toFixed(1)+'⭐ · Seviye '+level()+' · Limit '+fmt(lim)+' · Borç '+fmt(debt)+' · Kullanılabilir '+fmt(avail)+' · Faiz günlük %'+(loanRate()*100).toFixed(1).replace('.',',')+' · Kredi '+loans.length+'/3');
  loans.forEach((l,i)=>{rowUI(L,'📄 Kredi '+(i+1)+' · çekilen '+fmt(l.principal),'Kalan borç '+fmt(l.left)+' · günlük taksit '+fmt(l.inst)+' · '+l.days+' gün kaldı',mkBtn('Öde '+fmt(l.left),()=>{if(SAVE.money<l.left)return toast('Yetersiz para');addMoney(-l.left);loans.splice(loans.indexOf(l),1);ctr('loanPaid');renderTablet()},SAVE.money<l.left,'g'))});
  if(loans.length>=3){rowUI(L,'En fazla 3 aktif kredi',null);return}
  // talep formu
  const row=document.createElement('div');row.className='row';row.style.cssText='flex-wrap:wrap;gap:8px';
  const inp=document.createElement('input');inp.type='number';inp.min=1000;inp.step=500;inp.value=bankSel.amt;inp.style.cssText='width:120px;padding:8px;border-radius:8px;border:1px solid #fff4;background:#0d1620;color:#fff;font-size:15px';
  const sel=document.createElement('select');sel.className='sel2';[7,10,15,20].forEach(t=>{const o=document.createElement('option');o.value=t;o.textContent=t+' gün';if(t===bankSel.term)o.selected=true;sel.appendChild(o)});
  const prev=document.createElement('div');prev.style.cssText='width:100%;font-size:13px;color:#cfe3f1';
  const upd=()=>{const a=Math.max(0,Math.round(+inp.value||0)),t=+sel.value,r=loanRate(),tot=Math.round(a*(1+r*t));bankSel.amt=a;bankSel.term=t;prev.innerHTML='Geri ödeme <b>'+fmt(tot)+'</b> · günlük <b>'+fmt(Math.ceil(tot/t))+'</b> · faiz '+fmt(tot-a)};
  inp.oninput=upd;sel.onchange=upd;upd();
  const lab=document.createElement('div');lab.innerHTML='İstediğin tutar';row.appendChild(lab);row.appendChild(inp);row.appendChild(sel);row.appendChild(prev);
  L.appendChild(row);
  const q=document.createElement('div');q.className='row';q.style.gap='6px';
  [[.25,'%25'],[.5,'%50'],[.75,'%75'],[1,'Limit']].forEach(([f,n])=>q.appendChild(mkBtn(n,()=>{inp.value=Math.max(1000,Math.floor(avail*f/100)*100);upd()})));
  L.appendChild(q);
  const msg=document.createElement('div');msg.style.cssText='font-size:13px;padding:6px 2px;color:#ffb74d';msg.textContent=bankSel.msg;
  const go=document.createElement('div');go.className='row';
  go.appendChild(mkBtn('Kredi iste',()=>{upd();const a=bankSel.amt;if(a<1000){bankSel.msg='En az '+fmt(1000)+' talep edebilirsin.';return renderTablet()}
    const d=bankCheck(a);if(d.ok){takeLoan(a,bankSel.term);bankSel.msg='✅ Banka onayladı.';return renderTablet()}
    bankSel.msg='❌ '+d.why;bankSel.offer=d.max>=1000?d.max:0;renderTablet()},false,'y'));
  L.appendChild(go);L.appendChild(msg);
  if(bankSel.offer>=1000&&bankSel.offer<=avail){const o=document.createElement('div');o.className='row';o.innerHTML='<div>Banka karşı teklif: <b>'+fmt(bankSel.offer)+'</b></div>';o.appendChild(mkBtn('Kabul et',()=>{const m=bankSel.offer;if(bankCheck(m).ok){takeLoan(m,bankSel.term);bankSel.msg='✅ '+fmt(m)+' onaylandı.';bankSel.offer=0;renderTablet()}},false,'g'));L.appendChild(o)}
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
  LN().slice().forEach(L=>{const p=Math.min(L.inst,L.left);addMoney(-p);L.left-=p;L.days--;logEv('🏦 Kredi taksiti '+fmt(p));if(L.left<=0){SAVE.loans.splice(SAVE.loans.indexOf(L),1);ctr('loanPaid')}else if(L.days<=0){const extra=Math.round(L.left*.05);L.left+=extra;L.days=3;L.inst=Math.ceil(L.left/3);logEv('⚠️ Vadesi geçen kredi: %5 gecikme faizi')}});
  // rakip dalgalanması
  SAVE.riv=clamp((SAVE.riv||0)+rnd(-.04,.04),-.15,.2);if(Math.random()<.1){SAVE.riv=-.15;logEv('🏪 Rakip market fiyat kırdı!')}
  // fatura / kira
  const rent=Math.round(60+level()*20);addMoney(-rent);logEv('🧾 Kira/fatura '+fmt(rent));
  // sadakat/olay
  const ev=todayEvent();if(ev)logEv(ev.n+' başladı');
  checkProgress();
}
function endOfDayX(B){const wages=SAVE.staff.reduce((a,s)=>a+s.wage,0);if(debtTotal()>0)rowUI(B,'🏦 Kalan kredi borcu',null,(()=>{const b=document.createElement('b');b.textContent=fmt(debtTotal());return b})());rowUI(B,'🏪 Rakip fiyat endeksi',null,(()=>{const b=document.createElement('b');b.textContent=rivalIdx().toFixed(2);return b})());const ev=todayEvent();if(ev)rowUI(B,ev.n,null);}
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
    const n=Math.ceil(p.cap*1.5-tot),cost=n*buyCost(pid);if(tot<=p.cap*.5&&n>0&&spent+cost<=SAVE.money*.25&&SAVE.money>cost+800){{addMoney(-cost);SAVE.orders.push({pid,n,at,cost:buyCost(pid)});ctr('orders');spent+=cost}}});
  if(spent)logEv('📦 Otomatik sipariş '+fmt(spent)+' (kasanın en fazla %25\'i)');
}
/* kasada hızlı oto-diz (seçenek) */
onSale=(tot,sold,c)=>{SAVE.xp+=0;checkProgress()};
