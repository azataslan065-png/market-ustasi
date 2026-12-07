'use strict';
/* ---------- çekirdek: yardımcılar, renderer, girdi, ses ---------- */
const $=id=>document.getElementById(id);
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
const wrapA=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};
const fmt=n=>'₺'+(Math.round(n*100)/100).toLocaleString('tr-TR',{minimumFractionDigits:0,maximumFractionDigits:2});
const MOB=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)||innerWidth<800;
const SET=Object.assign({vol:70,gfx:MOB?1:2,fps:60,sens:1},(()=>{try{return JSON.parse(localStorage.getItem('mu_set')||'{}')}catch(e){return{}}})());
const saveSet=()=>{try{localStorage.setItem('mu_set',JSON.stringify(SET))}catch(e){}};
const renderer=new THREE.WebGLRenderer({antialias:!MOB,powerPreference:'high-performance',preserveDrawingBuffer:true});
renderer.outputEncoding=THREE.sRGBEncoding;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
document.body.insertBefore(renderer.domElement,document.body.firstChild);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9fd0f0);scene.fog=new THREE.Fog(0x9fd0f0,40,130);
const cam=new THREE.PerspectiveCamera(70,1,.1,300);cam.rotation.order='YXZ';
function applyGfx(){const pr=[.75,Math.min(devicePixelRatio,1.25),Math.min(devicePixelRatio,2)][SET.gfx];renderer.setPixelRatio(pr);renderer.shadowMap.enabled=SET.gfx>0;sun.castShadow=SET.gfx>0;renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',()=>applyGfx());
const hemi=new THREE.HemisphereLight(0xdfeeff,0x887766,.75);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff2dc,.9);sun.position.set(-18,30,22);sun.castShadow=true;sun.shadow.mapSize.set(MOB?1024:2048,MOB?1024:2048);
{const s=sun.shadow.camera;s.left=-26;s.right=26;s.top=22;s.bottom=-22;s.near=1;s.far=90;sun.shadow.bias=-.0006}scene.add(sun,sun.target);
applyGfx();
/* ---------- ses ---------- */
const AU={ctx:null,on:true};
function auInit(){if(AU.ctx)return;try{AU.ctx=new (window.AudioContext||window.webkitAudioContext)();AU.m=AU.ctx.createGain();AU.m.connect(AU.ctx.destination)}catch(e){}if(AU.m)AU.m.gain.value=SET.vol/100}
function tone(f,t,g,type,glide){if(!AU.ctx||!AU.on)return;const c=AU.ctx,o=c.createOscillator(),gg=c.createGain();o.type=type||'sine';o.frequency.value=f;if(glide)o.frequency.exponentialRampToValueAtTime(glide,c.currentTime+t);gg.gain.setValueAtTime(g,c.currentTime);gg.gain.exponentialRampToValueAtTime(.001,c.currentTime+t);o.connect(gg);gg.connect(AU.m);o.start();o.stop(c.currentTime+t)}
const SND={beep(){tone(1500,.09,.16,'square')},coin(){tone(1200,.12,.2,'square');setTimeout(()=>tone(1800,.3,.2,'square'),80)},click(){tone(700,.05,.1,'square')},ok(){[523,659,784].forEach((f,i)=>setTimeout(()=>tone(f,.25,.18,'triangle'),i*90))},bad(){tone(180,.3,.2,'sawtooth',90)},door(){tone(880,.15,.12,'sine');setTimeout(()=>tone(660,.25,.12,'sine'),130)},thud(){tone(90,.2,.3,'sine',50)},pop(){tone(500,.05,.1,'triangle',900)}};
/* ---------- girdi ---------- */
const IN={mx:0,mz:0,yaw:0,pitch:0,keys:{},act:false,actEdge:false,run:false,crouch:false,lookId:null,lx:0,ly:0};
{
  const joy=$('joy'),knob=joy.querySelector('i');let jid=null;
  const jset=e=>{const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=(e.clientX-cx)/(r.width/2),dy=(e.clientY-cy)/(r.height/2);const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m}IN.mx=dx;IN.mz=dy;knob.style.transform=`translate(${dx*38}px,${dy*38}px)`};
  joy.addEventListener('pointerdown',e=>{jid=e.pointerId;joy.setPointerCapture(jid);jset(e);e.preventDefault()});
  joy.addEventListener('pointermove',e=>{if(e.pointerId===jid)jset(e)});
  const jend=e=>{if(e.pointerId===jid){jid=null;IN.mx=IN.mz=0;knob.style.transform=''}};joy.addEventListener('pointerup',jend);joy.addEventListener('pointercancel',jend);
  const cv=renderer.domElement;
  cv.addEventListener('pointerdown',e=>{if(IN.lookId!==null||UIOPEN())return;IN.lookId=e.pointerId;IN.lx=e.clientX;IN.ly=e.clientY;IN.ltap=performance.now();IN.lmoved=0;cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',e=>{if(e.pointerId!==IN.lookId)return;const dx=e.clientX-IN.lx,dy=e.clientY-IN.ly;IN.lx=e.clientX;IN.ly=e.clientY;IN.lmoved+=Math.abs(dx)+Math.abs(dy);const k=.0052*SET.sens;IN.yaw-=dx*k;IN.pitch=clamp(IN.pitch-dy*k,-1.2,1.2)});
  const lend=e=>{if(e.pointerId===IN.lookId){IN.lookId=null}};cv.addEventListener('pointerup',lend);cv.addEventListener('pointercancel',lend);
  const act=$('act');const ad=e=>{IN.act=true;IN.actEdge=true;e.preventDefault()},au=()=>{IN.act=false};
  act.addEventListener('pointerdown',ad);act.addEventListener('pointerup',au);act.addEventListener('pointercancel',au);act.addEventListener('pointerleave',au);
  $('rbRun').onclick=()=>{IN.run=!IN.run;$('rbRun').classList.toggle('on',IN.run)};
  $('rbCr').onclick=()=>{IN.crouch=!IN.crouch;$('rbCr').classList.toggle('on',IN.crouch)};
  addEventListener('keydown',e=>{IN.keys[e.code]=true;if(e.code==='KeyE'||e.code==='Space'){if(!IN.act)IN.actEdge=true;IN.act=true}if(e.code==='KeyC')$('rbCr').click();if(e.code==='KeyT')$('btab').click()});
  addEventListener('keyup',e=>{IN.keys[e.code]=false;if(e.code==='KeyE'||e.code==='Space')IN.act=false});
  cv.addEventListener('mousedown',e=>{if(e.button===2)return});
}
let _uiopen=null;const UIOPEN=()=>_uiopen&&_uiopen();
