/* ---------- canlı duvar saati + bilgisayar ekranları ---------- */
const SCR={list:[],hist:{},lastInc:0,lastDay:0,last:null};
const _pad=n=>String(Math.floor(n)).padStart(2,'0');
const _hhmm=t=>_pad(t/60)+':'+_pad(t%60);
function mkScr(w,h,pw,ph,sig,draw,geo){
  const c=document.createElement('canvas');c.width=pw;c.height=ph;const g=c.getContext('2d');
  const tex=new THREE.CanvasTexture(c);tex.encoding=THREE.sRGBEncoding;tex.minFilter=THREE.LinearFilter;tex.generateMipmaps=false;
  // ekran duvarla/gövdeyle aynı düzlemde titremesin diye polygonOffset
  const m=new THREE.Mesh(geo||new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
  const s={m,g,c,tex,sig,draw,old:'',w:pw,h:ph};SCR.list.push(s);return s}
/* --- saat --- */
function drawClock(s){
  const g=s.g,cx=128,t=SAVE.time;g.clearRect(0,0,256,256);
  g.fillStyle='#2b2b30';g.beginPath();g.arc(cx,cx,127,0,7);g.fill();
  g.fillStyle='#fbfbf6';g.beginPath();g.arc(cx,cx,116,0,7);g.fill();
  g.lineCap='round';
  for(let i=0;i<60;i++){const a=i/60*Math.PI*2,big=i%5===0,r0=big?92:102;g.strokeStyle='#222';g.lineWidth=big?6:2;g.beginPath();g.moveTo(cx+Math.sin(a)*r0,cx-Math.cos(a)*r0);g.lineTo(cx+Math.sin(a)*110,cx-Math.cos(a)*110);g.stroke()}
  g.fillStyle='#222';g.font='bold 26px system-ui';g.textAlign='center';g.textBaseline='middle';
  [[12,0,-72],[3,72,0],[6,0,72],[9,-72,0]].forEach(([n,dx,dy])=>g.fillText(n,cx+dx,cx+dy+2));
  g.font='bold 20px system-ui';g.fillStyle='#555';g.fillText(_hhmm(t),cx,cx+36);
  const hand=(a,len,wd,col)=>{g.strokeStyle=col;g.lineWidth=wd;g.beginPath();g.moveTo(cx-Math.sin(a)*14,cx+Math.cos(a)*14);g.lineTo(cx+Math.sin(a)*len,cx-Math.cos(a)*len);g.stroke()};
  hand((t/60%12)/12*Math.PI*2,56,9,'#111');hand((t%60)/60*Math.PI*2,84,5,'#111');
  g.fillStyle='#c0392b';g.beginPath();g.arc(cx,cx,7,0,7);g.fill();
  s.tex.needsUpdate=true}
/* --- kasa bilgisayarı --- */
function _front(){const q=CUS.filter(o=>o.st==='toq');q.sort((a,b)=>a.qi-b.qi);return{n:q.length,f:q[0]||null}}
function _cartTot(c){let t=0;(c.cart||[]).forEach(i=>t+=i.pr*i.q);return t}
function posSig(){const q=_front();return[Math.floor(SAVE.time),Math.round(SAVE.money),SAVE.today.cust,SAVE.today.sold,Math.round(SAVE.today.income),q.n,CO?CO.items.filter(i=>i.scanned).length:-1,SAVE.last?SAVE.last.t:0,isOpen()].join('|')}
function drawPos(s){
  const g=s.g,W_=s.w,H_=s.h;const open=isOpen();
  g.fillStyle='#0d1b2a';g.fillRect(0,0,W_,H_);
  g.fillStyle=open?'#1f7a4a':'#8a2a2a';g.fillRect(0,0,W_,34);
  g.fillStyle='#fff';g.font='bold 22px system-ui';g.textBaseline='middle';g.textAlign='left';g.fillText('KASA 1 · '+(open?'AÇIK':'KAPALI'),12,18);
  g.textAlign='right';g.fillText('Gün '+SAVE.day+' · '+_hhmm(SAVE.time),W_-12,18);
  g.textAlign='left';g.fillStyle='#7fb3d5';g.font='16px system-ui';g.fillText('KASADAKİ PARA',12,52);
  g.fillStyle='#ffe27a';g.font='bold 40px system-ui';g.fillText(fmt(SAVE.money),12,82);
  const T=SAVE.today;g.fillStyle='#cfe3f1';g.font='18px system-ui';
  g.fillText('Bugün: '+T.cust+' müşteri · '+T.sold+' ürün',12,112);g.fillText('Gelir: '+fmt(T.income),12,136);
  // saatlik satış çubukları
  const hs=SCR.hist,x0=W_-114,y0=42,bw=8;let mx=1;for(let h=8;h<22;h++)mx=Math.max(mx,hs[h]||0);
  g.fillStyle='#16324a';g.fillRect(x0-4,y0-4,14*bw+8,56);
  for(let h=8;h<22;h++){const v=(hs[h]||0)/mx*48;g.fillStyle=h===Math.floor(SAVE.time/60)?'#ffe27a':'#4fb0e8';g.fillRect(x0+(h-8)*bw,y0+48-v,bw-2,v)}
  // alt şerit: işlem / sıra
  const q=_front();g.fillStyle='#16324a';g.fillRect(0,H_-48,W_,48);g.textBaseline='middle';
  if(CO){const n=CO.items.filter(i=>i.scanned).length;g.fillStyle='#8ff0b0';g.font='bold 20px system-ui';g.fillText('İŞLEMDE · okutulan '+n+'/'+CO.items.length,12,H_-32);g.fillStyle='#fff';g.font='bold 22px system-ui';g.textAlign='right';g.fillText(fmt(coTotal()),W_-12,H_-32);g.textAlign='left'}
  else{g.fillStyle='#cfe3f1';g.font='18px system-ui';g.fillText(q.n?'Sırada '+q.n+' müşteri bekliyor':'Sıra boş',12,H_-32)}
  g.fillStyle='#7fb3d5';g.font='15px system-ui';g.fillText(SAVE.last?'Son satış '+_hhmm(SAVE.last.t)+' · +'+fmt(SAVE.last.v):'Henüz satış yok',12,H_-12);
  s.tex.needsUpdate=true}
/* --- müşteri ekranı --- */
function cdSig(){const q=_front();return[CO?coTotal():-1,q.f?Math.round(_cartTot(q.f)*100):-1,isOpen()].join('|')}
function drawCd(s){
  const g=s.g,W_=s.w,H_=s.h;g.fillStyle='#08130c';g.fillRect(0,0,W_,H_);g.textAlign='center';g.textBaseline='middle';
  if(CO){g.fillStyle='#7ff0a8';g.font='bold 22px system-ui';g.fillText('TOPLAM',W_/2,28);g.fillStyle='#fff';g.font='bold 46px system-ui';g.fillText(fmt(coTotal()),W_/2,76)}
  else{const q=_front();if(q.f){g.fillStyle='#7ff0a8';g.font='bold 22px system-ui';g.fillText('SEPET',W_/2,28);g.fillStyle='#fff';g.font='bold 40px system-ui';g.fillText(fmt(_cartTot(q.f)),W_/2,76)}
    else{g.fillStyle='#7ff0a8';g.font='bold 26px system-ui';g.fillText(isOpen()?'HOŞ GELDİNİZ':'KAPALI',W_/2,52)}}
  s.tex.needsUpdate=true}
/* --- duvar paneli: hava, elektrik, soğutucular, kampanya --- */
const WXN={clear:'☀️ Açık',rain:'🌧️ Yağmurlu',snow:'❄️ Karlı',fog:'🌫️ Sisli'};
function _cold(){return FXD.filter(f=>f.cold&&SAVE.fx[f.id]&&SAVE.fx[f.id].own)}
function wallSig(){return[Math.floor(SAVE.time/5),SAVE.wx,powerOn(),_cold().map(f=>Math.round(tempOf(f))).join(','),SAVE.camp?SAVE.camp.cat:'',SAVE.day].join('|')}
function drawWall(s){
  const g=s.g,W_=s.w,H_=s.h;g.fillStyle='#0b1622';g.fillRect(0,0,W_,H_);
  g.fillStyle='#1c3a58';g.fillRect(0,0,W_,40);g.fillStyle='#fff';g.font='bold 24px system-ui';g.textAlign='left';g.textBaseline='middle';g.fillText('MARKET DURUMU',14,21);
  g.textAlign='right';g.fillText(_hhmm(SAVE.time),W_-14,21);
  g.textAlign='left';g.font='20px system-ui';g.fillStyle='#d6e6f2';
  g.fillText(WXN[SAVE.wx||'clear']||'☀️ Açık',14,64);
  const pw=powerOn();g.fillStyle=pw?'#8ff0b0':'#ff7a7a';g.fillText('⚡ '+(pw?(SAVE.pw.off?'Jeneratör':'Elektrik var'):'ELEKTRİK KESİK'),150,64);
  const ev=typeof todayEvent==='function'?todayEvent():null;const cp=SAVE.camp&&SAVE.camp.until>=SAVE.day?SAVE.camp:null;
  g.fillStyle='#ffe27a';g.font='18px system-ui';g.fillText(cp?'📣 Kampanya: '+cp.cat:ev?'🗓️ '+ev.n:'Kampanya yok',14,92);
  g.fillStyle='#7fb3d5';g.font='16px system-ui';g.fillText('SOĞUTUCULAR',14,120);
  const L=_cold();g.font='bold 19px system-ui';
  L.slice(0,8).forEach((f,i)=>{const t=tempOf(f),bad=f.cold===2?t>-12:t>8;const col=i%2,row=Math.floor(i/2);g.fillStyle=bad?'#ff7a7a':'#8ff0b0';g.fillText((f.cold===2?'Dondurucu ':'Dolap ')+(i<L.length?f.id.slice(-1):'')+'  '+Math.round(t)+'°C',14+col*240,146+row*28)});
  if(!L.length){g.fillStyle='#7f8c99';g.font='17px system-ui';g.fillText('Soğutucu yok',14,146)}
  s.tex.needsUpdate=true}
function buildScreens(){
  // saat: arka duvar yüzü z=-9.0; 7 cm önüne
  const ck=mkScr(1.1,1.1,256,256,()=>Math.floor(SAVE.time*2),drawClock,new THREE.CircleGeometry(.55,48));ck.m.position.set(-1,2.85,-8.93);scene.add(ck.m);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.55,.03,6,48),MX(0x2b2b30));ring.position.set(-1,2.85,-8.94);scene.add(ring);
  // kasa bilgisayarı (kasiyer tarafı +z'ye bakar)
  bx(.12,.24,.12,0x2a2a30,9.2,1.17,4.08);
  bx(.72,.5,.05,0x1a1a20,9.2,1.52,4.2);
  const pos=mkScr(.64,.4,320,200,posSig,drawPos);pos.m.position.set(9.2,1.52,4.2+.03);scene.add(pos.m);
  // müşteri ekranı (-z'ye bakar)
  bx(.05,.3,.05,0x2a2a30,8.35,1.2,3.55);
  bx(.5,.3,.04,0x1a1a20,8.35,1.45,3.55);
  const cd=mkScr(.44,.24,200,110,cdSig,drawCd);cd.m.position.set(8.35,1.45,3.55-.025);cd.m.rotation.y=Math.PI;scene.add(cd.m);
  // duvar paneli
  bx(2.5,1.4,.06,0x15151a,6.5,2.35,-8.97);
  const wl=mkScr(2.36,1.26,512,276,wallSig,drawWall);wl.m.position.set(6.5,2.35,-8.93);scene.add(wl.m);
  SCR.list.forEach(s=>{s.old='';});screensTick(1)}
function screensTick(dt){
  // satış geçmişi + son satış
  if(SCR.lastDay!==SAVE.day){SCR.hist={};SCR.lastDay=SAVE.day;SCR.lastInc=SAVE.today.income}
  const d=SAVE.today.income-SCR.lastInc;if(d>.001){const h=Math.floor(SAVE.time/60);SCR.hist[h]=(SCR.hist[h]||0)+d;SAVE.last={v:d,t:Math.floor(SAVE.time)}}
  SCR.lastInc=SAVE.today.income;
  SCR.t=(SCR.t||0)+dt;if(SCR.t<.2)return;SCR.t=0;
  for(const s of SCR.list){const k=s.sig();if(k!==s.old){s.old=k;s.draw(s)}}}
/* ---------- müşteri talebi: sipariş listesinde rozetler ---------- */
const FAMC=['Oyuncak','Atıştırmalık','Bebek','Süt & Yumurta'];
function stockOf(pid){let n=0;FXD.forEach(f=>{const X=SAVE.fx[f.id];if(X&&X.own)X.slots.forEach(S=>{if(S.p===pid&&S.n>0&&S.ex>=0)n+=S.n})});BOXES.forEach(b=>{if(b.pid===pid)n+=b.n});return n}
function demandOf(p){
  const tags=[];let sc=0;const tot=CTYPES.reduce((a,c)=>a+c.w,0)||1;
  const camp=SAVE.camp&&SAVE.camp.until>=SAVE.day&&SAVE.camp.cat===p.cat;if(camp){tags.push('📣 Kampanya');sc+=3}
  const ev=typeof todayEvent==='function'?todayEvent():null;if(ev&&ev.cats.includes(p.cat)){tags.push('🗓️ '+ev.n);sc+=3}
  let fam=0,prem=0,chp=0;CTYPES.forEach(t=>{if(t.fam&&FAMC.includes(p.cat))fam+=t.w;if(t.prem&&p.tier===2)prem+=t.w;if(t.cheap&&(p.tier===0||p.price<20))chp+=t.w});
  if(fam/tot>=.08){tags.push('👨‍👩‍👧 Aileler');sc+=1.5}if(prem/tot>=.08){tags.push('💎 Premium müşteri');sc+=1.5}
  const ms=missCount[p.id]||0;if(ms>0){tags.push('😕 '+ms+' kez aranıp bulunamadı');sc+=2+Math.min(3,ms)}
  return{sc,tags,hot:sc>=3}}
/* ---------- ilerleme kaydı: sık ve güvenli ---------- */
let _lastSave=0;
let _svT=0;
function saveNow(force){const t=Date.now();if(!force&&t-_lastSave<1500){if(!_svT)_svT=setTimeout(()=>{_svT=0;saveNow(true)},1600-(t-_lastSave));return}_lastSave=t;try{syncBoxSave()}catch(e){}save()}
['pagehide','beforeunload','blur','freeze'].forEach(ev=>addEventListener(ev,()=>saveNow(true)));
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveNow(true)});
document.addEventListener('click',()=>setTimeout(saveNow,60),true);   // sipariş, işe alım, satın alma vb. her dokunuştan sonra
document.addEventListener('touchend',()=>setTimeout(saveNow,120),true);
/* ---------- ek kayıt sistemi: dönen yedekler, kod ile taşıma, dosya ---------- */
const BKEY=SKEY+'_bk';let _lastBk=0;
function bkList(){try{const l=JSON.parse(localStorage.getItem(BKEY)||'[]');return Array.isArray(l)?l:[]}catch(e){return[]}}
function bkMake(why,force){
  try{const L=bkList(),d=JSON.stringify(SAVE);if(!force&&L[0]&&L[0].d===d)return;
    L.unshift({t:Date.now(),day:SAVE.day,money:Math.round(SAVE.money),lvl:level(),why:why||'oto',d});while(L.length>6)L.pop();
    try{localStorage.setItem(BKEY,JSON.stringify(L))}catch(e){localStorage.setItem(BKEY,JSON.stringify(L.slice(0,2)))}}catch(e){}}
function bkLatest(){for(const b of bkList()){try{const s=JSON.parse(b.d);if(s&&s.v===1)return s}catch(e){}}return null}
function bkApply(str){ // yedeği/kodu uygula (önce şimdikini yedekle) ve yeniden başlat
  let s;try{s=JSON.parse(str)}catch(e){return false}
  if(!s||s.v!==1||typeof s.money!=='number'||!s.today)return false;
  bkMake('geri yüklemeden önce',true);try{localStorage.setItem(SKEY,str)}catch(e){return false}
  window.__nosave=true;location.reload();return true}
const saveCode=()=>'MU1:'+btoa(unescape(encodeURIComponent(JSON.stringify(SAVE))));
function readCode(c){c=(c||'').trim();if(c.indexOf('MU1:')!==0)return null;try{return decodeURIComponent(escape(atob(c.slice(4))))}catch(e){return null}}
function copyText(t){try{if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(t).then(()=>true,()=>false)}catch(e){}
  return Promise.resolve((()=>{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();return ok})())}
const _ago=t=>{const m=Math.round((Date.now()-t)/60000);return m<1?'az önce':m<60?m+' dk önce':m<1440?Math.round(m/60)+' sa önce':Math.round(m/1440)+' gün önce'};
function saveUI(B){
  const row=(l,sub,btns)=>{const d=document.createElement('div');d.className='row';d.innerHTML='<div>'+l+(sub?'<small>'+sub+'</small>':'')+'</div>';(btns||[]).forEach(b=>d.appendChild(b));B.appendChild(d);return d};
  row('<b>Yedekler</b>','Son 6 yedek burada tutulur: her 3 dakikada, çıkarken ve geri yüklemeden önce otomatik alınır',[mkBtn('Yedek al',()=>{syncBoxSave();save();bkMake('elle',true);toast('Yedek alındı');openPause()})]);
  const L=bkList();if(!L.length)row('Henüz yedek yok');
  L.forEach(b=>row('Gün '+b.day+' · '+fmt(b.money)+' · Sv '+b.lvl,_ago(b.t)+' · '+b.why,[mkBtn('Geri yükle',()=>{if(confirm('Bu yedek yüklensin mi? Şimdiki ilerleme de yedeklenir.'))bkApply(b.d)},false,'r')]));
  const ta=document.createElement('textarea');ta.placeholder='Kayıt kodunu buraya yapıştır (MU1:...)';ta.style.cssText='width:100%;height:56px;background:#0d1620;color:#cfe3f1;border:1px solid #fff3;border-radius:8px;font-size:11px;padding:6px;box-sizing:border-box';
  row('<b>Kodla taşı</b>','Kaydı kopyala, başka cihazda yapıştırıp yükle',[mkBtn('Kodu kopyala',()=>{syncBoxSave();save();copyText(saveCode()).then(ok=>toast(ok?'Kayıt kodu kopyalandı':'Kopyalanamadı — dosyaya kaydet'))})]);
  B.appendChild(ta);
  row('',null,[mkBtn('Koddan yükle',()=>{const s=readCode(ta.value);if(!s||!bkApply(s))toast('Geçersiz kod')},false,'g')]);
  const fi=document.createElement('input');fi.type='file';fi.accept='.json,.txt';fi.style.display='none';fi.onchange=()=>{const f=fi.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{let s=String(r.result||'');if(s.indexOf('MU1:')===0)s=readCode(s)||'';if(!bkApply(s))toast('Dosya geçersiz')};r.readAsText(f)};B.appendChild(fi);
  row('<b>Dosya</b>','Kaydı telefona indir ya da dosyadan yükle',[mkBtn('İndir',()=>{syncBoxSave();save();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(SAVE)],{type:'application/json'}));a.download='market-ustasi-kayit.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);toast('Kayıt dosyası indirildi')}),mkBtn('Yükle',()=>fi.click())]);
}
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
// yedeği düzenli al (saveNow içinden)
const _saveNow0=saveNow;saveNow=function(force){_saveNow0(force);const t=Date.now();if(t-_lastBk>(force?60000:180000)){_lastBk=t;bkMake('oto')}};
