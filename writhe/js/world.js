'use strict';
/* ---------- the five worlds ---------- */
const nrm3=(x,y,z)=>{const l=Math.hypot(x,y,z);return[x/l,y/l,z/l]};
const BIO=[
 {name:'Rainmoor',sub:'The villagers have come with lanterns.',sunDir:nrm3(-.55,.78,-.5),sun:[.55,.80,1.35],ambS:[.10,.16,.24],ambG:[.035,.047,.052],rim:[.35,.55,.85],sky:[.045,.07,.11],
  fogA:[.026,.044,.068],fogP:[3.2,.24,1.9,.13],base:.62,wind:[.75,.35],wet:1,snow:0,snowD:0,liq:0,lvl:-.14,abs:[1.6,1.0,.8],deep:[.03,.06,.07],wth:1,rain:1,trDec:[.988,.004,0,.9],g:26,goo:[.21,.006,.006],goo2:[.21,.006,.006],
  expo:1.18,lift:[.1,.25,.5],gain:[1.02,1.0,1.02],sat:1.12,vig:.6,heat:0,bloom:.09,music:0,leaf:[[.42,.10,.03],[.50,.19,.04],[.30,.07,.04],[.20,.16,.05]],accent:'#7fb4e6'},
 {name:'The Drowned Nave',sub:'The bell still tolls under the water.',sunDir:nrm3(.62,.70,-.42),sun:[1.7,1.45,1.1],ambS:[.07,.145,.15],ambG:[.036,.058,.052],rim:[.3,.75,.7],sky:[.03,.065,.07],
  fogA:[.018,.04,.043],fogP:[7,.032,.5,.30],base:.8,wind:[.12,.08],wet:.25,snow:0,snowD:0,liq:0,lvl:0,abs:[1.5,.55,.65],deep:[.02,.11,.10],wth:0,rain:0,trDec:[.985,.004,0,.9],g:26,goo:[.19,.007,.011],goo2:[.05,.09,.06],
  expo:1.15,lift:[.05,.35,.3],gain:[1.04,1.02,.96],sat:1.15,vig:.62,heat:0,bloom:.10,music:1,accent:'#5fd6bd'},
 {name:'Cinderworks',sub:'It was built to burn things like you.',sunDir:nrm3(-.35,.88,-.32),sun:[1.15,.78,.50],ambS:[.075,.078,.10],ambG:[.12,.05,.028],rim:[1.1,.42,.12],sky:[.05,.022,.014],
  fogA:[.026,.014,.012],fogP:[5.5,.07,.8,.24],base:.6,wind:[.3,-.25],wet:0,snow:0,snowD:0,liq:1,lvl:-.3,abs:[1,1,1],deep:[0,0,0],wth:3,rain:0,trDec:[.985,.004,0,.9],g:26,goo:[.19,.007,.011],goo2:[.014,.012,.012],
  expo:1.08,lift:[.35,.12,.05],gain:[1.02,1.0,.98],sat:1.12,vig:.62,heat:.7,bloom:.12,music:2,accent:'#ff8a3c'},
 {name:'The Pale Reach',sub:'Everything here is hungry too.',sunDir:nrm3(-.6,.62,-.5),sun:[.40,.50,.66],ambS:[.07,.10,.16],ambG:[.05,.07,.10],rim:[.5,.8,1.1],sky:[.05,.08,.13],
  fogA:[.045,.065,.095],fogP:[4.5,.12,1.1,.14],base:.55,wind:[1.0,.55],wet:0,snow:1,snowD:.42,liq:2,lvl:-.12,abs:[1,1,1],deep:[0,0,0],wth:2,rain:0,trDec:[.985,.0012,0,.965],g:26,goo:[.30,.009,.014],goo2:[.30,.009,.014],
  expo:.84,lift:[.15,.25,.45],gain:[.98,1.0,1.05],sat:1.08,vig:.5,heat:0,bloom:.07,music:3,accent:'#a8dcff'},
 {name:'The Orrery',sub:'Where the first worm fell from.',sunDir:nrm3(.3,.86,-.42),sun:[.55,.45,.95],ambS:[.12,.09,.22],ambG:[.06,.04,.11],rim:[.75,.5,1.3],sky:[.006,.004,.014],
  fogA:[.035,.022,.07],fogP:[2.6,.10,1.4,.20],base:.6,wind:[.25,.15],wet:0,snow:0,snowD:0,liq:3,lvl:.015,abs:[.6,.7,.4],deep:[.01,.006,.02],wth:4,rain:0,trDec:[.987,.004,0,.9],g:9.5,goo:[.19,.007,.011],goo2:[.12,.30,.75],
  expo:1.2,lift:[.2,.08,.45],gain:[1.0,.98,1.06],sat:1.15,vig:.66,heat:0,bloom:.13,music:4,accent:'#b79bff'}];
const W={b:0,bio:BIO[0],type:'combat',lamps:[],statics:WG.statics,hz:[],vents:[],anim:[],time:0,gust:0,R:22,seed:1,exits:[],tbolt:6};
const FIRE={g:new Float32Array(6400),t:new Float32Array(6400),fuel:new Float32Array(6400),act:new Set(),tick:0};
const Q0=[0,0,0,1];
const c3=(r,g,b)=>[r,g,b],vary=(c,R,k=.18)=>{const m=1+R.r(-k,k);return[c[0]*m,c[1]*m*(1+R.r(-.05,.05)),c[2]*m]};
function setBiome(i){const b=BIO[i];W.b=i;W.bio=b;U.uBio=i;U.uSunDir=b.sunDir;U.uSunCol=b.sun;U.uAmbS=b.ambS;U.uAmbG=b.ambG;U.uRim=b.rim;U.uSky=b.sky;U.uFogA=b.fogA;U.uFogP=b.fogP;U.uBase=b.base;U.uWind=b.wind;U.uWet=b.wet;U.uSnow=b.snow;U.uSnowD=b.snowD;U.uLiq=b.liq;U.uLvl=b.lvl;U.uAbs=b.abs;U.uDeep=b.deep;U.uWth=b.wth;U.uRain=b.rain;
  U.uTrDec=b.trDec;U.uGoo=b.goo;U.uGoo2=b.goo2;U.gooEm=i===4?.3:0;U.uExpo=b.expo;U.uLift=b.lift;U.uGain=b.gain;U.uSat=b.sat;U.uVig=b.vig;U.uHeatB=b.heat;U.uBloomK=b.bloom;U.uEmK=9;U.uFlash=0;PH.g=b.g;PH.lvl=b.lvl;PH.liq=b.liq;PH.drag=i===4?.5:.12;WG.void=i===4}

function addStatic(o){W.statics.push(Object.assign({x:0,z:0,y:groundH(o.x,o.z),r:0,h:4,hp:0,parts:[],fade:0,blood:0,state:0,jolt:0,seed:Math.random()*10},o));return W.statics[W.statics.length-1]}
function hurtStatic(s,d,nx,nz){if(!(s.hp>0)||s.dead)return;s.hp-=d;s.jolt=1;if(s.leaf)for(let i=0;i<2;i++)leafBit(s.x+rr(-1.5,1.5),rr(3,5),s.z+rr(-1.5,1.5),pick(W.bio.leaf||[[.4,.5,.6]]));if(s.hp<=0){s.dead=1;s.onBreak&&s.onBreak(s,nx,nz);W.statics.splice(W.statics.indexOf(s),1)}}
const leafBit=(x,y,z,c)=>fx(7,x,y,z,{s:rr(.05,.1),r:c[0]*1.6,g:c[1]*1.6,b:c[2]*1.6,add:0,gr:1.6,dr:1.6,vx:rr(-1.5,1.5)+U.uWind[0]*2,vy:rr(-.5,1.5),vz:rr(-1.5,1.5)+U.uWind[1]*2,vr:rr(-5,5),d:rr(1.5,3.2)});

/* ----- props: rigid bodies with hit points; frag=[mesh,count,size,mass] ----- */
const PROP={
  crate:{hx:.5,hy:.5,hz:.5,m:14,hp:14,mat:2,c:[.24,.14,.07],frag:'plank',draw:(c)=>[['box',0,0,0,null,.5,.5,.5,c,2],['slab',0,0,.5,qAxis(0,0,1,.78),.09,.62,.03,[c[0]*.7,c[1]*.7,c[2]*.7],2],['slab',0,0,-.5,qAxis(0,0,1,.78),.09,.62,.03,[c[0]*.7,c[1]*.7,c[2]*.7],2]]},
  barrel:{hx:.42,hy:.55,hz:.42,m:16,hp:14,mat:2,c:[.22,.13,.07],frag:'plank',draw:c=>[['barrel',0,0,0,null,.45,.56,.45,c,2],['ring',0,.3,0,null,.45,.5,.45,[.2,.2,.21],12],['ring',0,-.3,0,null,.45,.5,.45,[.2,.2,.21],12]]},
  pot:{hx:.32,hy:.42,hz:.32,m:7,hp:5,mat:13,c:[.30,.17,.11],frag:'shard',draw:c=>[['pot',0,0,0,null,.36,.44,.36,c,13]]},
  grave:{hx:.45,hy:.7,hz:.13,m:55,hp:34,mat:3,c:[.22,.23,.24],frag:'stone',draw:c=>[['grave',0,0,0,null,.48,.72,.13,c,3]]},
  cross:{hx:.4,hy:.8,hz:.1,m:40,hp:26,mat:3,c:[.20,.21,.22],frag:'stone',draw:c=>[['box',0,0,0,null,.12,.85,.1,c,3],['box',0,.32,0,null,.42,.12,.1,c,3]]},
  pumpkin:{hx:.36,hy:.3,hz:.36,m:6,hp:4,mat:15,round:1,c:[.55,.17,.02],frag:'pulp',draw:c=>[['sph',0,0,0,null,.4,.31,.4,c,15],['sph',.12,0,.03,null,.31,.32,.38,c,15],['sph',-.12,0,.03,null,.31,.32,.38,c,15],['taper',0,.34,0,qAxis(0,0,1,.3),.06,.12,.06,[.1,.13,.04],5]]},
  pew:{hx:1.1,hy:.45,hz:.35,m:38,hp:22,mat:2,c:[.17,.09,.05],frag:'plank',draw:c=>[['slab',0,-.05,.05,null,1.1,.06,.34,c,2],['slab',0,.25,-.28,qAxis(1,0,0,-.12),1.1,.36,.05,c,2],['slab',1.05,-.1,0,null,.07,.42,.36,c,2],['slab',-1.05,-.1,0,null,.07,.42,.36,c,2]]},
  statue:{hx:.45,hy:1.15,hz:.4,m:130,hp:60,mat:13,c:[.42,.44,.40],frag:'stone',draw:c=>[['box',0,-1,0,null,.5,.18,.45,c,3],['robe',0,-.1,0,null,.42,.78,.42,c,13],['sph',0,.88,.04,null,.19,.22,.2,c,13],['limb',.2,.32,.24,qEuler(-1.0,0,.45),.09,.34,.09,c,13],['limb',-.2,.32,.24,qEuler(-1.0,0,-.45),.09,.34,.09,c,13],['leafB',.5,.35,-.3,qEuler(.4,.4,0),.36,.75,.09,c,13],['leafB',-.5,.35,-.3,qEuler(.4,-.4,0),.36,.75,.09,c,13]]},
  drum:{hx:.42,hy:.55,hz:.42,m:18,hp:8,mat:12,c:[.42,.06,.03],frag:'metal',boom:1,draw:c=>[['cyl',0,0,0,null,.42,.55,.42,c,12],['ring',0,.18,0,null,.42,.4,.42,[.1,.1,.1],4],['ring',0,-.2,0,null,.42,.4,.42,[.1,.1,.1],4],['slab',0,0,.43,null,.16,.16,.01,[1,.45,.08],9,.35]]},
  steel:{hx:.55,hy:.45,hz:.55,m:60,hp:40,mat:12,c:[.20,.20,.22],frag:'metal',draw:c=>[['box',0,0,0,null,.56,.46,.56,c,12],['slab',0,0,0,null,.59,.08,.59,[.13,.10,.08],4]]},
  cog:{hx:.7,hy:.14,hz:.7,m:45,hp:50,mat:12,c:[.26,.19,.12],frag:'metal',draw:c=>[['gear',0,0,0,null,.75,.14,.75,c,12],['cyl',0,0,0,null,.2,.2,.2,[.1,.1,.1],4]]},
  boulder:{hx:.65,hy:.6,hz:.65,m:90,hp:50,mat:3,round:1,c:[.26,.28,.32],frag:'stone',draw:c=>[['rock',0,0,0,null,.72,.66,.72,c,3]]},
  iceman:{hx:.38,hy:1,hz:.32,m:50,hp:16,mat:8,c:[.35,.6,.75],frag:'ice',draw:c=>[['crystal',0,-.1,0,null,.55,1.0,.5,c,8],['torso',0,.15,0,null,.3,.36,.3,[.12,.1,.1],1],['sph',0,.68,0,null,.16,.19,.17,[.35,.27,.24],0],['limb',.12,-.55,0,null,.1,.4,.1,[.1,.09,.09],1],['limb',-.12,-.55,0,null,.1,.4,.1,[.1,.09,.09],1]]},
  globe:{hx:.5,hy:.5,hz:.5,m:30,hp:24,mat:12,round:1,c:[.5,.36,.14],frag:'crys',draw:c=>[['orb',0,0,0,null,.42,.42,.42,[.08,.10,.3],13,.06],['ring',0,0,0,null,.5,.5,.5,c,4],['ring',0,0,0,qAxis(1,0,0,1.57),.5,.5,.5,c,4],['ring',0,0,0,qAxis(1,0,1,.8),.5,.5,.5,c,4]]},
  prism:{hx:.32,hy:.75,hz:.32,m:26,hp:16,mat:8,c:[.42,.28,.95],frag:'crys',draw:c=>[['crystal',0,0,0,null,.34,.78,.34,c,8,.07]]}
};
function addProp(k,x,z,yaw,o){const P=PROP[k];const c=o&&o.c||vary(P.c,{r:rr},.2);const hy=P.hy;return addBody(Object.assign({x,z,y:groundH(x,z)+hy+.01,q:qYaw(yaw||0),hx:P.hx,hy,hz:P.hz,m:P.m,hp:P.hp,round:P.round,solid:1,kind:'prop',prop:k,sleep:1,draw:P.draw(c),c,mat:P.mat,dens:P.mat===2||P.mat===15?.5:1.6,r:(P.hx+P.hz)*.52},o))}
/* debris */
function shard(kind,x,y,z,s,c){let d;const q=qRand();
  if(kind==='plank')d={hx:.07*s,hy:rr(.25,.55)*s,hz:.03*s,m:1.2*s,dens:.5,mesh:'slab',mat:2};
  else if(kind==='stone')d={hx:rr(.12,.26)*s,hy:rr(.1,.2)*s,hz:rr(.12,.24)*s,m:5*s,dens:2.2,mesh:'chunk',mat:3};
  else if(kind==='shard')d={hx:.12*s,hy:.14*s,hz:.05*s,m:.8*s,dens:1.8,mesh:'shard',mat:13};
  else if(kind==='metal')d={hx:rr(.1,.26)*s,hy:rr(.02,.05)*s,hz:rr(.08,.2)*s,m:3*s,dens:3,mesh:chance(.25)?'gear':'slab',mat:12};
  else if(kind==='ice')d={hx:rr(.08,.2)*s,hy:rr(.12,.26)*s,hz:rr(.07,.16)*s,m:2*s,dens:.8,mesh:'shard',mat:8,re:.35};
  else if(kind==='crys')d={hx:rr(.07,.15)*s,hy:rr(.14,.3)*s,hz:rr(.07,.15)*s,m:1.6*s,dens:1.5,mesh:'crystal',mat:8,em:.25};
  else if(kind==='pulp')d={hx:rr(.08,.18)*s,hy:rr(.05,.08)*s,hz:rr(.08,.16)*s,m:.8*s,dens:.7,mesh:'chunk',mat:15};
  else if(kind==='straw')d={hx:.03*s,hy:rr(.15,.4)*s,hz:.03*s,m:.2*s,dens:.2,mesh:'limb',mat:11};
  const b=addBody({x,y,z,q,hx:d.hx,hy:d.hy,hz:d.hz,m:d.m,dens:d.dens,re:d.re||.25,ttl:rr(9,16),frag:kind,draw:[[d.mesh,0,0,0,null,d.hx,d.hy,d.hz,vary(c,{r:rr},.25),d.mat,d.em||0]]});return b}
onBodyBreak=(b,nx,nz)=>{const P=PROP[b.prop];if(!P)return;const n={plank:9,stone:8,shard:8,metal:7,ice:12,crys:9,pulp:9}[P.frag];const vol=Math.cbrt(b.hx*b.hy*b.hz)*1.9;
  for(let i=0;i<n;i++){const s=shard(P.frag,b.x+rr(-1,1)*b.hx,b.y+rr(-1,1)*b.hy,b.z+rr(-1,1)*b.hz,vol*rr(.7,1.2),P.frag==='stone'||P.frag==='ice'||P.frag==='crys'?b.c:b.c);kick(s,b.vx*.5+nx*rr(1,6)+rr(-2.5,2.5),b.vy*.3+rr(1,5.5),b.vz*.5+nz*rr(1,6)+rr(-2.5,2.5),12)}
  SFX.brk(P.frag,b.x,b.z);const dc=P.frag==='plank'?[.35,.25,.16]:P.frag==='ice'?[.6,.75,.9]:P.frag==='pulp'?[.5,.2,.04]:P.frag==='crys'?[.4,.3,.8]:[.3,.3,.3];
  puff(b.x,b.y,b.z,6,dc,.5,2);if(P.frag==='pulp'){for(let i=0;i<8;i++)fx(7,b.x,b.y,b.z,{s:.05,r:.7,g:.25,b:.03,add:0,gr:14,vx:rr(-3,3),vy:rr(1,5),vz:rr(-3,3),d:1});light(b.x,b.y,b.z,4,[1,.5,.1],2)}
  if(P.frag==='metal'||P.frag==='stone')sparks(b.x,b.y,b.z,8,nx,nz);
  if(P.boom){STATS.boom=(STATS.boom||0)+1;explode(b.x,b.y,b.z,4.2,46,{fire:1})}
  if(typeof onPropBroken==='function')onPropBroken(b)};
function puff(x,y,z,n,c,s,v){for(let i=0;i<n;i++)fx(1,x+rr(-.4,.4),y+rr(-.2,.3),z+rr(-.4,.4),{s:s*rr(.7,1.4),gs:rr(.5,1.2),r:c[0],g:c[1],b:c[2],a:.5,add:0,vx:rr(-v,v),vy:rr(.2,v*.7),vz:rr(-v,v),dr:2.2,d:rr(.7,1.5),vr:rr(-.6,.6)})}
function sparks(x,y,z,n,nx=0,nz=0,c=[5,2.2,.5]){for(let i=0;i<n;i++)fx(2,x,y,z,{s:rr(.012,.028),st:rr(.03,.06),vx:nx*rr(2,9)+rr(-5,5),vy:rr(1,8),vz:nz*rr(2,9)+rr(-5,5),gr:16,dr:.6,r:c[0],g:c[1],b:c[2],d:rr(.3,.8)})}

/* ----- lamps: pendulums that carry real lights ----- */
function addLamp(x,y,z,o){const L=Object.assign({x,y,z,px:0,pz:0,vx:0,vz:0,len:.55,c:[1,.56,.2],k:6.5,r:11,on:1,kind:'lantern',seed:Math.random()*99,hp:1},o);W.lamps.push(L);return L}
function stepLamps(dt){for(const L of W.lamps){if(L.kind!=='lantern')continue;const w=U.uWind,t=W.time*1.3+L.seed;L.vx+=(-L.px*PH.g/L.len*.6+w[0]*2.2*(1+Math.sin(t))+Math.sin(t*2.3))*dt;L.vz+=(-L.pz*PH.g/L.len*.6+w[1]*2.2*(1+Math.sin(t*.9)))*dt;const d=Math.exp(-.7*dt);L.vx*=d;L.vz*=d;L.px=clamp(L.px+L.vx*dt,-L.len*.9,L.len*.9);L.pz=clamp(L.pz+L.vz*dt,-L.len*.9,L.len*.9)}}
function lampPos(L){if(L.kind!=='lantern')return[L.x,L.y,L.z];const h=Math.sqrt(Math.max(L.len*L.len-L.px*L.px-L.pz*L.pz,.01));return[L.x+L.px,L.y-h,L.z+L.pz]}
function drawLamps(){for(const L of W.lamps){if(!inView(L.x,L.z,L.r))continue;const p=lampPos(L);const fl=L.on?(L.steady?1:.82+.12*Math.sin(W.time*11+L.seed)+.10*Math.sin(W.time*17.3+L.seed*3)):0;
    if(L.kind==='lantern'){const q=qFromY([0,0,0,1],-L.px/L.len,Math.max(.1,(L.y-p[1])/L.len),-L.pz/L.len);const m=[.05,.045,.04];put('slab',p[0],p[1],p[2],q,.13,.02,.13,m,4);put('cone',p[0],p[1]+.27,p[2],q,.17,.09,.17,m,4);put('orb',p[0],p[1]+.12,p[2],q,.085,.11,.085,L.c,9,fl*.95);for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]])put('slab',p[0]+a*.11,p[1]+.11,p[2]+b*.11,q,.012,.12,.012,m,4);
      put('slab',(p[0]+L.x)/2,(p[1]+.3+L.y)/2,(p[2]+L.z)/2,q,.008,Math.max(.02,(L.y-p[1]-.3)/2),.008,m,4)}
    else if(L.kind==='candle'&&L.on){tongue(p[0],p[1]+.06,p[2],.055,.24*fl,L.seed)}
    if(L.on)light(p[0],p[1]+.1,p[2],L.r,L.c,L.k*fl,L.hero)}}

/* ----- fire that spreads through grass ----- */
const fcell=(x,z)=>{const i=Math.floor(x+40),j=Math.floor(z+40);return i<0||j<0||i>79||j>79?-1:j*80+i};
function ignite(x,z,r,t=3,own){for(let i=-Math.ceil(r);i<=r;i++)for(let j=-Math.ceil(r);j<=r;j++){if(i*i+j*j>r*r+.3)continue;const k=fcell(x+i,z+j);if(k<0||sdfAt(x+i,z+j)<-.5)continue;if(deep(x+i,z+j)>.05)continue;const T=Math.max(t,FIRE.fuel[k]>.2?5:0);if(FIRE.t[k]<=0)FIRE.act.add(k);FIRE.t[k]=Math.max(FIRE.t[k],T*rr(.7,1.1));if(own)FIRE.own=own}}
function stepFire(dt){FIRE.tick+=dt;const sp=FIRE.tick>.25;if(sp)FIRE.tick=0;let li=0;for(const k of FIRE.act){const x=(k%80)-39.5,z=Math.floor(k/80)-39.5;FIRE.t[k]-=dt;const near=inView(x,z,2);
    const g=FIRE.g[k]=damp(FIRE.g[k],FIRE.t[k]>.55?1:0,FIRE.t[k]>.55?4:3,dt);
    if(near){if(chance(.4))stHeat(x,z,1.1,dt*3*g);if(chance(dt*.8))fx(4,x+rr(-.5,.5),rr(.7,1.2),z+rr(-.5,.5),{s:rr(.25,.45),gs:.5,vy:rr(1.4,2.6),vx:U.uWind[0]*.9,vz:U.uWind[1]*.9,r:3.2,g:1.05,b:.18,a:.7,l:.18,d:rr(.6,1.0)});if(chance(dt*.9))fx(1,x+rr(-.5,.5),1.9,z+rr(-.5,.5),{s:.55,gs:.9,r:.045,g:.04,b:.04,a:.42,add:0,vy:1.7,vx:U.uWind[0]*1.3,vz:U.uWind[1]*1.3,d:2.1,vr:rr(-.5,.5)});if(chance(dt*3.5))fx(2,x+rr(-.5,.5),rr(.3,1),z+rr(-.5,.5),{s:rr(.009,.016),st:.05,vx:rr(-1,1)+U.uWind[0]*1.6,vy:rr(1.5,4),vz:rr(-1,1)+U.uWind[1]*1.6,dr:.5,r:4.5,g:1.4,b:.2,d:rr(.8,2)});
      if((k*7919)%5===0&&li++<9)light(x,1.1,z,7,[1,.40,.09],(2.5+.5*Math.sin(W.time*9+k)+.35*Math.sin(W.time*15.7+k*2))*g)}
    if(chance(dt*2))stSplat(x+rr(-.4,.4),z+rr(-.4,.4),1.1,0,.75,0,0);
    if(sp&&FIRE.fuel[k]>.2&&FIRE.t[k]<3.8&&chance(.30*(1-W.bio.rain*.55)))for(const d of[1,-1,80,-80]){const n=k+d;if(n>=0&&n<6400&&FIRE.t[n]<=0&&FIRE.fuel[n]>.2&&chance(.5)){FIRE.t[n]=rr(3.5,5.5);FIRE.act.add(n)}}
    if(FIRE.t[k]<=0){FIRE.g[k]=0;FIRE.act.delete(k);FIRE.fuel[k]=0}}}
function drawFire(){for(const k of FIRE.act){const g=FIRE.g[k];if(g<.04)continue;const x=(k%80)-39.5,z=Math.floor(k/80)-39.5;if(!inView(x,z,1))continue;const lush=FIRE.fuel[k]>.2?1:.72;for(let i=0;i<3;i++){const a=((k*37+i*61)%97)/97,b=((k*53+i*29)%89)/89,sw=.55+.9*vnoise(x*.55+G.time*.25,z*.55-G.time*.35);if(i===2&&sw<.9)continue;const px=x+(a-.5)*1.1,pz=z+(b-.5)*1.1;tongue(px,Math.max(groundH(px,pz),PH.liq===0?PH.lvl:-9),pz,(.36+.20*b)*(.6+.4*g),(1.0+1.2*a*a)*sw*g*lush,a*7+b*3,g)}}}
const onFire=(x,z)=>{const k=fcell(x,z);return k>=0&&FIRE.t[k]>0};

/* ---------- arena generation ---------- */
function genArena(biome,type,seed){
  setBiome(biome);const R=new RNG(seed*7919+biome*131+17);W.seed=seed;W.type=type;W.time=0;W.lamps.length=0;WG.statics.length=0;W.hz.length=0;W.vents.length=0;W.anim.length=0;W.exits.length=0;W.gust=0;W.tbolt=rr(4,9);
  PH.bodies.length=0;PH.joints.length=0;FXP.length=0;DROP.length=0;FIRE.t.fill(0);FIRE.g.fill(0);FIRE.fuel.fill(0);FIRE.act.clear();FX.flash=0;
  const boss=type==='boss',small=type==='rest'||type==='shop'||type==='title';const cir=[];
  if(boss)cir.push([0,0,23]);else if(small)cir.push([0,0,13]);else{cir.push([0,0,15+R.r(0,3)]);const a0=R.f()*TAU,n=R.i(2,3);for(let i=0;i<n;i++){const a=a0+i*TAU/n+R.r(-.4,.4);const d=R.r(10,14);cir.push([Math.cos(a)*d*1.25,Math.sin(a)*d*.95,R.r(9,12.5)])}}
  const pond=biome===0?[[R.r(-12,12),R.r(-9,9),R.r(3.5,6)],[R.r(-15,15),R.r(-12,12),R.r(2.5,4)]]:biome===3?[[R.r(-8,8),R.r(-7,7),boss?9:R.r(6,9)]]:[];
  const lava=[];if(biome===2){const n=boss?0:R.i(1,2);for(let i=0;i<n;i++)lava.push({a:R.f()*PI,o:R.r(-9,9)+(i?8:-3),p:R.f()*9,w:R.r(1.5,2.2)});}
  const dais=[];if(biome===1)for(let i=0;i<(boss?5:6);i++)dais.push([R.r(-17,17),R.r(-14,14),R.r(2.2,4.2)]);
  const H=new Float32Array(161*161*4);let mx=0;
  for(let j=0;j<161;j++)for(let i=0;i<161;i++){const x=i/2-40,z=j/2-40;let d=-99;for(const c of cir){const q=c[2]-Math.hypot(x-c[0],z-c[1]);d=d<-90?q:Math.max(d,q)+Math.max(0,2.5-Math.abs(d-q))*.12}
    if(biome!==4&&biome!==1)d+=(fbm(x*.16+seed,z*.16+9,3)-.5)*4.2;if(biome===1)d=Math.min(d+(boss?0:1.5),24-Math.abs(x),20.5-Math.abs(z));
    let h=0;const n=fbm(x*.085+seed*3,z*.085+seed,4)-.5;
    if(biome===0){h=n*1.1+.06;for(const p of pond)h-=.75*Math.exp(-Math.pow(Math.hypot(x-p[0],z-p[1])/p[2],2)*1.6);if(d<1.5)h+=smooth(1.5,-9,d)*2.4}
    else if(biome===1){h=-.36+n*.12;for(const p of dais){const q=Math.max(Math.abs(x-p[0]),Math.abs(z-p[1])*1.2);h=Math.max(h,lerp(-.5,.16,smooth(p[2]+1.1,p[2],q)))}h-=.16*smooth(.62,.75,vnoise(x*.4+seed,z*.4))}
    else if(biome===2){h=n*.2;let lv=9;for(const L of lava){const u=x*Math.cos(L.a)+z*Math.sin(L.a),v=-x*Math.sin(L.a)+z*Math.cos(L.a)-L.o+Math.sin(u*.16+L.p)*3.2;let q=Math.abs(v)-L.w;const br=Math.min(Math.abs(u-6),Math.abs(u+9))-1.9;q=Math.max(q,-br);lv=Math.min(lv,q)}if(boss)lv=Math.min(lv,Math.abs(Math.hypot(x,z)-19)-1.4,9);h-=1.1*smooth(.7,-.5,lv);if(d<-.5)h=lerp(h,-1.1,smooth(-.5,-2,d))}
    else if(biome===3){h=n*1.3+.22;for(const p of pond)h=lerp(h,-.62,smooth(p[2]+2.2,p[2]-1,Math.hypot(x-p[0],z-p[1])+n*3));if(d<1)h+=smooth(1,-8,d)*3}
    else{h=-.03;if(d<0)h=-smooth(0,-1.6,d)*26}
    const k=j*161+i;WG.h[k]=h;WG.s[k]=d;H[k*4]=h;H[k*4+1]=d;H[k*4+2]=0;if(d>mx)mx=d}
  gl.bindTexture(gl.TEXTURE_2D,FIELD.hgt);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,161,161,gl.RGBA,gl.FLOAT,H);U.uHgt=FIELD.hgt;
  clearFields();U.uTr=FIELD.tr[0].t[0];U.uRip=FIELD.rip[0].t[0];U.uFog=FIELD.fog[0].t[0];U.uSplat=FIELD.sp.t[0];
  /* placement with spacing */
  const used=[[0,small?0:0,3.2]];const spot=(m,sp,tries=40)=>{for(let i=0;i<tries;i++){const x=R.r(-30,30),z=R.r(-26,26);if(sdfAt(x,z)<m)continue;if(PH.liq===1&&deep(x,z)>-.2)continue;if(used.every(u=>Math.hypot(u[0]-x,u[1]-z)>u[2]+sp)){used.push([x,z,sp]);return[x,z]}}return null};
  const ring=(step,lo,hi,fn)=>{for(let x=-39;x<39;x+=step)for(let z=-34;z<34;z+=step){const a=x+R.r(-.4,.4)*step,b=z+R.r(-.4,.4)*step,s=sdfAt(a,b);if(s>lo&&s<hi)fn(a,b,s)}};
  const props=(list,n,m=1.5,sp=1.1)=>{for(let i=0;i<n;i++){const p=spot(m,sp);if(p){const k=R.pick(list);addProp(k,p[0],p[1],R.f()*TAU)}}};
  SCENE[biome](R,{spot,ring,props,boss,small,used,cir});
  /* grass */
  const gl_=[],P=biome===0?{n:small?20000:40000,h:[.55,1.15],c:[[.05,.085,.025],[.10,.115,.03],[.17,.125,.04]],f:(x,z,n)=>smooth(.42,.58,n)*(deep(x,z)>-.06?0:1)}:biome===1?{n:5000,h:[.7,1.3],c:[[.03,.085,.05],[.05,.11,.05]],f:(x,z,n)=>n>.62&&deep(x,z)>.1?1:0}:biome===3?{n:0,h:[.5,.95],c:[[.20,.16,.10],[.15,.13,.10]],f:(x,z,n)=>n>.56&&groundH(x,z)>.05?1:0}:biome===4?{n:9000,h:[.5,1.1],c:[[.10,.05,.26],[.04,.14,.30],[.20,.05,.22]],f:(x,z,n)=>n>.58?1:0}:{n:0};
  for(let i=0;i<P.n;i++){const x=R.r(-34,34),z=R.r(-30,30),s=sdfAt(x,z);if(s<(biome===4?.3:-6))continue;const n=fbm(x*.13+seed*2,z*.13+4,3);const f=P.f(x,z,n);if(R.f()>f)continue;const c=R.pick(P.c),k=R.r(.7,1.35);gl_.push([x,z,R.f()*TAU,R.r(P.h[0],P.h[1])*(.7+.5*n),c[0]*k,c[1]*k,c[2]*k,R.f()]);const q=fcell(x,z);if(q>=0&&(biome===0))FIRE.fuel[q]+=.12}
  setGrass(gl_);W.used=used}
const SCENE=[
 /* Rainmoor */
 (R,o)=>{const bark=[.13,.10,.08];
  /* canopies only stand where they cannot hang over the arena; trees you can fight around are bare */
  const clearN=(x,z)=>{for(let k=2;k<=20;k+=2)if(sdfAt(x,z-k)>-1.2)return false;return true};
  const tree=(x,z,inside)=>{const leafy=!inside&&clearN(x,z)&&R.f()<.88,h=inside?R.r(1.7,2.2):R.r(2.5,3.5),w=inside?R.r(.6,.8):R.r(.75,1.05),L=W.bio.leaf,parts=[['trunk',0,h-.15,0,qYaw(R.f()*TAU),w,h,w,vary(bark,R),5,0]];const n=inside?4:5;
    for(let i=0;i<n;i++){const a=i/n*TAU+R.r(-.4,.4),l=inside?R.r(.9,1.5):R.r(1.5,2.3);parts.push(['bough',.1,h*R.r(1.2,1.72),0,qMul([0,0,0,1],qYaw(a),qAxis(0,0,1,R.r(-.1,.3))),l,l,l,vary(bark,R),5,0])}
    if(leafy){const c0=R.pick(L);for(let i=0;i<5;i++){const a=i/5*TAU+R.r(-.4,.4),d=i===4?.1:R.r(.9,1.5),s=R.r(1.15,1.6),c=vary(c0,R,.22),px=Math.cos(a)*d,py=h*2+(i===4?.9:R.r(-.7,.4)),pz=Math.sin(a)*d,q=qYaw(R.f()*TAU);parts.push(['crown',px,py,pz,q,s*.70,s*.64,s*.70,[c[0]*.40,c[1]*.40,c[2]*.40],6,0]);parts.push(['leaf',px,py,pz,q,s,s*.95,s,c,6,0])}}
    const s=addStatic({x,z,r:inside?.45:0,h:4,kind:'tree',parts,fade:inside?1:0,leaf:leafy,hp:inside?70:0,th:h,tw:w});
    if(inside){s.hit=(d,nx,nz)=>hurtStatic(s,d,nx,nz);s.onBreak=fellTree}};
  const low=(x,z)=>{const t=R.f();if(t<.45){const k=R.r(.5,1.1);addStatic({x,z,parts:[[R.pick(['rock','rock2','rock3']),0,k*.15,0,qYaw(R.f()*9),k,k*.7,k,vary([.2,.21,.21],R),3]]})}else if(t<.62)addStatic({x,z,parts:[['stump',0,.2,0,qYaw(R.f()*9),.45,.42,.45,vary(bark,R),5]]});else if(t<.8){const l=[.09,.065,.045],a=R.r(-.25,.25);addStatic({x,z,parts:[['box',-.8,.4,0,null,.07,.55,.07,l,2],['box',.8,.4,0,null,.07,.5,.07,l,2],['slab',0,.62,.05,qAxis(0,0,1,a*.3),1,.06,.03,l,2],['slab',0,.32,.05,qAxis(0,0,1,-a*.4),1,.06,.03,l,2]]})}};
  o.ring(2.6,-9,-.9,(x,z,s)=>{if(!clearN(x,z)&&(sdfAt(x,z-6)>-1||R.f()<.7)){low(x,z);return}if(R.f()<.62)tree(x,z);else low(x,z)});
  const bush=(x,z,s,c)=>{const q=qYaw(R.f()*9);addStatic({x,z,soft:1,parts:[['crown',0,s*.36,0,q,s*.66,s*.50,s*.66,[c[0]*.45,c[1]*.45,c[2]*.45],6],['leafB',0,s*.42,0,q,s,s*.78,s,c,6]]})};
  o.ring(1.5,-1.6,.2,(x,z)=>{const s=R.r(.5,.95);if(R.f()<.5){const c=vary(R.f()<.12?[.16,.06,.025]:[.045,.075,.028],R,.25),k=sdfAt(x,z-3)>.5?.62:1;bush(x,z,s*k,c)}});
  if(!o.small)for(let i=0;i<(o.boss?6:5);i++){const p=o.spot(2.5,2.4);if(p)tree(p[0],p[1],true)}
  for(let i=0;i<5;i++){const p=o.spot(.8,.8);if(p)bush(p[0],p[1],R.r(.4,.62),vary([.055,.085,.03],R,.25))}
  /* a graveyard cluster */
  if(!o.small){const c=o.spot(5,4);if(c)for(let i=0;i<10;i++){const x=c[0]+(i%4-1.5)*1.9+R.r(-.3,.3),z=c[1]+(Math.floor(i/4)-1)*2.3+R.r(-.3,.3);if(sdfAt(x,z)>1)addProp(R.pick(['grave','grave','cross']),x,z,R.r(-.25,.25))}}
  o.props(['pumpkin','pumpkin','barrel','crate','grave'],o.small?3:13);
  const post=(x,z,a)=>{const l=[.10,.07,.05];addStatic({x,z,r:.16,h:3,hp:22,kind:'post',parts:[['box',0,1.35,0,null,.075,1.4,.075,l,2],['box',.32,2.62,0,qAxis(0,0,1,.12),.42,.045,.045,l,2],['box',.2,2.4,0,qAxis(0,0,1,-.8),.22,.03,.03,l,2]].map(p=>{const q=qYaw(a),v=qRot([0,0,0],q,p[1],p[2],p[3]);return[p[0],v[0],v[1],v[2],p[4]?qMul([0,0,0,1],q,p[4]):q,...p.slice(5)]})});const v=qRot([0,0,0],qYaw(a),.68,2.6,0);const L=addLamp(x+v[0],groundH(x,z)+v[1],z+v[2],{hero:1});const S=W.statics[W.statics.length-1];S.hit=(d,nx,nz)=>{L.vx+=nx*5;L.vz+=nz*5;hurtStatic(S,d,nx,nz)};S.onBreak=(s,nx,nz)=>{W.lamps.splice(W.lamps.indexOf(L),1);for(let i=0;i<4;i++){const b=shard('plank',s.x,.5+i*.5,s.z,1.4,l);kick(b,nx*4+rr(-1,1),2,nz*4+rr(-1,1),6)}SFX.brk('plank',s.x,s.z);SFX.brk('shard',s.x,s.z);ignite(s.x+nx,s.z+nz,1.6,5);explode(s.x+nx*.6,.4,s.z+nz*.6,1.6,8,{fire:1,small:1})}};
  if(o.small){post(-5.5,-3.5,-.4);post(6.2,-2.8,2.9);post(-3,5.5,.4)}else for(let i=0;i<6;i++){const p=o.spot(1.6,3.6);if(p)post(p[0],p[1],R.f()*TAU)}
 },
 /* Drowned Nave */
 (R,o)=>{const st=[.34,.33,.28];
  o.ring(1.6,-1.9,-.3,(x,z,s)=>{if(z>8&&R.f()<.5)return;const k=R.r(.8,1.25),h=z>6?R.r(.3,.8):R.r(.8,2.8);addStatic({x,z,parts:[['box',0,h-.4,0,qYaw(R.r(-.1,.1)),k,h,k,vary(st,R),3]],fade:1})});
  /* tall tracery windows along the back wall */
  for(let x=-22;x<=22;x+=5.5){const z=-21.5;addStatic({x,z,parts:[['pillar',2.75,3.6,0,null,.55,4,.55,vary(st,R),3],['box',0,.6,-.3,null,2.4,1,.5,vary(st,R),3],['grave',0,3.7,-.3,null,1.75,2.7,.05,[.10,.38,.42],9,.42],['slab',0,3.6,-.2,null,.07,2.7,.08,st,3],['slab',0,3.4,-.2,null,1.75,.07,.08,st,3],['slab',0,4.6,-.2,null,1.6,.07,.08,st,3],['ring',0,5,-.18,qAxis(1,0,0,1.57),.8,.9,.8,st,3]]});addLamp(x,3.4,z+1.6,{kind:'glow',c:R.pick([[.25,.8,.9],[1,.7,.3],[.3,.6,1]]),k:2.6,r:9,steady:1})}
  const pill=(x,z)=>{const h=R.r(2.4,3.6),c=vary(st,R);const s=addStatic({x,z,r:.75,h:5,hp:85,kind:'pillar',fade:1,parts:[['pillar',0,h-.5,0,qYaw(R.f()*3),.62,h,.62,c,3],['box',0,-.3,0,null,.95,.35,.95,c,3]],ph:h,c});s.hit=(d,nx,nz)=>hurtStatic(s,d*.8,nx,nz);s.onBreak=(s,nx,nz)=>{const n=4;for(let i=0;i<n;i++){const b=addBody({x:s.x,z:s.z,y:s.y+.5+i*h*.45,hx:.58,hy:h*.21,hz:.58,m:80,solid:1,kind:'prop',hp:30,prop:'boulder',c:s.c,mat:3,dens:2.4,hurl:{d:34,own:'env',t:2.2},draw:[['pillar',0,0,0,null,.6,h*.21,.6,s.c,3]]});kick(b,nx*(2+i*1.8),1+i*.4,nz*(2+i*1.8),1.5);b.wx+=nz*(1+i*.6);b.wz-=nx*(1+i*.6)}puff(s.x,1.5,s.z,14,[.3,.3,.27],.9,2.4);SFX.brk('stone',s.x,s.z);shake(.5)}};
  for(let i=0;i<(o.small?3:o.boss?8:7);i++){const p=o.boss?[Math.cos(i/8*TAU)*14,Math.sin(i/8*TAU)*11.5]:o.spot(2.4,2.8);if(p){if(o.boss)o.used.push([p[0],p[1],1.4]);pill(p[0],p[1])}}
  o.props(['pew','pew','pot','pot','statue','crate'],o.small?4:16);
  const cand=(x,z)=>{const m=[.32,.22,.09],y=groundH(x,z);const s=addStatic({x,z,r:.14,h:2,hp:12,kind:'candle',parts:[['cyl',0,.7,0,null,.035,.75,.035,m,4],['cyl',0,.04,0,null,.22,.05,.22,m,4],['slab',0,1.4,0,null,.4,.02,.03,m,4],['slab',0,1.4,0,qYaw(1.57),.4,.02,.03,m,4],...[[0,0],[.36,0],[-.36,0],[0,.36],[0,-.36]].map(([a,b])=>['cyl',a,1.52+(a||b?0:.12),b,null,.032,.1,.032,[.75,.68,.5],15])]});const L=[[0,0],[.36,0],[-.36,0],[0,.36],[0,-.36]].map(([a,b],i)=>addLamp(x+a,y+1.62+(a||b?0:.12),z+b,{kind:'candle',k:i?0:3,r:7.5,c:[1,.62,.26]}));s.hit=(d,nx,nz)=>hurtStatic(s,d,nx,nz);s.onBreak=(s,nx,nz)=>{L.forEach(l=>W.lamps.splice(W.lamps.indexOf(l),1));const b=addBody({x,z,y:y+.8,hx:.3,hy:.75,hz:.3,m:9,kind:'debris',ttl:14,draw:s.parts.map(p=>{const k=p.slice();k[2]-=.75;return k}),dens:3});kick(b,nx*5,2,nz*5,5);SFX.brk('metal',x,z)}};
  for(let i=0;i<(o.small?3:8);i++){const p=o.spot(1.3,2.6);if(p)cand(p[0],p[1])}
 },
 /* Cinderworks */
 (R,o)=>{const ir=[.17,.15,.14],ru=[.22,.12,.07];
  o.ring(2.1,-3.4,-1.0,(x,z,s)=>{if(R.f()<.3)return;const lo=z>5;const t=R.f(),h=lo?R.r(.4,.9):R.r(1,3);if(t<.4)addStatic({x,z,fade:1,parts:[['box',0,h-1.4,0,qYaw(R.r(-.1,.1)),R.r(.7,1.2),h+.6,R.r(.7,1.2),vary(ir,R),12]]});else if(t<.65)addStatic({x,z,fade:1,parts:[['cyl',0,h-1.2,0,null,.5,h+.8,.5,vary(ru,R),12],['ring',0,h-.6,0,null,.52,.9,.52,ir,4],['ring',0,h*.4,0,null,.52,.9,.52,ir,4]]});
    else if(t<.85&&!lo){const g={x,z,y:R.r(1.2,2.6),r:R.r(.9,1.8),sp:R.r(-.8,.8),c:vary(ru,R)};W.anim.push(()=>{const q=qMul([0,0,0,1],qAxis(1,0,0,1.35),qYaw(W.time*g.sp));put('gear',g.x,g.y,g.z,q,g.r,.22,g.r,g.c,12);put('cyl',g.x,g.y,g.z,q,g.r*.2,.4,g.r*.2,ir,4)})}
    else W.vents.push({x,z,t:R.f()*5})});
  /* furnaces that light the place */
  let f=0;o.ring(4.6,-1.4,-.1,(x,z)=>{if(z>7||f>9||R.f()<.35)return;f++;const a=Math.atan2(-x,-z);const pr=[['box',0,1.1,0,null,1,1.4,.8,ir,12],['cone',0,3,0,null,.8,.7,.7,ir,12],['cyl',0,4,0,null,.3,1.1,.3,ru,12],['grave',0,.8,.78,null,.52,.55,.06,[1,.36,.06],9,.8],['slab',0,1.45,.86,null,.62,.07,.05,ru,4],...[-.3,0,.3].map(k=>['slab',k,.75,.86,null,.03,.5,.03,[.03,.03,.03],4])].map(p=>{const q=qYaw(a),v=qRot([0,0,0],q,p[1],p[2],p[3]);return[p[0],v[0],v[1],v[2],p[4]?qMul([0,0,0,1],q,p[4]):q,...p.slice(5)]});addStatic({x,z,r:1,parts:pr,fade:1});addLamp(x+Math.sin(a)*1.5,1,z+Math.cos(a)*1.5,{kind:'glow',c:[1,.38,.08],k:5,r:10,hero:1})});
  for(let i=0;i<(o.small?1:4);i++){const p=o.spot(2.6,2.6);if(p){const s=addStatic({x:p[0],z:p[1],r:.7,h:4,hp:110,kind:'column',fade:1,parts:[['cyl',0,1.7,0,null,.55,1.9,.55,vary(ru,R),12],['ring',0,3.4,0,null,.6,1.3,.6,ir,4],['ring',0,1.6,0,null,.6,1.3,.6,ir,4],['box',0,0,0,null,.85,.25,.85,ir,12]]});s.hit=(d,nx,nz)=>hurtStatic(s,d*.7,nx,nz);s.onBreak=(s,nx,nz)=>{for(let i=0;i<12;i++){const b=shard('metal',s.x,.4+i*.28,s.z,1.6,ru);kick(b,nx*5+rr(-2,2),rr(2,6),nz*5+rr(-2,2),9)}SFX.brk('metal',s.x,s.z);steam(s.x,1,s.z,18);shake(.4)}}}
  /* hanging chains */
  for(let i=0;i<(o.small?3:8);i++){const p=o.spot(1.4,1.8);if(p)W.anim.push((()=>{const r=new Rope(9,4.4,p[0],6.6,p[1]);return dt=>{if(!inView(p[0],p[1],2))return;if(dt){r.step(dt,20,.992);for(const e of actorsNear(p[0],p[1],1.6)){for(let k=4;k<9;k++){const dx=r.p[k*3]-e.x,dz=r.p[k*3+2]-e.z,dy=r.p[k*3+1]-e.y-1,l=Math.hypot(dx,dz);if(l<e.r+.25&&dy<1.4)r.push(k,dx/l*.06,0,dz/l*.06)}}r.relax(4,1);r.pin(0,p[0],6.6,p[1])}
      strand(r.p,9,.045,2,[.13,.12,.12],[.13,.12,.12],0,0,0,2);const e=24;put('horn',r.p[e],r.p[e+1]-.2,r.p[e+2],qEuler(PI,W.time*.2,0),.28,.32,.28,[.15,.14,.14],4)}})())}
  o.props(['drum','drum','steel','cog','drum','crate'],o.small?4:17);
 },
 /* Pale Reach */
 (R,o)=>{const bark=[.12,.10,.10];
  o.ring(2.7,-9,-.8,(x,z,s)=>{const op=sdfAt(x,z-5)>-1.2,t=op?R.r(.5,1):R.f();if(t<.5){const h=R.r(1.6,2.7);const P=[['trunk',0,h-.2,0,qYaw(R.f()*9),.5,h,.5,bark,5]];for(let i=0;i<4;i++){const k=1.5-i*.33;P.push(['needle',0,1.1+i*h*.45,0,qYaw(R.f()*9),k,.75,k,vary([.05,.10,.09],R,.25),6]);P.push(['needle',0,1.35+i*h*.45,0,qYaw(R.f()*9),k*.8,.5,k*.8,[.62,.72,.84],6])}addStatic({x,z,parts:P,fade:1})}
    else{const k=op?R.r(.5,.95):R.r(.9,2.2);addStatic({x,z,fade:op?0:1,parts:t<.75?[[R.pick(['rock','rock2','rock3']),0,k*.35,0,qYaw(R.f()*9),k,k*R.r(.8,1.6),k,vary([.2,.23,.28],R),3]]:[0,1,2].map(i=>['crystal',R.r(-.7,.7),k*.6,R.r(-.7,.7),qEuler(R.r(-.4,.4),R.f()*9,R.r(-.4,.4)),.45,k*1.1,.45,vary([.25,.5,.66],R),8,.03])})}});
  for(let i=0;i<(o.small?2:7);i++){const p=o.spot(2.2,2.4);if(!p)continue;const c=vary([.28,.55,.72],R),n=[0,1,2,3].map(i=>['crystal',R.r(-.35,.35),R.r(.7,1.7),R.r(-.35,.35),qEuler(R.r(-.3,.3),R.f()*9,R.r(-.3,.3)),.42,R.r(1.2,2.1),.42,c,8,.05]);const s=addStatic({x:p[0],z:p[1],r:.8,h:3.5,hp:48,kind:'ice',fade:1,parts:n});s.hit=(d,nx,nz)=>hurtStatic(s,d,nx,nz);s.onBreak=(s,nx,nz)=>{for(let i=0;i<16;i++){const b=shard('ice',s.x+rr(-.4,.4),rr(.3,2.6),s.z+rr(-.4,.4),1.7,c);kick(b,nx*6+rr(-3,3),rr(1,6),nz*6+rr(-3,3),12)}SFX.brk('ice',s.x,s.z);puff(s.x,1.2,s.z,10,[.6,.72,.85],.7,2);for(const e of actorsNear(s.x,s.z,2.4))if(e.st)chill(e,2)};if(R.f()<.5)addLamp(p[0],1.2,p[1],{kind:'glow',c:[.3,.75,1],k:2.2,r:6.5,steady:1})}
  o.props(['iceman','iceman','boulder','crate','barrel','iceman'],o.small?4:14);
  for(let i=0;i<(o.small?2:4);i++){const p=o.spot(1.5,3);if(p){const y=groundH(p[0],p[1]);addStatic({x:p[0],z:p[1],r:.2,parts:[['chunk',0,.05,0,null,.6,.25,.6,[.1,.09,.09],3],['limb',.1,.35,0,qEuler(.4,0,1.2),.07,.5,.07,bark,5],['limb',-.1,.35,.1,qEuler(-.5,1,1.1),.07,.5,.07,bark,5]]});const L=addLamp(p[0],y+.6,p[1],{kind:'fire',c:[1,.5,.16],k:4.5,r:10,hero:1});W.anim.push(dt=>{if(!inView(p[0],p[1],2))return;for(let i=0;i<5;i++){const a=i*1.26;tongue(p[0]+Math.cos(a)*.2*(i?1:0),y+.35,p[1]+Math.sin(a)*.2*(i?1:0),.24,i?.75+.12*(i%3):1.25,i*.37+p[0])}if(dt&&chance(.12))fx(2,p[0]+rr(-.2,.2),y+.8,p[1]+rr(-.2,.2),{s:.013,st:.06,vx:rr(-.5,.5)+U.uWind[0],vy:rr(1.5,3.5),vz:rr(-.5,.5)+U.uWind[1],r:4,g:1.3,b:.2,d:rr(.8,1.8)});if(dt)stHeat(p[0],p[1],1.1,.05)})}}
 },
 /* Orrery */
 (R,o)=>{const go=[.55,.38,.14],ob=[.05,.045,.075];
  for(let i=0;i<46;i++){const a=R.f()*TAU,d=R.r(26,40);const g={x:Math.cos(a)*d,z:Math.sin(a)*d*.85,y:R.r(-6,3),s:R.r(.6,2.6),q:qEuler(R.f()*9,R.f()*9,R.f()*9),w:R.r(-.15,.15),p:R.f()*9,c:vary(ob,R,.4),m:R.pick(['rock','rock2','slab','crystal'])};if(sdfAt(g.x,g.z)>-2.5)continue;W.anim.push(()=>{if(!inView(g.x,g.z,4))return;const q=qMul([0,0,0,1],qYaw(W.time*g.w),g.q);put(g.m,g.x,g.y+Math.sin(W.time*.4+g.p)*.5,g.z,q,g.s,g.s*(g.m==='slab'?.2:1),g.s,g.m==='crystal'?[.3,.18,.7]:g.c,g.m==='crystal'?8:3,g.m==='crystal'?.05:0)})}
  /* the great rings turning beneath and above the edge */
  for(let i=0;i<3;i++){const r=25+i*4;W.anim.push(()=>{const q=qMul([0,0,0,1],qAxis(1,0,0,.12+i*.09+Math.sin(W.time*.1+i)*.08),qYaw(W.time*.05*(i%2?1:-1)));put('hoop',0,-1.8-i*1.6,0,q,r,r,r,[.26,.17,.06],4,.01);const a=W.time*.12*(i%2?1:-1)+i*2,v=qRot([0,0,0],q,Math.cos(a)*r,0,Math.sin(a)*r);const s=1.1+i*.35;put('orb',v[0],-1.8-i*1.6+v[1],v[2],q,s,s,s,[[.55,.20,.06],[.07,.20,.50],[.28,.09,.45]][i],13,.05);light(v[0],1,v[2],12,[[1,.5,.2],[.3,.6,1],[.8,.4,1]][i],5)})}
  for(let i=0;i<(o.small?2:6);i++){const p=o.spot(2.4,3);if(!p)continue;const h=R.r(1.4,2.6);const s=addStatic({x:p[0],z:p[1],r:.75,h:4,hp:95,kind:'pillar',fade:1,ph:h,c:ob,parts:[['pillar',0,h-.2,0,null,.55,h,.55,ob,13],['ring',0,h*1.4,0,null,.62,1,.62,go,4],['ring',0,h*.5,0,null,.62,1,.62,go,4]]});s.hit=(d,nx,nz)=>hurtStatic(s,d*.8,nx,nz);s.onBreak=(s,nx,nz)=>{for(let i=0;i<12;i++){const b=shard('stone',s.x,.3+i*.25,s.z,1.9,[.09,.08,.13]);kick(b,nx*5+rr(-2,2),rr(1,6),nz*5+rr(-2,2),8)}SFX.brk('stone',s.x,s.z);shake(.4)}}
  o.props(['prism','globe','prism','globe','prism'],o.small?4:14);
  for(const b of PH.bodies)if(b.prop==='prism')addLamp(b.x,b.y+.3,b.z,{kind:'glow',c:[.55,.35,1],k:1.8,r:5.5,steady:1,body:b});
  for(let i=0;i<5;i++){const p=o.spot(1.5,3);if(p)addLamp(p[0],1.6,p[1],{kind:'wisp',c:R.pick([[.4,.6,1],[1,.6,.35],[.75,.4,1]]),k:2.6,r:7.5,steady:1})}
 }];
/* a felled tree is one long rigid body that crushes what it lands on */
function fellTree(s,nx,nz){const h=s.th;const parts=s.parts.map(p=>{const k=p.slice();k[2]-=h;return k});const b=addBody({x:s.x,y:s.y+h+.1,z:s.z,hx:.34*s.tw,hy:h,hz:.34*s.tw,m:220,kind:'tree',draw:parts,fr:.8,re:.05,dens:.6,fade:1,adrag:.25,r:.5,ttl:26,hurl:{d:70,own:'env',t:2.6,tree:1}});
  const l=Math.hypot(nx,nz)||1;b.wx=nz/l*1.5;b.wz=-nx/l*1.5;b.vx=nx/l*1.2;b.vz=nz/l*1.2;b.fall=[nx/l,nz/l];addStatic({x:s.x,z:s.z,r:.45,h:.6,parts:[['stump',0,.22,0,null,.42*s.tw,.45,.42*s.tw,[.13,.10,.08],5]]});SFX.brk('plank',s.x,s.z);SFX.creak(s.x,s.z);for(let i=0;i<10;i++){const c=shard('plank',s.x,rr(.3,.8),s.z,rr(.4,.9),[.3,.2,.12]);kick(c,rr(-4,4),rr(2,6),rr(-4,4),14)}}
function steam(x,y,z,n){for(let i=0;i<n;i++)fx(1,x,y,z,{s:rr(.3,.6),gs:1.4,r:.5,g:.48,b:.46,a:.45,add:0,vx:rr(-1.5,1.5),vy:rr(2,5),vz:rr(-1.5,1.5),dr:1.4,d:rr(.8,1.8)})}
function hazard(o){W.hz.push(Object.assign({x:0,z:0,r:1.2,t:3,d:3,own:'p',kind:'acid',tk:0},o))}
function stepWorld(dt){W.time+=dt;W.gust=damp(W.gust,Math.max(0,Math.sin(W.time*.37)*Math.sin(W.time*.23+1)),.7,dt);const w=W.bio.wind,k=1+W.gust*.9;U.uWind=[w[0]*k,w[1]*k];U.uWindO=[U.uWindO[0]+U.uWind[0]*dt,U.uWindO[1]+U.uWind[1]*dt];
  stepLamps(dt);stepFire(dt);for(const s of W.statics)if(s.jolt>0)s.jolt=Math.max(0,s.jolt-dt*2.2);
  for(let i=W.lamps.length-1;i>=0;i--)if(W.lamps[i].body){const b=W.lamps[i].body;if(b.dead)W.lamps.splice(i,1);else{W.lamps[i].x=b.x;W.lamps[i].y=b.y+.3;W.lamps[i].z=b.z}}
  for(const v of W.vents){v.t-=dt;if(v.t<0){v.t=rr(2.5,7);v.on=.9}if(v.on>0){v.on-=dt;if(inView(v.x,v.z,2))steam(v.x,.4,v.z,1)}}
  if(W.b===0){W.tbolt-=dt;if(W.tbolt<0){W.tbolt=rr(9,22);FX.flash=1;W.fl=0;SFX.thunder()}if(FX.flash>0){W.fl=(W.fl||0)+dt;FX.flash=Math.max(0,(W.fl<.07?1:W.fl<.13?.2:W.fl<.2?.8:.8*Math.exp(-(W.fl-.2)*6))-.01)}if(chance(dt*.45)&&W.bio.leaf){leafBit(CAM.tx+rr(-16,16),rr(4,7),CAM.tz+rr(-14,8),pick(W.bio.leaf))}}
  else FX.flash=Math.max(0,FX.flash-dt*4);
  for(let i=W.hz.length-1;i>=0;i--){const h=W.hz[i];h.t-=dt;if(h.t<=0){W.hz.splice(i,1);continue}if(inView(h.x,h.z,2)){const c=h.kind==='acid'?[.35,1.5,.2]:h.kind==='frost'?[.5,1.1,1.8]:h.kind==='gas'?[.35,.8,.12]:[1.5,.1,.1];if(chance(dt*(h.kind==='gas'?14:7)))fx(h.kind==='gas'?1:0,h.x+rr(-1,1)*h.r*.8,groundH(h.x,h.z)+rr(.1,h.kind==='gas'?1.2:.3),h.z+rr(-1,1)*h.r*.8,{s:h.kind==='gas'?rr(.6,1.1):rr(.08,.2),gs:.3,vy:rr(.3,1),r:c[0]*(h.kind==='gas'?.4:1),g:c[1]*(h.kind==='gas'?.4:1),b:c[2]*(h.kind==='gas'?.4:1),a:.5,add:h.kind==='gas'?0:1,d:rr(.6,1.3)});if(h.lit!==0)light(h.x,.5,h.z,h.r*2.2,c,.7)}}
}
function drawWorld(dt){for(const s of W.statics){if(!inView(s.x,s.z,4))continue;const j=s.jolt?Math.sin(s.jolt*30)*s.jolt*.06:0;for(const p of s.parts)put(p[0],s.x+p[1]+j*(p[2]*.3+.3),s.y+p[2],s.z+p[3],p[4]||Q0,p[5],p[6],p[7],p[8],p[9],p[10]||0,s.blood,p[9]===6?s.jolt:0,s.state,s.fade,s.seed)}
  for(const a of W.anim)a(dt);drawLamps();drawFire();drawBodies();drawDrops()}
