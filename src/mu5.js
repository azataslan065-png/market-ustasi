/* ---------- müşteri yapay zekâsı ---------- */
const CUS=[];let custId=0;
const QX=8.5,QZ0=2.7,QDZ=1.15;
const qPos=i=>({x:QX,z:QZ0-QDZ*i});
function bubbleMat(ic){return new THREE.SpriteMaterial({map:emojiTex(ic),transparent:true,depthTest:false})}
const SKINS=[0xffe6d2,0xf3cfae,0xd9a77a,0xb07a52,0x8a5a3a],HAIRS=[0x2a1a10,0x4a3220,0x6a4a30,0x8a7a6a,0xcfa860,0xe0e0e0,0x1a1a1a],PANTS=[0x2a3040,0x3a3a44,0x4a4030,0x1e2a44,0x5a4a3a,0x2a4a3a],SHOES=[0x1a1a1a,0x3a2a1a,0xe8e8e8,0x2a3a5a];
function makeCustomerMesh(t){
  if(!CHR.ok)return makeCustomerMeshOld(t);
  const g=new THREE.Group(),ya=t.id==='yasli',og=t.id==='ogrenci',st=t.id==='staff';
  const p=makePerson({skin:pick(SKINS),hair:ya?pick([0xe0e0e0,0x8a8a8a]):pick(HAIRS),top:t.col,pants:pick(PANTS),shoes:pick(SHOES),collar:st?0xffffff:pick([0xe8e8e8,t.col]),bald:!st&&Math.random()<.08,h:(ya?.95:og?.96:rnd(.97,1.04))});
  g.add(p);g.userData.p=p;g.userData.ll={rotation:{}};g.userData.rl={rotation:{}};
  const bub=new THREE.Sprite(bubbleMat(t.ic));bub.scale.set(.5,.5,1);bub.position.y=2.3;bub.renderOrder=10;g.add(bub);g.userData.bub=bub;
  if(t.fam){const k=makePerson({skin:pick(SKINS),hair:pick(HAIRS),top:0xe84a8a,pants:0x3a5a9a,shoes:0xe8e8e8,h:.58});k.position.set(.55,0,.1);g.add(k);g.userData.kid=k}
  return g;
}
function makeCustomerMeshOld(t){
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
  for(let i=0;i<n;i++){const p=pick(cand);if(out.some(o=>o.pid===p.id))continue;const bq0=t.bulk?ri(2,4):(p.price<30?ri(1,3):1),bq1=bq0*1.2,bq=Math.floor(bq1)+(Math.random()<bq1-Math.floor(bq1)?1:0);out.push({pid:p.id,q:bq,got:0,st:0})}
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
  pMove(c.mesh,c.spd);return false;
}
function autoPay(c){if(!c.cart||!c.cart.length||c.thief)return 0;let tot=0,cnt=0;c.cart.forEach(i=>{tot+=i.pr*i.q;cnt+=i.q});tot=Math.round(tot*100)/100;addMoney(tot);SAVE.stats.sold+=cnt;SAVE.today.sold+=cnt;c.cart=[];c.paid=true;return tot}
function leave(c,happy){if(c.cart&&c.cart.length&&!c.thief)autoPay(c);c.st='leave';c.happy=happy;setPath(c,-6,14.5)}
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
    if(c.pat<=0){say(c,'🤬');c.sat=0;SAVE.stats.lost+=1;logEv('😠 '+c.t.n+' sıradan sıkıldı, ödeyip gitti');autoPay(c);leave(c,false)}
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
