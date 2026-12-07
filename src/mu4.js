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
