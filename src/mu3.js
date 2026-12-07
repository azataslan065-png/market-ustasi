/* ---------- dünya: market binası, raflar, kasa ---------- */
const W={col:[],fx:{},slotMeshes:[],boxes:[],reg:{x:9,z:3.9},rp:{x:8.5,z:2.7},cashier:{x:9,z:5.4},door:{x:-6,z:9},deliv:{x:-10.2,z:6.2},bin:{x:-11.2,z:-2}};
const MX=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8,metalness:.05},o||{}));
function bx(w,h,d,c,x,y,z,par,o){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),c.isMaterial?c:MX(c,o));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;(par||scene).add(m);return m}
function addCol(x,z,hw,hd,id){const c={x,z,hw,hd,id};W.col.push(c);return c}
const _tx={};
function emojiTex(ic){if(_tx[ic])return _tx[ic];const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.font='46px serif';g.textAlign='center';g.textBaseline='middle';g.fillText(ic,32,36);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return _tx[ic]=t}
function textTex(txt,w,h,fg,bg,font){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h)}g.fillStyle=fg;g.font=font||'bold 64px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,h/2+4);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t}
const slotMat={};const smat=c=>slotMat[c]||(slotMat[c]=MX(c,{roughness:.6}));
function healSpoil(){FXD.forEach(f=>{const X=SAVE.fx[f.id];if(X)X.slots.forEach(S=>{if(S.p&&S.ex<=0)S.ex=PBY[S.p]?PBY[S.p].exp:999})})}
function buildWorld(){
  healSpoil();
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
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(9,1.4),new THREE.MeshBasicMaterial({map:textTex('MARKET USTASI',512,80,'#fff','#c8281c','bold 56px system-ui'),polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));sg.position.set(3.5,wh+1.2,9.5);scene.add(sg);W.sign=sg;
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
  // ekranlar + saat: mu10.js
  bx(1.6,.05,.7,0x333333,10.1,1.08,3.95);                         // bant
  bx(.8,.8,.5,0x6a6a70,11.2,.4,4.5);                              // yan dolap
  // kasiyer sandalyesi
  bx(.5,.1,.5,0x333333,9,.55,5.0);bx(.5,.6,.1,0x333333,9,.9,5.28);
  buildScreens();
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
    // içi boş dolap: arka, yanlar, üst, taban, raflar — ürünler raf üstünde durur
    bx(3,2.3,.06,0x8a98a4,0,1.15,-.52,g);bx(.08,2.3,.9,0x9aa8b4,-1.5,1.15,-.1,g);bx(.08,2.3,.9,0x9aa8b4,1.5,1.15,-.1,g);
    bx(3,.1,.9,0x9aa8b4,0,2.25,-.1,g);bx(3,.1,.9,0x7a8894,0,.05,-.1,g);
    for(let lv=0;lv<4;lv++)bx(2.92,.04,.8,0xd8e4ea,0,.16+lv*.52,-.12,g);
    for(let lv=0;lv<4;lv++)for(let c=0;c<2;c++){const i=lv*2+c;makeSlot(F,i,-.75+c*1.5,.18+lv*.52,.06,0,.45,.5)}
    F.acc=[{x:f.x,z:f.z+1.3,side:0}];
    const gl=new THREE.Mesh(new THREE.PlaneGeometry(2.9,2.1),new THREE.MeshStandardMaterial({color:0xcfeaf6,transparent:true,opacity:.18}));gl.position.set(0,1.15,.4);g.add(gl);
  }else{
    // sandık tipi: alt gövde + iç taban + dört kenar, üstü cam kapak; ürünler içeride görünür
    bx(3,.42,1.2,0xe8e8f0,0,.21,0,g);
    bx(3,.38,.08,0xe8e8f0,0,.61,.56,g);bx(3,.38,.08,0xe8e8f0,0,.61,-.56,g);bx(.08,.38,1.2,0xe8e8f0,-1.46,.61,0,g);bx(.08,.38,1.2,0xe8e8f0,1.46,.61,0,g);
    bx(2.84,.02,1.04,0xcfe8f2,0,.43,0,g);
    bx(2.9,.03,1.1,MX(0xbfe6f4,{transparent:true,opacity:.35}),0,.82,0,g);
    for(let r=0;r<2;r++)for(let c=0;c<3;c++){const i=r*3+c;makeSlot(F,i,-1+c*1,.44,-.27+r*.54,0,.3,.4)}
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
