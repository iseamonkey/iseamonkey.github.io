'use strict';
/* ============ utilities ============ */
const TAU=Math.PI*2,R=Math.random,rnd=(a,b)=>a+R()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,hyp=Math.hypot;
const pick=a=>a[(R()*a.length)|0];
const $=id=>document.getElementById(id);
function mulberry(s){return function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const TOUCH=matchMedia('(pointer:coarse)').matches||(navigator.maxTouchPoints>1&&!matchMedia('(pointer:fine)').matches);
if(TOUCH)document.documentElement.classList.add('touch');
document.addEventListener('gesturestart',e=>e.preventDefault());
document.addEventListener('dblclick',e=>e.preventDefault());

/* ============ persistent meta ============ */
const SAVE_KEY='writhe-undercroft-v1';
const DEF_SET={vol:.7,shake:true,nums:true,forces:false,hi:!TOUCH};
const META={dna:0,shop:{},unlocked:{writhe:true},best:{time:0,kills:0,level:0},settings:Object.assign({},DEF_SET),runs:0,strain:'writhe'};
function applySave(s){if(!s||typeof s!=='object')return;Object.assign(META,s);META.settings=Object.assign({},DEF_SET,s.settings||{});META.shop=META.shop||{};META.unlocked=Object.assign({writhe:true},META.unlocked||{});META.best=META.best||{time:0,kills:0,level:0}}
function loadMeta(){try{applySave(JSON.parse(localStorage.getItem(SAVE_KEY)))}catch(e){}}
/* Progress lives in a private per-player cloud document (the artifact's db), mirrored to localStorage.
   The artifact viewer does not reliably keep localStorage between visits, so the cloud copy is the real save. */
const CLOUD={ref:null,ready:false,busy:false,dirty:false,timer:0,status:'local'};
function saveMeta(){
  META.savedAt=Date.now();
  try{localStorage.setItem(SAVE_KEY,JSON.stringify(META))}catch(e){}
  if(CLOUD.ready){CLOUD.dirty=true;clearTimeout(CLOUD.timer);CLOUD.timer=setTimeout(cloudFlush,1200)}
}
async function cloudFlush(){
  if(!CLOUD.ready||!CLOUD.dirty)return;
  if(CLOUD.busy){clearTimeout(CLOUD.timer);CLOUD.timer=setTimeout(cloudFlush,800);return} // one write at a time
  CLOUD.busy=true;CLOUD.dirty=false;
  try{await CLOUD.ref.set({json:JSON.stringify(META),savedAt:META.savedAt});CLOUD.status='cloud'}catch(e){CLOUD.dirty=true;CLOUD.status='error'}
  CLOUD.busy=false;if(typeof onCloudStatus==='function')onCloudStatus();
}
async function cloudInit(){
  try{
    for(let i=0;i<50&&!(window.claude&&window.claude.use);i++)await new Promise(r=>setTimeout(r,100));
    if(!(window.claude&&window.claude.use))return;
    const db=await claude.use('db'),user=await claude.use('user');if(!db||!user)return;
    const id=await user.id();if(!id)return;
    const ref=db.collection('data/users/'+id).doc('writhe-save');
    const snap=await Promise.race([ref.get(),new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),10000))]);
    if(!snap)return;
    if(snap.exists){
      let s=null;try{s=JSON.parse(snap.data().json)}catch(e){}
      CLOUD.ref=ref;CLOUD.ready=true;CLOUD.status='cloud';
      if(s&&(s.savedAt||0)>=(META.savedAt||0)){applySave(s);try{localStorage.setItem(SAVE_KEY,JSON.stringify(META))}catch(e){}if(typeof onCloudLoad==='function')onCloudLoad()}
      else if(META.savedAt){CLOUD.dirty=true;cloudFlush()}   // this device has newer progress
    }else{
      if(snap.metadata&&snap.metadata.fromCache)return;        // can't tell yet: never overwrite on a cached miss
      CLOUD.ref=ref;CLOUD.ready=true;CLOUD.status='cloud';
      if(META.savedAt){CLOUD.dirty=true;cloudFlush()}         // first time: upload whatever this device has
    }
    if(typeof onCloudStatus==='function')onCloudStatus();
  }catch(e){}
}
addEventListener('pagehide',()=>{if(CLOUD.dirty)cloudFlush()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&CLOUD.dirty)cloudFlush()});
loadMeta();setTimeout(cloudInit,0);

/* ============ canvas + camera ============ */
const cv=$('game'),ctx=cv.getContext('2d');
let VW=1,VH=1,DPR=1,ZOOM=1;
const cam={x:0,y:0,shake:0};
function resize(){
  VW=innerWidth;VH=innerHeight;DPR=Math.min(devicePixelRatio||1,META.settings.hi?2:1.25);
  cv.width=Math.round(VW*DPR);cv.height=Math.round(VH*DPR);
  ZOOM=clamp(Math.min(VW,VH)/640,.52,1.35)*(VW<VH?.92:1);
  if(typeof lightCv!=='undefined'){lightCv.width=Math.ceil(VW*LS);lightCv.height=Math.ceil(VH*LS)}
}
/* lighting: a half-res darkness layer with soft holes cut by light sprites */
const LS=.5,lightCv=document.createElement('canvas'),lctx=lightCv.getContext('2d');
const lightSprite=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.4,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);return c})();
const tintCache=new Map();
function tinted(col){let c=tintCache.get(col);if(c)return c;c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.drawImage(lightSprite,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,128,128);tintCache.set(col,c);return c}
const LIGHTS=[];let nL=0;
function addLight(x,y,r,col,a){let o=LIGHTS[nL];if(!o)o=LIGHTS[nL]={};o.x=x;o.y=y;o.r=r;o.col=col;o.a=a==null?1:a;nL++}
addEventListener('resize',resize);resize();
function worldXform(){const s=cam.shake*(META.settings.shake?1:0),ox=(R()-.5)*s,oy=(R()-.5)*s;ctx.setTransform(DPR*ZOOM,0,0,DPR*ZOOM,(VW/2-(cam.x+ox)*ZOOM)*DPR,(VH/2-(cam.y+oy)*ZOOM)*DPR)}
function screenXform(){ctx.setTransform(DPR,0,0,DPR,0,0)}
const toSX=x=>(x-cam.x)*ZOOM+VW/2,toSY=y=>(y-cam.y)*ZOOM+VH/2;
function viewHalf(){return[VW/2/ZOOM,VH/2/ZOOM]}
function onScreen(x,y,m){const[hw,hh]=viewHalf();return Math.abs(x-cam.x)<hw+m&&Math.abs(y-cam.y)<hh+m}
function shake(n){cam.shake=Math.min(18,Math.max(cam.shake,n))}

/* ============ spatial hash (enemies + body segments) ============ */
const HC=80,hmap=new Map();
const hKey=(i,j)=>(i+32768)*65536+(j+32768);
function hClear(){hmap.forEach(a=>a.length=0)}
function hAdd(o){const k=hKey(Math.floor(o.x/HC),Math.floor(o.y/HC));let a=hmap.get(k);if(!a){a=[];hmap.set(k,a)}a.push(o)}
function hQuery(x,y,r,fn){
  const i0=Math.floor((x-r)/HC),i1=Math.floor((x+r)/HC),j0=Math.floor((y-r)/HC),j1=Math.floor((y+r)/HC);
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const a=hmap.get(hKey(i,j));if(a)for(let n=0;n<a.length;n++)fn(a[n])}
}

/* ============ world: infinite seeded chunks of rock, bone and slime ============ */
const CH=640,chunks=new Map();
function chunk(i,j){
  const k=i*100003+j;let c=chunks.get(k);if(c)return c;
  const rng=mulberry((i*92837111)^(j*689287499)^0x5eed);
  c={i,j,rocks:[],pools:[],decor:[],props:[],glow:[]};
  const nr=1+(rng()*4|0);
  for(let n=0;n<nr;n++){const r=16+rng()*40,x=i*CH+rng()*CH,y=j*CH+rng()*CH;if(hyp(x,y)<260)continue;
    const pts=[];for(let p=0;p<9;p++)pts.push(.82+rng()*.3);c.rocks.push({x,y,r,bone:rng()<.33,pts,seed:rng()*99})}
  if(rng()<.6){const x=i*CH+rng()*CH,y=j*CH+rng()*CH;if(hyp(x,y)>200)c.pools.push({x,y,r:60+rng()*90,ph:rng()*9})}
  const np=rng()*3.2|0;for(let n=0;n<np;n++){const x=i*CH+40+rng()*(CH-80),y=j*CH+40+rng()*(CH-80);if(hyp(x,y)>240)c.props.push({id:i+','+j+','+n,x,y,k:rng()<.55?'pod':'egg'})}
  if(rng()<.7){const gx=i*CH+rng()*CH,gy=j*CH+rng()*CH,n=3+(rng()*5|0),caps=[];for(let q=0;q<n;q++)caps.push({x:gx+(rng()-.5)*60,y:gy+(rng()-.5)*60,s:3+rng()*6});c.glow.push({x:gx,y:gy,caps,ph:rng()*9})}
  for(let n=0;n<16;n++)c.decor.push({x:i*CH+rng()*CH,y:j*CH+rng()*CH,k:rng()*5|0,s:.6+rng()*.9,a:rng()*TAU});
  chunks.set(k,c);
  if(chunks.size>140){const ci=Math.floor(cam.x/CH),cj=Math.floor(cam.y/CH);for(const[key,v]of chunks){if(Math.abs(v.i-ci)>4||Math.abs(v.j-cj)>4)chunks.delete(key)}}
  return c;
}
function forChunks(x0,y0,x1,y1,fn){const i0=Math.floor(x0/CH),i1=Math.floor(x1/CH),j0=Math.floor(y0/CH),j1=Math.floor(y1/CH);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)fn(chunk(i,j))}
function rocksNear(x,y,r,fn){forChunks(x-r-60,y-r-60,x+r+60,y+r+60,c=>{for(const o of c.rocks)fn(o)})}
function inPool(x,y){let p=false;forChunks(x-160,y-160,x+160,y+160,c=>{for(const o of c.pools)if((x-o.x)**2+(y-o.y)**2<o.r*o.r)p=true});return p}
function rayRocks(x,y,dx,dy,max){
  let best=null;
  rocksNear(x+dx*max/2,y+dy*max/2,max/2,o=>{const fx=x-o.x,fy=y-o.y,b=fx*dx+fy*dy,c=fx*fx+fy*fy-o.r*o.r,disc=b*b-c;if(disc<0)return;const t=-b-Math.sqrt(disc);if(t>0&&t<max&&(!best||t<best.d))best={d:t,x:x+dx*t,y:y+dy*t,o}});
  return best;
}
function collideRocks(o,rest){
  let hit=0;
  rocksNear(o.x,o.y,o.r,k=>{const dx=o.x-k.x,dy=o.y-k.y,d=hyp(dx,dy),m=o.r+k.r;if(d<m&&d>1e-4){const nx=dx/d,ny=dy/d;o.x+=nx*(m-d);o.y+=ny*(m-d);const vn=o.vx*nx+o.vy*ny;if(vn<0){o.vx-=(1+rest)*vn*nx;o.vy-=(1+rest)*vn*ny;hit=Math.max(hit,-vn)}}});
  return hit;
}

/* ground texture: membrane, pores and dried veins */
const groundPat=(()=>{
  const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
  g.fillStyle='#1b0c0d';g.fillRect(0,0,512,512);
  const rng=mulberry(77);
  for(let i=0;i<70;i++){const x=rng()*512,y=rng()*512,r=20+rng()*80,gr=g.createRadialGradient(x,y,0,x,y,r);const l=rng()<.5;gr.addColorStop(0,l?'rgba(70,28,26,.35)':'rgba(5,0,2,.4)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;for(const ox of[-512,0,512])for(const oy of[-512,0,512])g.fillRect(x+ox-r,y+oy-r,r*2,r*2)}
  g.lineCap='round';
  for(let i=0;i<26;i++){let x=rng()*512,y=rng()*512,a=rng()*TAU;g.strokeStyle=`rgba(${110+rng()*60|0},20,30,${.18+rng()*.2})`;g.lineWidth=.6+rng()*2.2;g.beginPath();g.moveTo(x,y);
    for(let s=0;s<9;s++){a+=(rng()-.5)*1.3;x+=Math.cos(a)*18;y+=Math.sin(a)*18;g.lineTo(x,y)}g.stroke()}
  for(let i=0;i<900;i++){const x=rng()*512,y=rng()*512,r=rng()*2.2;g.fillStyle=rng()<.6?'rgba(0,0,0,.45)':'rgba(140,70,60,.18)';g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
  for(let i=0;i<40;i++){const x=rng()*512,y=rng()*512,r=2+rng()*5;g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=1;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();g.fillStyle='rgba(120,40,40,.2)';g.fill()}
  return ctx.createPattern(c,'repeat');
})();

/* ============ input: keyboard, floating joystick, gamepad ============ */
const keys={};
const inp={x:0,y:0,dashHeld:false,dashRelease:false,stickId:null,sbx:0,sby:0,sx:0,sy:0,pad:false};
addEventListener('keydown',e=>{
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
  if(e.repeat)return;keys[e.code]=true;
  if(e.code==='Space')inp.dashHeld=true;
  if(typeof onKey==='function')onKey(e.code);
});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='Space'&&inp.dashHeld){inp.dashHeld=false;inp.dashRelease=true}});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;inp.dashHeld=false});
const stickEl=$('stick'),knob=stickEl.firstElementChild;
function stickRest(){stickEl.style.left=(Math.max(16,parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sl'))||16)+92)+'px';stickEl.style.top=(VH-118)+'px';knob.style.transform=''}
stickRest();addEventListener('resize',stickRest);
cv.addEventListener('pointerdown',e=>{
  e.preventDefault();audioInit();
  if(inp.stickId!==null)return;
  if(e.pointerType==='mouse'&&e.button===2){if(typeof hurlPress==='function')hurlPress();return}
  if(e.pointerType==='mouse'&&e.button!==0)return;
  inp.stickId=e.pointerId;inp.sbx=e.clientX;inp.sby=e.clientY;inp.sx=inp.sy=0;
  stickEl.style.left=e.clientX+'px';stickEl.style.top=e.clientY+'px';stickEl.classList.add('on');
  try{cv.setPointerCapture(e.pointerId)}catch(_){}
},{passive:false});
cv.addEventListener('pointermove',e=>{
  if(e.pointerId!==inp.stickId)return;
  let dx=e.clientX-inp.sbx,dy=e.clientY-inp.sby;const l=hyp(dx,dy),M=56;
  if(l>M){ // drag the base along so the stick never "runs out"
    inp.sbx+=dx*(1-M/l)*.5;inp.sby+=dy*(1-M/l)*.5;dx=e.clientX-inp.sbx;dy=e.clientY-inp.sby;const l2=hyp(dx,dy);if(l2>M){dx*=M/l2;dy*=M/l2}
    stickEl.style.left=inp.sbx+'px';stickEl.style.top=inp.sby+'px';
  }
  inp.sx=dx/M;inp.sy=dy/M;knob.style.transform=`translate(${dx}px,${dy}px)`;
});
function stickEnd(e){if(e.pointerId!==inp.stickId)return;inp.stickId=null;inp.sx=inp.sy=0;stickEl.classList.remove('on');stickRest()}
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerup',stickEnd);cv.addEventListener('pointercancel',stickEnd);
const dashBtn=$('dashBtn');
dashBtn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();audioInit();inp.dashHeld=true;dashBtn.classList.add('on')});
const dashUp=()=>{if(!inp.dashHeld)return;inp.dashHeld=false;inp.dashRelease=true;dashBtn.classList.remove('on')};
dashBtn.addEventListener('pointerup',dashUp);dashBtn.addEventListener('pointercancel',dashUp);dashBtn.addEventListener('pointerleave',dashUp);
const hurlBtn=$('hurlBtn');
hurlBtn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();audioInit();if(typeof hurlPress==='function')hurlPress()});
let padDash=false,padStart=false,padHurl=false;
function readInput(){
  let x=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),y=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0);
  if(inp.stickId!==null){const l=hyp(inp.sx,inp.sy);if(l>.15){const m=Math.min(1,.3+(l-.15)*1.2);x=inp.sx/l*m;y=inp.sy/l*m}}
  const gp=navigator.getGamepads?[...navigator.getGamepads()].find(g=>g&&g.connected):null;
  if(gp){const ax=gp.axes[0]||0,ay=gp.axes[1]||0,l=hyp(ax,ay);if(l>.2){x=ax;y=ay}
    const d=gp.buttons[0]&&gp.buttons[0].pressed||gp.buttons[7]&&gp.buttons[7].pressed;if(d&&!padDash)inp.dashHeld=true;if(!d&&padDash){inp.dashHeld=false;inp.dashRelease=true}padDash=d;
    const hb=gp.buttons[2]&&gp.buttons[2].pressed||gp.buttons[5]&&gp.buttons[5].pressed;if(hb&&!padHurl&&typeof hurlPress==='function')hurlPress();padHurl=hb;
    const s=gp.buttons[9]&&gp.buttons[9].pressed;if(s&&!padStart&&typeof onKey==='function')onKey('Escape');padStart=s}
  const l=hyp(x,y);if(l>1){x/=l;y/=l}inp.x=x;inp.y=y;
}

/* ============ audio: all synthesised ============ */
const AU={c:null,m:null,nb:null,last:{},music:null,beat:0,gp:0,gpT:0};
function audioInit(){
  if(AU.c){if(AU.c.state==='suspended')AU.c.resume();return}
  try{AU.c=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  const a=AU.c;AU.m=a.createGain();AU.m.gain.value=META.settings.vol;const comp=a.createDynamicsCompressor();AU.m.connect(comp);comp.connect(a.destination);
  AU.nb=a.createBuffer(1,a.sampleRate,a.sampleRate);const d=AU.nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  // drone bed
  const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=220;lp.Q.value=4;const g=a.createGain();g.gain.value=.07;lp.connect(g);g.connect(AU.m);
  const lfo=a.createOscillator(),lg=a.createGain();lfo.frequency.value=.07;lg.gain.value=120;lfo.connect(lg);lg.connect(lp.frequency);lfo.start();
  for(const f of[41.2,41.6,61.7,82.4]){const o=a.createOscillator();o.type=f>60?'triangle':'sawtooth';o.frequency.value=f;o.connect(lp);o.start()}
  AU.music={lp,g};
}
function setVol(v){if(AU.m)AU.m.gain.value=v}
function tone(f,dur,type,vol,f2,delay){if(!AU.c)return;const a=AU.c,t=a.currentTime+(delay||0),o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(AU.m);o.start(t);o.stop(t+dur+.02)}
function nz(dur,f0,f1,q,vol,type,delay){if(!AU.c)return;const a=AU.c,t=a.currentTime+(delay||0),s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=AU.nb;s.playbackRate.value=.6+Math.random()*.8;f.type=type||'bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(AU.m);s.start(t,Math.random()*.5);s.stop(t+dur+.02)}
const GAP={hit:.035,kill:.045,gem:.025,lash:.06,quill:.07,zap:.08,pulse:.1,hurt:.12,grip:.05,squish:.06,shot:.08,spore:.1,bite:.08,land:.1};
function sfx(n,v){
  if(!AU.c)return;const now=AU.c.currentTime;if(AU.last[n]&&now-AU.last[n]<(GAP[n]||.02))return;AU.last[n]=now;v=v||1;
  switch(n){
    case'hit':nz(.06,1800,600,1.2,.12*v);break;
    case'kill':nz(.18,500+R()*300,90,4,.28*v);break;
    case'squish':nz(.22,320,70,6,.3*v);break;
    case'gem':if(now-AU.gpT>.6)AU.gp=0;AU.gpT=now;AU.gp=Math.min(AU.gp+1,24);tone(520*Math.pow(1.03,AU.gp),.07,'sine',.07);break;
    case'lash':nz(.1,3000,500,1.8,.16);break;
    case'quill':tone(900,.06,'square',.03,400);break;
    case'zap':nz(.15,5000,1500,.8,.12,'highpass');tone(180,.15,'sawtooth',.05,60);break;
    case'pulse':tone(70,.35,'sine',.5,32);nz(.2,200,60,1,.2,'lowpass');break;
    case'hurt':tone(110,.22,'sawtooth',.18,50);nz(.15,700,200,2,.2);break;
    case'grip':nz(.05,900+R()*500,300,4,.05);break;
    case'dash':nz(.3,600,3000,1,.25);tone(140,.25,'triangle',.12,60);break;
    case'shot':nz(.08,4000,1200,1,.12);break;
    case'spore':nz(.25,400,1500,3,.12);break;
    case'bite':nz(.09,1300,300,3,.22);tone(90,.1,'square',.06,50);break;
    case'land':nz(.08,300,90,2,.1);break;
    case'level':[0,4,7,12].forEach((s,i)=>tone(262*Math.pow(2,s/12),.35,'triangle',.12,null,i*.07));nz(.5,200,2500,2,.1);break;
    case'evolve':[0,3,7,10,15].forEach((s,i)=>tone(196*Math.pow(2,s/12),.6,'sawtooth',.06,null,i*.09));nz(1,100,4000,1,.15);break;
    case'boss':tone(55,2,'sawtooth',.25,41);tone(82,2,'sawtooth',.15,61);nz(2,80,400,1,.2,'lowpass');break;
    case'heal':tone(440,.2,'sine',.1,880);break;
    case'cyst':nz(.6,100,800,5,.3);break;
  }
}
function musicTick(dt,intensity){
  if(!AU.c||!AU.music)return;
  AU.beat-=dt;const iv=lerp(1.05,.42,clamp(intensity,0,1));
  if(AU.beat<=0){AU.beat=iv;tone(58,.16,'sine',.35*(.4+intensity*.6),38);tone(52,.14,'sine',.25*(.4+intensity*.6),36,.16)}
  AU.music.g.gain.value=.05+intensity*.06;
}
