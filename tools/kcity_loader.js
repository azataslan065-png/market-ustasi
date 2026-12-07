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
