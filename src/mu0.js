/* ---------- insan karakteri (Mixamo iskeletli; "man sitting" by Ace-of_spades, CC-BY-4.0) ---------- */
const CHR={ok:false,tpl:null,tex:{}};const PERSONS=[];
const Q=(x,y,z,w)=>new THREE.Quaternion(x,y,z,w);
const qX=a=>new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),a);
const qY=a=>new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),a);
const qZ=a=>new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),a);
function loadChar(){
  return new Promise(res=>{try{
    const bin=Uint8Array.from(atob(CHAR_B64),c=>c.charCodeAt(0));const dv=new DataView(bin.buffer);const hl=dv.getUint32(0,true);
    const H=JSON.parse(new TextDecoder().decode(bin.subarray(4,4+hl)));const base=4+hl;
    const sl=(o,n,T)=>new T(bin.buffer.slice(base+o,base+o+n*T.BYTES_PER_ELEMENT));
    const parts=H.parts.map(p=>{const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.BufferAttribute(sl(p.pos,p.nv*3,Float32Array),3));
      g.setAttribute('normal',new THREE.BufferAttribute(sl(p.nrm,p.nv*3,Int8Array),3,true));
      g.setAttribute('uv',new THREE.BufferAttribute(sl(p.uv,p.nv*2,Float32Array),2));
      g.setAttribute('skinIndex',new THREE.BufferAttribute(sl(p.ji,p.nv*4,Uint8Array),4));
      g.setAttribute('skinWeight',new THREE.BufferAttribute(sl(p.wt,p.nv*4,Uint8Array),4,true));
      g.setIndex(new THREE.BufferAttribute(sl(p.ix,p.ni,Uint16Array),1));g.computeBoundingSphere();return {name:p.name,g}});
    const ibm=sl(H.ibm,H.bones.length*16,Float32Array);
    const clips={};
    for(const k in H.clips){const c=H.clips[k];clips[k]={dur:c.dur,tr:c.tracks.map(t=>({b:t.b,path:t.path,t:sl(t.t,t.n,Float32Array),v:sl(t.v,t.n*(t.path==='rotation'?4:3),Float32Array)}))}}
    const loadTex=(d,flip)=>new Promise(r=>{const bl=new Blob([bin.subarray(base+d.off,base+d.off+d.len)],{type:d.mime});const im=new Image();im.onload=()=>{const T=new THREE.Texture(im);T.flipY=false;T.encoding=THREE.sRGBEncoding;T.anisotropy=4;T.needsUpdate=true;r(T)};im.onerror=()=>r(null);im.src=URL.createObjectURL(bl)});
    Promise.all([loadTex(H.tex_body),loadTex(H.tex_hair)]).then(([tb,th])=>{
      CHR.tex={body:tb,hair:th};CHR.tpl={bones:H.bones,parts,ibm,clips};
      // bind-pose dünya dönüşleri
      const tmp=makeRig();tmp.root.updateMatrixWorld(true);CHR.bindW=tmp.bones.map(b=>b.getWorldQuaternion(new THREE.Quaternion()));CHR.bindL=tmp.bones.map(b=>b.quaternion.clone());CHR.bindP=tmp.bones.map(b=>b.position.clone());
      CHR.ix={};H.bones.forEach((b,i)=>CHR.ix[b.n]=i);CHR.ok=true;res(true)});
  }catch(e){console.error('char',e);res(false)}});
}
function makeRig(){
  const T=CHR.tpl,bones=T.bones.map(b=>{const o=new THREE.Bone();o.name=b.n;o.position.fromArray(b.t);o.quaternion.fromArray(b.q);if(b.s!==1)o.scale.setScalar(b.s);return o});
  const root=new THREE.Group();T.bones.forEach((b,i)=>{if(b.p<0)root.add(bones[i]);else bones[b.p].add(bones[i])});
  return {root,bones};
}
const MATC={};const flat=(c,r)=>{const k=c+'_'+r;return MATC[k]||(MATC[k]=Object.assign(new THREE.MeshStandardMaterial({color:c,roughness:r??.85,metalness:0}),{skinning:true}))};
/* opts: {skin,hair,top,pants,shoes,collar,bald,h} */
function makePerson(o){
  o=o||{};const T=CHR.tpl,R=makeRig();const g=new THREE.Group();g.add(R.root);
  const sk=new THREE.Skeleton(R.bones,Array.from({length:R.bones.length},(_,i)=>new THREE.Matrix4().fromArray(T.ibm,i*16)));
  const skinC=new THREE.Color(o.skin??0xffffff);
  const bodyM=Object.assign(new THREE.MeshStandardMaterial({map:CHR.tex.body,color:skinC,roughness:.75,metalness:0}),{skinning:true});
  const hc=new THREE.Color(o.hair??0x6a4a30).multiplyScalar(2.6);
  const hairM=Object.assign(new THREE.MeshStandardMaterial({map:CHR.tex.hair,color:hc,roughness:.6,metalness:0,alphaTest:.45,side:THREE.DoubleSide}),{skinning:true});
  const lashM=Object.assign(new THREE.MeshStandardMaterial({map:CHR.tex.hair,color:0x222222,alphaTest:.45,side:THREE.DoubleSide}),{skinning:true});
  const mm={Body:bodyM,Sweater:flat(o.top??0x3a5a9a,.9),Pants:flat(o.pants??0x2a3040,.9),Shoes:flat(o.shoes??0x1a1a1a,.6),Collar:flat(o.collar??0xe8e8e8,.9),Hair:hairM,Eyelashes:lashM};
  T.parts.forEach(p=>{if(p.name==='Hair'&&o.bald)return;const m=new THREE.SkinnedMesh(p.g,mm[p.name]);m.add(R.bones[0]);m.bind(sk,new THREE.Matrix4());m.frustumCulled=false;m.castShadow=!['Hair','Eyelashes','Collar'].includes(p.name);g.add(m)});
  // iskelet kök kemiği tek bir yerde olmalı: ilk mesh'e eklenen kemik diğerlerinde de bağlı
  g.userData.rig=R;g.userData.ph=Math.random()*6.28;g.userData.mv=0;g.userData.spd=1;g.userData.blend=0;g.userData.h=o.h||1;g.userData.mode='walk';
  g.scale.setScalar(o.h||1);PERSONS.push(g);return g;
}
function removePerson(g){const i=PERSONS.indexOf(g);if(i>=0)PERSONS.splice(i,1)}
function personMove(g,spd){g.userData.mv=.18;g.userData.spd=spd||1}
const _qa=new THREE.Quaternion(),_qb=new THREE.Quaternion(),_qc=new THREE.Quaternion();
function personPose(g,dt){
  const u=g.userData,R=u.rig,B=R.bones,I=CHR.ix;
  if(u.mode==='sit'){u.mixer&&u.mixer.update(dt);return}
  const mv=u.mv>0;u.mv=Math.max(0,u.mv-dt);u.blend+=((mv?1:0)-u.blend)*Math.min(1,dt*8);
  const run=u.spd>1.25?1:0;const f=u.blend;
  if(mv)u.ph+=dt*(run?11:7.5)*Math.min(1.4,u.spd*.9+.1);else u.ph+=dt*1.6;
  const ph=u.ph;const A=(run?.85:.5)*f,K=(run?1.5:.7)*f,AR=(run?1.0:.45)*f,EL=(run?1.4:.25)*f+.12;
  const s1=Math.sin(ph),s2=Math.sin(ph+Math.PI),c1=Math.cos(ph),c2=Math.cos(ph+Math.PI);
  const D={};const bw=CHR.bindW;const gq=g.getWorldQuaternion(new THREE.Quaternion());
  const setW=(n,q)=>{D[n]=q};
  // bacaklar (dünya X ekseni: ileri = -açı)
  setW('LeftUpLeg_056',qX(-A*s1));setW('RightUpLeg_061',qX(-A*s2));
  setW('LeftLeg_057',qX(-A*s1+K*Math.max(0,c1)+.05));setW('RightLeg_00',qX(-A*s2+K*Math.max(0,c2)+.05));
  setW('LeftFoot_058',qX(.12*f*Math.max(0,-c1)));setW('RightFoot_062',qX(.12*f*Math.max(0,-c2)));
  // kollar: T-poz → aşağı (Z), sallanma (X)
  const hang=1.38;const sw1=-AR*s2,sw2=-AR*s1; // sol kol sağ bacakla ileri
  const brt=Math.sin(ph*.35)*.015*(1-f);
  setW('LeftArm_09',qX(-sw1).multiply(qZ(-hang+brt)));setW('RightArm_033',qX(-sw2).multiply(qZ(hang-brt)));
  setW('LeftForeArm_010',qX(-sw1-EL).multiply(qZ(-hang+brt)));setW('RightForeArm_034',qX(-sw2-EL).multiply(qZ(hang-brt)));
  setW('LeftHand_011',qX(-sw1-EL*.6).multiply(qZ(-hang+brt)));setW('RightHand_035',qX(-sw2-EL*.6).multiply(qZ(hang-brt)));
  // gövde
  const lean=(run?.22:.05)*f;
  setW('Spine_02',qX(lean*.5).multiply(qY(.1*A*s1*(run?1:.6))));setW('Spine1_03',qX(lean*.3).multiply(qY(.1*A*s1)));setW('Spine2_04',qX(lean*.2).multiply(qY(.08*A*s1)));
  setW('Neck_05',qX(-lean*.5));setW('Head_06',qX(-lean*.4));
  setW('Hips_01',qX(lean*.4).multiply(qY(-.08*A*s1)));
  // yukarıdan aşağı uygula
  for(let i=0;i<B.length;i++){const b=B[i],pI=CHR.tpl.bones[i].p,d=D[CHR.tpl.bones[i].n];
    if(!d){b.quaternion.copy(CHR.bindL[i]);continue}
    const pw=pI>=0?B[pI].getWorldQuaternion(_qa):_qa.identity();
    _qb.copy(gq).multiply(d).multiply(bw[i]);b.quaternion.copy(pw.invert().multiply(_qb));
    // yürürken dünya kuaterniyonu ebeveynden hesaplanır
    b.updateMatrixWorld(true)}
  // kalça sıçraması (cm birimi: kök ölçeği .0098 → 1/.0098)
  const bob=(run?.045:.02)*f*Math.abs(Math.cos(ph))/.0098;B[I['Hips_01']].position.y=CHR.bindP[I['Hips_01']].y+bob;
}

function pMove(m,spd){const u=m.userData;if(u.p){personMove(u.p,spd);if(u.kid)personMove(u.kid,spd)}else if(u.ll){u.ll.rotation.x=Math.sin(performance.now()/125*spd)*.6;u.rl.rotation.x=-u.ll.rotation.x}}
let _pz=0;
function personsUpdate(dt){
  ensureChair();staffSeat();
  for(let i=PERSONS.length-1;i>=0;i--){const g=PERSONS[i];let a=g,ok=false;for(let k=0;k<4&&a;k++){if(a===scene){ok=true;break}a=a.parent}
    if(!ok){PERSONS.splice(i,1);continue}
    const d=g.position.distanceToSquared?0:0;personPose(g,dt)}
}
function personSit(g){
  const u=g.userData;if(u.mode==='sit')return;const c=CHR.tpl.clips.sit;if(!c)return;
  const tr=c.tr.map(t=>{const nm=CHR.tpl.bones[t.b].n+(t.path==='rotation'?'.quaternion':'.position');return t.path==='rotation'?new THREE.QuaternionKeyframeTrack(nm,t.t,t.v):new THREE.VectorKeyframeTrack(nm,t.t,t.v)});
  const clip=new THREE.AnimationClip('sit',c.dur,tr);u.mixer=new THREE.AnimationMixer(g);const a=u.mixer.clipAction(clip);a.play();u.mode='sit';u.mixer.update(0);
}
function personStand(g){const u=g.userData;if(u.mode!=='sit')return;u.mixer.stopAllAction();u.mixer=null;u.mode='walk';const R=u.rig;R.bones.forEach((b,i)=>{b.quaternion.copy(CHR.bindL[i]);b.position.copy(CHR.bindP[i])})}
let _chair=null;
function ensureChair(){
  if(_chair||typeof bx!=='function'||!scene)return;const h=HOME.kasiyer;_chair=new THREE.Group();
  bx(.55,.07,.55,0x2a2a30,0,.44,0,_chair);bx(.55,.6,.07,0x2a2a30,0,.78,.27,_chair);bx(.07,.4,.07,0x888,0,.2,0,_chair);bx(.5,.04,.5,0x888,0,.03,0,_chair);
  _chair.position.set(h.x,0,h.z+.05);scene.add(_chair);
}
function staffSeat(){
  STAFF.forEach(o=>{if(o.s.t!=='kasiyer'||!o.mesh.userData.p)return;const p=o.mesh.userData.p,h=HOME.kasiyer;
    const home=!o.path.length&&Math.hypot(o.x-h.x,o.z-h.z)<.5&&Math.abs(wrapA(Math.PI-o.mesh.rotation.y))<.2;
    if(home&&!p.userData.mv)personSit(p);else if(p.userData.mode==='sit'&&(o.path.length||Math.hypot(o.x-h.x,o.z-h.z)>.7))personStand(p)});
}
/* ---------- şehir paketi: binalar, yollar, araçlar (Kenney, CC0) ---------- */
const KC={ok:false,geo:{},mat:{},info:{}};
function loadCity(){
  return new Promise(res=>{try{
    const bin=Uint8Array.from(atob(CITY_B64),c=>c.charCodeAt(0));const hl=new DataView(bin.buffer).getUint32(0,true);
    const H=JSON.parse(new TextDecoder().decode(bin.subarray(4,4+hl)));const base=4+hl;
    const sl=(o,n,T)=>new T(bin.buffer.slice(base+o,base+o+n*T.BYTES_PER_ELEMENT));
    for(const k in H.models){const m=H.models[k];const g=new THREE.BufferGeometry();
      const q=sl(m.pos,m.nv*3,Uint16Array),pf=new Float32Array(m.nv*3),u=sl(m.uv,m.nv*2,Uint16Array),uf=new Float32Array(m.nv*2);
      for(let i=0;i<m.nv;i++){for(let a=0;a<3;a++)pf[i*3+a]=m.mn[a]+q[i*3+a]/65535*(m.mx[a]-m.mn[a]);uf[i*2]=u[i*2]/65535;uf[i*2+1]=u[i*2+1]/65535}
      g.setAttribute('position',new THREE.BufferAttribute(pf,3));
      g.setAttribute('normal',new THREE.BufferAttribute(sl(m.nrm,m.nv*3,Int8Array),3,true));
      g.setAttribute('uv',new THREE.BufferAttribute(uf,2));
      g.setIndex(new THREE.BufferAttribute(sl(m.ix,m.ni,Uint16Array),1));g.computeBoundingSphere();KC.geo[k]=g;KC.info[k]={w:m.mx[0]-m.mn[0],h:m.mx[1]-m.mn[1],d:m.mx[2]-m.mn[2]}}
    const ks=Object.keys(H.tex);let left=ks.length;
    ks.forEach(k=>{const t=H.tex[k];const bl=new Blob([bin.subarray(base+t.off,base+t.off+t.len)],{type:'image/png'});const im=new Image();
      const done=()=>{if(--left===0){KC.ok=true;res(true)}};
      im.onload=()=>{const T=new THREE.Texture(im);T.flipY=false;T.encoding=THREE.sRGBEncoding;T.generateMipmaps=false;T.minFilter=THREE.LinearFilter;T.magFilter=THREE.LinearFilter;T.needsUpdate=true;
        KC.mat[k]=new THREE.MeshStandardMaterial({map:T,roughness:.85,metalness:0});done()};
      im.onerror=done;im.src=URL.createObjectURL(bl)});
  }catch(e){console.error('city',e);res(false)}});
}
function placeS(name,x,z,s,rotY,shadow,y){
  const g=KC.geo[name];if(!g)return null;const m=new THREE.Mesh(g,KC.mat[name[0]]);m.scale.setScalar(s);m.position.set(x,y||0,z);m.rotation.y=rotY||0;m.castShadow=!!shadow;m.receiveShadow=true;scene.add(m);return m;
}
function placeBld(name,x,z,wantW,rotY,shadow){const i=KC.info[name];return i?placeS(name,x,z,wantW/i.w,rotY,shadow):null}
