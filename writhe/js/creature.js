'use strict';
/* ---------- the player: a knot of worms on planted tendrils ---------- */
const P={on:0,x:0,y:0,z:0,vx:0,vz:0,r:.95,hp:100,aim:0,grab:[],worms:[],legs:[],whips:[],minions:[],spikes:[],blood:0,T:{h:1.4},rage:0,dead:0};
function calcStats(){const sr=STRAIN[P.strain||'writhe'],s=sr.st,g=k=>(META.gene[k]||0);
  S={maxHp:100+(s.maxHp||0)+8*g('vigor')+(P.bonusHp||0),speed:(8.3+(s.speed||0))*(1+.03*g('limbs')),dmg:1+(s.dmg||0)+.04*g('fangs')+(P.bonusDmg||0),atk:1+(s.atk||0),reach:4.7,crit:.05+.05*lv('ocelli'),critM:2,grip:95*(1+(s.grip||0))*(1+.1*g('grip'))*(1+.4*lv('sinew')),throwV:25*(1+.1*g('grip'))*(1+.12*lv('sinew')),thr:1+.1*g('grip')+.18*lv('sinew'),holdN:1+lv('twin'),dashN:1+lv('surge2'),dashCd:1.15*(1-.07*g('reflex')),armor:.06*lv('ichor'),steal:s.steal||0,eat:(1+.15*g('gut'))*(1+.6*lv('glut')),eatR:2.6+.7*lv('glut'),rage:(1+.08*g('pressure'))*(1+.18*lv('rage')),erupt:85*(1+.15*lv('rage')),kb:1,size:1+(s.size||0)};
  if(lv('growth')){S.maxHp+=22*lv('growth');S.dmg+=.05*lv('growth');S.size+=.06*lv('growth')}if(M.titan){S.size+=.35;S.reach+=1}
  S.reach*=1+.1*lv('fibers');if(M.glass){S.dmg+=.75;S.maxHp*=.6}S.maxHp=Math.round(S.maxHp);P.r=.92*S.size;P.sz=S.size}
function spawnPlayer(x,z){Object.assign(P,{on:1,x,z,y:0,py:0,vx:0,vz:0,r:.95,dead:0,grab:[],minions:[],spikes:[],sw:null,swCd:0,combo:0,comboT:0,dash:null,dashN:S.dashN,dashT:0,inv:1,hurtT:0,zip:null,gFire:null,bl:3,eatC:P.eatC||0,adr:0,static:0,stormT:3,galv:0,decoy:null,sing:null,tide:0,mawT:0,aim:-PI/2,rise:0,orb:[]});
  const sr=STRAIN[P.strain||'writhe'];P.c1=sr.c1;P.c2=sr.c2;P.eyeC=sr.eye;const n=GX.low?30:46;P.worms=[];for(let i=0;i<n;i++){P.worms.push({r:new Rope(12,rr(2.2,3.6),x,.6,z),a:rr(0,TAU),e:rr(-.2,1),sa:rr(.5,1.7)*(chance(.5)?1:-1),se:rr(.4,1.2),p:rr(0,9),rad:rr(.085,.165),c:rr(.6,1.35),out:i<11})}
  P.legs=[];for(let i=0;i<11;i++){const a=i/11*TAU+.2;P.legs.push({a,fx:x+Math.cos(a)*2,fz:z+Math.sin(a)*2,ox:0,oz:0,t:1,pts:new Float32Array(30),rad:rr(.06,.165),w:rr(0,9)})}
  P.whips=[];for(let i=0;i<5;i++)P.whips.push({r:new Rope(14,5,x,.7,z),on:0,rad:.15})}
const sizeOf=()=>P.sz||1;
function healP(v,quiet){if(P.dead)return;const b=P.hp;P.hp=Math.min(S.maxHp,P.hp+v);if(!quiet&&P.hp-b>1)num(P.x,2.4,P.z,P.hp-b,'#7dff9a',.9)}
function addRage(v){const f=P.rage<100;P.rage=Math.min(100,P.rage+v*S.rage);if(f&&P.rage>=100){SFX.ready();tip('erupt')}}
function hurtP(d,x,z,o={}){if(P.dead||P.inv>0||G.god||G.state!=='play')return;if(P.dash&&!o.soft)return;d*=(1-S.armor)*(1+.06*(G.dread||0));if(o.soft){P.softT=P.softT||0;if(P.softT>0)return;P.softT=.45;d*=.45}
  P.hp-=d;G.lastHit=null;P.inv=o.soft?0:.55;P.flash=1;FX.hurt=Math.min(1,.45+d/40);FX.ca=.008;if(P.hp<S.maxHp*.5)G.hitLow=1;const dx=P.x-x,dz=P.z-z,l=Math.hypot(dx,dz)||1;if(!o.soft){P.vx+=dx/l*9*(1-S.armor);P.vz+=dz/l*9*(1-S.armor);shake(Math.min(.5,.18+d*.013));hitstop(.05);gore(P.x-dx/l*.6,.9,P.z-dz/l*.6,dx/l,dz/l,1.3,P.T);kickCam(dx/l,dz/l,.5);rumble(.7,160)}
  SFX.hurt();num(P.x,2.2,P.z,d,'#ff6a5e',1.1);
  if(lv('hide')&&!o.soft){const L=lv('hide');SFX.spike(P.x,P.z);for(let i=0;i<12;i++){const a=i/12*TAU;fx(2,P.x+Math.cos(a)*1.4,.7,P.z+Math.sin(a)*1.4,{s:.07,st:.08,vx:Math.cos(a)*18,vy:1,vz:Math.sin(a)*18,r:2,g:1.4,b:1,d:.2,dr:6})}for(const e of foesNear(P.x,P.z,P.r+2.2))hurt(e,18+14*L,{src:'hide',nx:e.x-P.x,nz:e.z-P.z,kb:9})}
  if(P.hp<=0){if(P.lives>0||(M.heart&&!P.heartUsed)){if(P.lives>0)P.lives--;else P.heartUsed=1;P.hp=S.maxHp*.5;P.inv=2;G.slow=.25;erupt(1);toast('You refuse to die')}else die()}}
function die(){P.dead=1;P.hp=0;dropAll();G.slow=.2;shake(.8);SFX.die();for(let k=0;k<4;k++)gore(P.x,1,P.z,Math.cos(k*1.6),Math.sin(k*1.6),4,P.T,3);for(const w of P.worms)w.free=1;later(.9,()=>endRun(false))}

/* ---------- verbs ---------- */
function startLash(){if(P.sw||P.swCd>0||P.dead||P.dash)return;const kind=M.titan?2:P.comboT>0?P.combo:0;const sp=S.atk*(1+(lv('adrenal')?(.03+.01*lv('adrenal'))*(P.adr||0):0));const reach=S.reach*(kind===2?1.18:1)*(P.sz*.5+.5);
  P.sw={t:0,dur:(kind===2?.34:.25)/sp,kind,hit:new Set(),pa:null,reach,sp,front:P.aim};P.combo=(kind+1)%3;P.comboT=.75;SFX.whoosh(kind===2);const w=kind===2?6:3.5;P.vx+=Math.cos(P.aim)*w;P.vz+=Math.sin(P.aim)*w;
  const n=3+Math.min(2,lv('split'));P.whips.forEach((h,i)=>{h.on=i<n?1:0;h.dl=i*.05;h.r.seg=reach/13*1.06})}
function lashHit(e,tip,o={}){const k=P.sw?P.sw.kind:0;let d=(k===2?21:13)*(o.k||1);const nx=o.nx,nz=o.nz;if(tip){d*=1.25+(lv('fibers')?.2+.15*lv('fibers'):0);}
  d*=1+.4*lv('split');const r=hurt(e,d,{src:'lash',nx,nz,kb:k===2?11:tip?7.5:5.5,up:k===2?4:0,crit:tip?.05:0});SFX.hit(e.T.gore,e.x,e.z,tip);if(tip)SFX.crack(e.x,e.z);
  hitstop(k===2?.055:tip?.045:.03);shake(k===2?.16:.07);kickCam(nx,nz,k===2?.35:.14);rumble(k===2?.6:.25,70);addRage(.5);
  if(e.dead)return r;if(lv('cinder'))burn(e,6+4*lv('cinder'),3);if(lv('rime'))chill(e,1);if(lv('gastric'))rot(e,1);if(lv('hooks'))bleed(e,10+7*lv('hooks'));
  return r}
function sweep(a0,a1,sw,front){const lo=Math.min(a0,a1)-.12,hi=Math.max(a0,a1)+.12,mid=(lo+hi)/2,hw=(hi-lo)/2;const inArc=(x,z,r)=>{const dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz);if(d-r>sw.reach)return 0;if(d<P.r+.2)return 1;return Math.abs(angDiff(Math.atan2(dz,dx),mid))<hw+Math.atan2(r,d)?d:0};
  for(const e of EN){if(e.dead||e.under||e.friend||sw.hit.has(e)||e.grabbed||e.y>3.2)continue;const d=inArc(e.x,e.z,e.r);if(!d)continue;sw.hit.add(e);const l=Math.hypot(e.x-P.x,e.z-P.z)||1;const s=Math.sign(a1-a0)*.6;const nx=(e.x-P.x)/l,nz=(e.z-P.z)/l;lashHit(e,l>sw.reach*.68,{nx:nx-nz*s,nz:nz+nx*s});sw.any=1;
    if(!sw.galv&&lv('galvanic')){sw.galv=1;P.galv++;if(P.galv>=Math.max(2,5-lv('galvanic'))){P.galv=0;arc(P.x,1,P.z,1+lv('galvanic'),10+6*lv('galvanic'))}}
    if(P.static>=1&&lv('static')){P.static=0;arc(P.x,1,P.z,3,24+16*lv('static'));shockwave(P.x,1,P.z,1,.5)}}
  for(const b of PH.bodies.slice()){if(b.held||b.dead||sw.hit.has(b)||b.kind==='tree')continue;if(b.y>2.4||!inArc(b.x,b.z,b.r))continue;sw.hit.add(b);const l=Math.hypot(b.x-P.x,b.z-P.z)||1,nx=(b.x-P.x)/l,nz=(b.z-P.z)/l;const k=110/Math.max(b.m,6);kick(b,nx*clamp(k,.8,9),clamp(k*.6,.3,5),nz*clamp(k,.8,9),clamp(k,1,10));if(b.hp>0){hurtBody(b,16*S.dmg,nx,nz);SFX.hitmat(b.mat===3||b.mat===13?'stone':b.mat===12?'metal':b.mat===8?'ice':'wood',b.x,b.z,.6);hitstop(.02);if(b.dead&&lv('shrapnel'))shrap(b,nx,nz)}}
  for(const s of W.statics.slice()){if(!s.r||sw.hit.has(s)||!inArc(s.x,s.z,s.r))continue;sw.hit.add(s);if(s.hit){const l=Math.hypot(s.x-P.x,s.z-P.z)||1;s.hit(15*S.dmg*(sw.kind===2?1.6:1),(s.x-P.x)/l,(s.z-P.z)/l);SFX.hitmat(s.leaf||s.kind==='tree'||s.kind==='post'?'wood':s.kind==='ice'?'ice':'stone',s.x,s.z,.7);shake(.06);puff(s.x-(s.x-P.x)/l*s.r,1,s.z-(s.z-P.z)/l*s.r,3,[.3,.28,.24],.25,1.5)}}
  /* the lash mows grass, whips water and tears the fog open */
  const a=a1,m=sw.reach;for(let q=1.6;q<m;q+=.85){const x=P.x+Math.cos(a)*q,z=P.z+Math.sin(a)*q;stTr(x,z,.75,0,-Math.sin(a)*Math.sign(a1-a0)*1.1,Math.cos(a)*Math.sign(a1-a0)*1.1,.35);stCut(x,z,.55,.8);if(deep(x,z)>0&&chance(.35))splash(x,z,.35);else if(W.b===0&&FIRE.fuel[fcell(x,z)]>.3&&chance(.6))fx(7,x,.4,z,{s:.05,r:.12,g:.2,b:.05,add:0,gr:5,dr:1.4,vx:rr(-2,2)-Math.sin(a)*3,vy:rr(1,4),vz:rr(-2,2)+Math.cos(a)*3,vr:rr(-9,9),d:rr(.6,1.2)});else if(W.b===3&&chance(.5))fx(1,x,.3,z,{s:.25,gs:1,r:.8,g:.9,b:1,a:.35,add:0,vy:rr(.5,1.6),d:.7})}
  stFog(P.x+Math.cos(a)*m*.6,P.z+Math.sin(a)*m*.6,m*.6,2,-Math.sin(a)*Math.sign(a1-a0)*9,Math.cos(a)*Math.sign(a1-a0)*9,-.12)}
function shrap(b,nx,nz){const L=lv('shrapnel');for(let i=0;i<3+L;i++){const a=Math.atan2(nz,nx)+rr(-.9,.9);const s=shard(PROP[b.prop]?PROP[b.prop].frag:'stone',b.x,b.y+.3,b.z,1.2,b.c||[.3,.3,.3]);s.vx=Math.cos(a)*rr(16,24);s.vz=Math.sin(a)*rr(16,24);s.vy=rr(1,3);s.hurl={d:(7+4*L)/.7*S.dmg,own:'shard',t:.8,fresh:1}}}
onPropBroken=b=>{if(lv('shrapnel')&&!b.byLash&&Math.hypot(b.x-P.x,b.z-P.z)<12)shrap(b,rr(-1,1),rr(-1,1))};
var onPropBroken;
function slam(){const sw=P.sw,x=P.x+Math.cos(P.aim)*sw.reach*.72,z=P.z+Math.sin(P.aim)*sw.reach*.72;SFX.slam(x,z);shake(.24);fx(3,x,.08,z,{s:.5,gs:9,r:.7,g:.6,b:.5,d:.28});puff(x,.2,z,7,W.b===3?[.75,.85,1]:[.24,.22,.2],.55,3);stTr(x,z,2.3,1.3,0,0,1);stCut(x,z,1.7,.95);stFog(x,z,3.6,16,0,0,-1);if(deep(x,z)>0)splash(x,z,1.5);else stRip(x,z,1.4,-.6);blast(x,-.2,z,2.7,5,.9);
  for(const e of foesNear(x,z,1.9))if(!sw.hit.has(e)&&!e.grabbed){sw.hit.add(e);const l=Math.hypot(e.x-P.x,e.z-P.z)||1;lashHit(e,0,{nx:(e.x-P.x)/l,nz:(e.z-P.z)/l})}
  if(P.static>=1&&lv('static')){P.static=0;arc(x,.6,z,3,24+16*lv('static'))}
  const L=lv('fault');if(L)fault(P.x,P.z,Math.cos(P.aim),Math.sin(P.aim),5+L*1.2,14+10*L)}
function fault(x,z,dx,dz,n,d){let i=1;const hit=new Set();const go=()=>{const px=x+dx*(2+i*1.35),pz=z+dz*(2+i*1.35);if(sdfAt(px,pz)<0)return;SFX.crackle(px,pz);stSplat(px,pz,1.3,0,.8,0,0,1);puff(px,.2,pz,3,W.b===3?[.75,.85,1]:[.26,.23,.2],.5,2);shake(.06);stRip(px,pz,1,-.5);stTr(px,pz,1.6,1.1,0,0,.9);blast(px,-.3,pz,1.8,5,1);for(let k=0;k<2;k++){const c=shard('stone',px+rr(-.6,.6),.2,pz+rr(-.6,.6),rr(.6,1.1),W.b===3?[.6,.7,.85]:[.2,.18,.16]);c.ttl=3;kick(c,rr(-2,2),rr(5,9),rr(-2,2),12)}
    for(const e of foesNear(px,pz,1.5))if(!hit.has(e)){hit.add(e);hurt(e,d,{src:'fault',nx:dx,nz:dz,kb:5,up:9})}if(++i<n)later(.045,go)};go()}

/* grasp: hook an enemy or object on elastic sinew, swing it, hurl it */
function graspStart(){if(P.dead)return;if(P.grab.length>=S.holdN){return}
  const ax=Math.cos(P.aim),az=Math.sin(P.aim),R=10.5*(1+.05*lv('fibers'));let best=null,bs=1e9;const cd=INP.src==='kb'?Math.hypot(P.ax-P.x,P.az-P.z):0;
  const see=(o,r,pen)=>{const dx=o.x-P.x,dz=o.z-P.z,d=Math.hypot(dx,dz);if(d-r>R)return;const c=(dx*ax+dz*az)/(d||1);if(c<.72&&d>P.r+r+.8)return;let s=d*(1.9-c)+pen;if(cd)s=Math.hypot(o.x-P.ax,o.z-P.az)*1.6+d*.3+pen;if(s<bs){bs=s;best=o}};
  for(const e of EN)if(!e.dead&&!e.under&&!e.grabbed&&!e.friend&&!e.T.nograb)see(e,e.r,e.m>S.grip?1.5:0);for(const b of PH.bodies)if((b.solid||b.kind==='tree'||(b.m>4&&b.kind!=='gib'))&&!b.held&&!b.dead)see(b,b.r,b.kind==='prop'?1.4:3);
  SFX.reach();P.mawT=.3;if(!best){P.miss={t:0,x:P.x+ax*R*.8,z:P.z+az*R*.8};return}
  const heavy=best.m>S.grip||(best.T&&best.T.boss);const g={o:best,isE:!!best.T,t:0,phase:'reach',heavy,x:P.x,y:.8,z:P.z,sd:rr(0,9),rope:new Rope(14,3,P.x,.8,P.z)};P.grab.push(g)}
function graspEnd(){for(let i=P.grab.length-1;i>=0;i--){const g=P.grab[i];if(g.phase==='hold')hurl(g);else if(g.phase==='reach')g.cancel=1;else if(g.phase==='zip')P.grab.splice(i,1)}}
function dropGrab(o){const i=P.grab.findIndex(g=>g.o===o);if(i>=0){P.grab.splice(i,1)}o.grabbed=0;o.held=null}
function dropAll(){while(P.grab.length){dropGrab(P.grab[0].o)}}
function hurl(g){const o=g.o;dropGrab(o);const ax=Math.cos(P.aim),az=Math.sin(P.aim);const v=S.throwV*clamp(Math.pow(45/o.m,.32),.62,1.3);const fvx=ax*v+o.vx*.25,fvz=az*v+o.vz*.25;P.throwId=1;P.tk=0;SFX.hurl(o.m);kickCam(-ax,-az,.4);shake(.12);P.vx-=ax*4;P.vz-=az*4;STATS.hurl=(STATS.hurl||0)+1;rumble(.5,90);
  if(g.isE){o.vx=fvx;o.vz=fvz;o.vy=3.4;tumble(o,ax,az,16);o.thrown={t:1.5,set:new Set([o])};if(lv('cargo'))o.cargo=1;o.rico=0}
  else{o.sleep=0;o.vx=fvx;o.vz=fvz;o.vy=2.6;o.wx+=az*9;o.wz-=ax*9;o.hurl={own:'p',t:1.8,fresh:1};o.boomed=0;o.rico=0}
  stFog(P.x+ax*3,P.z+az*3,3,0,ax*16,az*16,-.5)}
/* tear apart whatever is held */
function rend(){const g=P.grab.find(g=>g.phase==='hold');if(!g||P.swCd>0)return false;P.swCd=.38;const o=g.o;SFX.tear(o.x,o.z);shake(.25);hitstop(.07);rumble(.8,120);
  if(g.isE){const d=(42+o.mhp*.12);hurt(o,d,{src:'rend',nx:rr(-1,1),nz:rr(-1,1),kb:0,mode:'gib',crit:.15});if(o.dead){healP(4*S.eat);addRage(4);num(o.x,2.6,o.z,4*S.eat,'#7dff9a',.8)}else gore(o.x,o.y+1,o.z,rr(-1,1),rr(-1,1),2.5,o.T,3)}
  else{dropGrab(o);if(o.hp>0)hurtBody(o,999,Math.cos(P.aim)*2,Math.sin(P.aim)*2);else hurl({o})}return true}
function startDash(){if(P.dead||P.dash||P.dashN<1)return;let dx=P.mx||0,dz=P.mz||0;if(Math.hypot(dx,dz)<.25){dx=Math.cos(P.aim);dz=Math.sin(P.aim)}const l=Math.hypot(dx,dz);P.dashN--;P.surged=.3;P.dash={t:0,dx:dx/l,dz:dz/l,hit:new Set(),sx:P.x,sz:P.z,d:.18};P.inv=Math.max(P.inv,.26);P.sw=null;SFX.dash();
  stFog(P.x,P.z,2.5,3,dx/l*22,dz/l*22,-.7);if(deep(P.x,P.z)>0)splash(P.x,P.z,1);if(lv('slough')){P.decoy={x:P.x,z:P.z,t:1.6,r:1};}}
function endDash(){const d=P.dash;P.dash=null;P.vx=d.dx*10;P.vz=d.dz*10;if(lv('thunder')){const L=lv('thunder');SFX.strike(P.x,P.z);fx(3,P.x,.1,P.z,{s:.5,gs:14,r:1.4,g:1.1,b:3,d:.28});flash(P.x,1.2,P.z,9,[.6,.5,1],9,.25);shockwave(P.x,.8,P.z,1,.7);stFog(P.x,P.z,4,16,0,0,-1);for(const e of foesNear(P.x,P.z,3.4)){const l=Math.hypot(e.x-P.x,e.z-P.z)||1;hurt(e,(12+9*L)*(isWet(e)?1.4:1),{src:'thunder',el:'volt',nx:(e.x-P.x)/l,nz:(e.z-P.z)/l,kb:10,up:4});bolt(P.x,1,P.z,e.x,e.y+1,e.z)}}
  if(M.singular)P.sing={x:P.x,z:P.z,t:1.1}}
/* eruption: roots burst out of the ground in rings */
function erupt(free){if(!free){if(P.rage<100||P.dead)return;P.rage=0}SFX.erupt();shake(.6);hitstop(.09);FX.ca=.012;shockwave(P.x,.6,P.z,1,1.2,.6);stFog(P.x,P.z,9,34,0,0,-3);P.inv=Math.max(P.inv,1.1);flash(P.x,1.4,P.z,16,[P.c2[0],P.c2[1]*.6,P.c2[2]*.6],9,.7,1);rumble(1,320);blast(P.x,0,P.z,7,9);
  for(let r=0;r<3;r++){const n=[7,11,15][r];for(let i=0;i<n;i++){const a=i/n*TAU+r*.4+rr(-.1,.1),q=2.3+r*2.3+rr(-.4,.4);later(.05+r*.12+rr(0,.05),()=>{const x=P.x+Math.cos(a)*q,z=P.z+Math.sin(a)*q;if(sdfAt(x,z)<-1)return;const h=rr(2.2,3.6);P.spikes.push({x,z,a,t:0,h,rad:rr(.22,.36),lx:Math.cos(a)*rr(.3,1),lz:Math.sin(a)*rr(.3,1),d:rr(.75,1)});stSplat(x,z,.8,.3,.6,0,0,1);stTr(x,z,1.3,1.2,0,0,1);stRip(x,z,1,-.7);puff(x,.2,z,2,W.b===3?[.75,.85,1]:[.24,.21,.19],.5,2);if(chance(.5)){const c=shard('stone',x,.2,z,rr(.6,1.1),[.2,.18,.16]);c.ttl=3;kick(c,rr(-3,3),rr(5,10),rr(-3,3),12)}
    for(const e of foesNear(x,z,1.35)){if(e.erT>G.time)continue;e.erT=G.time+.28;const l=Math.hypot(e.x-P.x,e.z-P.z)||1;hurt(e,S.erupt/S.dmg*(1+(S.dmg-1)*.8),{src:'erupt',nx:(e.x-P.x)/l,nz:(e.z-P.z)/l,kb:7,up:13,mode:'gib'})}})}}}
function hatch(x,z){if(P.minions.length>=(M.queen?16:4+lv('brood')))return;P.minions.push({x,z,y:.3,vx:rr(-2,2),vz:rr(-2,2),vy:5,t:0,life:M.queen?14:20,r:new Rope(7,.9,x,.4,z),cd:.4,ph:rr(0,9)});SFX.squelch(x,z)}

/* ---------- per-tick update ---------- */
function updPlayer(dt){P.softT=Math.max(0,(P.softT||0)-dt);
  if(P.dead){for(const w of P.worms){w.r.step(dt,18,.98);w.r.relax(3);w.r.ground(w.rad*.8)}return}
  P.inv=Math.max(0,P.inv-dt);P.surged=Math.max(0,(P.surged||0)-dt);P.flash=Math.max(0,(P.flash||0)-dt*5);P.swCd=Math.max(0,P.swCd-dt);P.comboT-=dt;P.mawT=Math.max(0,P.mawT-dt);P.tide=Math.max(0,P.tide-dt);P.blood=Math.max(0,P.blood-dt*(deep(P.x,P.z)>.1?.25:.03));
  if(P.adrT>0){P.adrT-=dt;if(P.adrT<=0)P.adr=0}if(P.dashN<S.dashN){P.dashT+=dt;if(P.dashT>S.dashCd){P.dashT=0;P.dashN++}}else P.dashT=0;
  const I=INP;P.mx=I.mx;P.mz=I.mz;if(I.aimOn){const t=Math.atan2(I.az,I.ax);P.aim=t}P.ax=P.x+I.ax;P.az=P.z+I.az;
  if(I.lash)P.grab.some(g=>g.phase==='hold')?(I.lashHit&&rend()):startLash();if(I.graspHit)graspStart();if(I.graspUp)graspEnd();if(I.dashHit)startDash();if(I.eruptHit)erupt();
  const wade=PH.liq===0?1-.22*sat(deep(P.x,P.z)/.4):1,held=P.grab.reduce((s,g)=>s+(g.phase==='hold'?g.o.m:0),0),slow=1/(1+held/520);
  if(P.dash){const d=P.dash;d.t+=dt;const v=31*(d.t<.13?1:.7);P.vx=d.dx*v;P.vz=d.dz*v;P.dstep=(P.dstep||0)+dt;if(P.dstep>.03){P.dstep=0;if(lv('magma')){ignite(P.x,P.z,.9,1.5+.6*lv('magma'));hazard({x:P.x,z:P.z,r:1.1,t:1.5+.6*lv('magma'),d:14+7*lv('magma'),kind:'fire',lit:0})}if(lv('glacial')){hazard({x:P.x,z:P.z,r:1.5,t:3,kind:'frost',lit:0});stSplat(P.x,P.z,1.5,0,0,1,0)}}
    const L=lv('ram');for(const e of foesNear(P.x,P.z,P.r*.7))if(!d.hit.has(e)&&!e.grabbed){d.hit.add(e);const s=((e.x-P.x)*-d.dz+(e.z-P.z)*d.dx)>0?1:-1;hurt(e,L?14+10*L:5,{src:'ram',nx:d.dx-d.dz*s*.5,nz:d.dz+d.dx*s*.5,kb:L?13:7,up:L?5:0});if(L){SFX.thud(e.x,e.z,1);shake(.15);hitstop(.03)}}
    if(d.t>=d.d)endDash()}
  else if(P.grab.some(g=>g.phase==='zip')){const g=P.grab.find(g=>g.phase==='zip');const dx=g.o.x-P.x,dz=g.o.z-P.z,l=Math.hypot(dx,dz)||1,or=g.o.r||1;P.vx=damp(P.vx,dx/l*27,14,dt);P.vz=damp(P.vz,dz/l*27,14,dt);P.inv=Math.max(P.inv,.05);if(l<P.r+or+.55||g.t>.8){P.grab.splice(P.grab.indexOf(g),1);if(g.isE){hurt(g.o,16,{src:'zip',nx:dx/l,nz:dz/l,kb:6});SFX.thud(P.x,P.z,1);shake(.2)}else if(g.o.hp>0)hurtBody(g.o,18,dx/l,dz/l);P.vx*=.25;P.vz*=.25}}
  else{const sp=S.speed*wade*slow*(P.sw?.72:1);const ice=PH.liq===2&&groundH(P.x,P.z)<PH.lvl;P.vx=damp(P.vx,I.mx*sp,ice?2.6:11,dt);P.vz=damp(P.vz,I.mz*sp,ice?2.6:11,dt)}
  const ox=P.x,oz=P.z;P.x+=P.vx*dt;P.z+=P.vz*dt;collide(P,P.r*.78,dt);
  const gy=Math.max(groundH(P.x,P.z),PH.liq===2||PH.liq===3?PH.lvl:-9);P.y=damp(P.y,gy,14,dt);
  const sp=Math.hypot(P.vx,P.vz);
  /* the body pushes through everything around it */
  stTr(P.x,P.z,P.r*1.55,.9,P.vx*.05,P.vz*.05,1);if(sp>.8){stFog(P.x,P.z,P.r*2.2,3.2,P.vx*.55,P.vz*.55,-.10);if(deep(P.x,P.z)>0){stRip(P.x+P.vx*.06,P.z+P.vz*.06,P.r,-.045*Math.min(sp,14)*.5);if(chance(dt*sp*1.1))splash(P.x+rr(-1,1),P.z+rr(-1,1),.35)}else if(PH.liq===3)stRip(P.x,P.z,P.r,-.012*sp);if(W.b===3&&chance(dt*sp*1.6))fx(1,P.x+rr(-1,1),.35,P.z+rr(-1,1),{s:.2,gs:.7,r:.8,g:.9,b:1,a:.3,add:0,vx:P.vx*.3,vy:rr(.5,1.4),vz:P.vz*.3,d:.6})}
  if(P.blood>.25&&chance(dt*sp*P.blood*.5))stSplat(P.x+rr(-.8,.8),P.z+rr(-.8,.8),rr(.3,.6),.75,0,0,0,1);
  for(const b of PH.bodies){if(b.held)continue;const dx=b.x-P.x,dz=b.z-P.z,R=P.r*.85+b.r;if(b.y>2.2||dx*dx+dz*dz>R*R)continue;const l=Math.hypot(dx,dz)||.1,nx=dx/l,nz=dz/l;if(b.solid&&!P.dash){const im=1/140+b.im,p=(R-l)/im;P.x-=nx*p/140;P.z-=nz*p/140;b.x+=nx*p*b.im*.6;b.z+=nz*p*b.im*.6;const vr=P.vx*nx+P.vz*nz;if(vr>1){impulse(b,nx*vr*b.m*.35,0,nz*vr*b.m*.35)}}else if(b.solid){const v=Math.min(14,31*Math.pow(18/b.m,.5));kick(b,nx*v,2.5,nz*v,6);if(b.hp>0)hurtBody(b,20*S.dmg,P.dash.dx,P.dash.dz)}else if(!b.food||b.age<.4){const v=sp*.7+1;if(b.kind==='tree')continue;b.sleep=0;const k=Math.min(1,14/b.m);b.vx+=(nx*v-b.vx)*.4*k;b.vz+=(nz*v-b.vz)*.4*k;b.vy+=rr(0,.8)*k}}
  if(onFire(P.x,P.z)){if(lv('pyro'))healP(2*lv('pyro')*dt,1);else hurtP(9,P.x,P.z,{soft:1})}
  if(PH.liq===1&&deep(P.x,P.z)>.12&&!P.dash&&!P.grab.some(g=>g.phase==='zip')){hurtP(13,P.x+rr(-1,1),P.z+rr(-1,1));if(chance(.3))fx(4,P.x+rr(-.8,.8),.2,P.z+rr(-.8,.8),{s:.5,vy:2,r:3,g:1,b:.2,d:.4})}
  if(lv('static')&&sp>2)P.static=Math.min(1,(P.static||0)+dt*sp*.05);if(P.static>=1&&chance(dt*8))bolt(P.x+rr(-1,1),rr(.4,1.5),P.z+rr(-1,1),P.x+rr(-1.4,1.4),rr(.2,1.7),P.z+rr(-1.4,1.4),[1.6,1.4,3.5],.04);
  if(lv('storm')&&EN.length){P.stormT-=dt*(W.bio.rain?2:1)*(M.living&&sp>2?3:1);if(P.stormT<=0){P.stormT=5-.6*lv('storm');const e=pick(foesNear(P.x,P.z,13));if(e)skyBolt(e.x,e.z,26+14*lv('storm'),'p')}}
  updLash(dt);updGrab(dt);updBody(dt,sp);updMinions(dt);updOrbit(dt);
  for(let i=P.spikes.length-1;i>=0;i--){const s=P.spikes[i];s.t+=dt;if(s.t>s.d)P.spikes.splice(i,1)}
  if(P.decoy){P.decoy.t-=dt;if(P.decoy.t<=0){const L=lv('slough');explode(P.decoy.x,.7,P.decoy.z,2.9,16+12*L,{own:'p',src:'husk',c:[2,.35,.35]});gore(P.decoy.x,.8,P.decoy.z,0,1,3,P.T,6.2);P.decoy=null}}
  if(P.sing){const s=P.sing;s.t-=dt;for(const e of foesNear(s.x,s.z,7)){const dx=s.x-e.x,dz=s.z-e.z,l=Math.hypot(dx,dz)||1,k=30*dt*(e.T.boss?.05:1);e.vx+=dx/l*k*2;e.vz+=dz/l*k*2}for(const b of PH.bodies)if(!b.held&&b.m<60){const dx=s.x-b.x,dz=s.z-b.z,l=Math.hypot(dx,dz);if(l<7)impulse(b,dx/l*b.m*34*dt,b.m*22*dt,dz/l*b.m*34*dt)}stFog(s.x,s.z,6,-9,0,0,0);stTr(s.x,s.z,4,-1.2,0,0,.4);light(s.x,1.2,s.z,8,[.6,.3,1],5);if(chance(.7)){const a=rr(0,TAU);fx(2,s.x+Math.cos(a)*4,1.2+rr(-.6,.6),s.z+Math.sin(a)*4,{s:.03,st:.09,vx:-Math.cos(a)*14-Math.sin(a)*6,vz:-Math.sin(a)*14+Math.cos(a)*6,r:2,g:1,b:4,d:.26})}
    if(s.t<=0){P.sing=null;explode(s.x,1,s.z,3.6,40,{own:'p',src:'sing',c:[1.2,.6,2.6]})}}
  /* eat loose flesh */
  for(const b of PH.bodies){if(!b.food||b.held||b.age<.55||b.dead)continue;const dx=P.x-b.x,dz=P.z-b.z,l=Math.hypot(dx,dz);const R=(b.eaten?7:S.eatR)*P.sz;if(l<R){b.sleep=0;b.ttl+=dt;b.eaten=1;const k=30*(1-l/R)+12;b.vx=damp(b.vx,dx/l*k*.45,9,dt);b.vz=damp(b.vz,dz/l*k*.45,9,dt);if(l<P.r*.9){b.dead=1;eat(b)}}}
  for(let i=G.motes.length-1;i>=0;i--){const m=G.motes[i];m.t+=dt;const dx=P.x-m.x,dy=.8-m.y,dz=P.z-m.z,l=Math.hypot(dx,dy,dz)||1;if(m.t>.55){const k=Math.min(26,8+m.t*14);m.vx=damp(m.vx,dx/l*k,7,dt);m.vy=damp(m.vy,dy/l*k,7,dt);m.vz=damp(m.vz,dz/l*k,7,dt)}else{m.vy-=PH.g*.6*dt}m.x+=m.vx*dt;m.y=Math.max(groundH(m.x,m.z)+.15,m.y+m.vy*dt);m.z+=m.vz*dt;if(l<P.r&&m.t>.4){G.motes.splice(i,1);if(m.k==='hp'){healP(12+S.maxHp*.05)}else{G.run.ich+=1}SFX.mote(m.k)}}}
function eat(b){P.mawT=.18;healP(.55*S.eat,1);addRage(.9);SFX.squelch(P.x,P.z);G.eatN=(G.eatN||0)+1;P.blood=Math.min(1,P.blood+.03);if(lv('brood')){P.eatC=(P.eatC||0)+1;if(P.eatC>=Math.max(3,9-lv('brood'))){P.eatC=0;hatch(P.x,P.z)}}}
/* slide against scenery, arena edge and other bodies */
function collide(o,r,dt){for(const s of W.statics){if(!s.r||s.dead)continue;const dx=o.x-s.x,dz=o.z-s.z,R=r+s.r;if(dx*dx+dz*dz<R*R){const l=Math.hypot(dx,dz)||.01,nx=dx/l,nz=dz/l;o.x=s.x+nx*R;o.z=s.z+nz*R;const vn=o.vx*nx+o.vz*nz;if(vn<0){o.hitS=-vn;o.hitO=s;o.hx=nx;o.hz=nz;o.vx-=nx*vn;o.vz-=nz*vn}}}
  const s=sdfAt(o.x,o.z);if(s<r&&!(WG.void&&o!==P&&(o.thrown||o.tum))){sdfN(o.x,o.z,N2);o.x+=N2[0]*(r-s);o.z+=N2[1]*(r-s);const vn=o.vx*N2[0]+o.vz*N2[1];if(vn<0){o.hitS=Math.max(o.hitS||0,-vn);o.hitO=null;o.hx=N2[0];o.hz=N2[1];o.vx-=N2[0]*vn;o.vz-=N2[1]*vn}}}

function updLash(dt){const sw=P.sw;if(sw){sw.t+=dt;const u=sat(sw.t/sw.dur),e=u<.25?u*u*1.6:sat(.1+Math.pow((u-.25)/.75,.62)*.9);let a;const A=1.5;
    if(sw.kind===0)a=P.aim-A+2*A*e;else if(sw.kind===1)a=P.aim+A-2*A*e;else a=P.aim+(1-e)*.2;
    if(sw.kind<2){if(sw.pa!==null&&u>.18){sweep(sw.pa,a,sw);if(M.hydra){const r=sw.hit;sweep(sw.pa+PI,a+PI,sw)}}}else if(u>.62&&!sw.done){sw.done=1;slam();if(M.titan||1)sweep(P.aim-.25,P.aim+.25,sw)}
    sw.pa=a;P.whips.forEach((w,i)=>{if(!w.on)return;const ua=sat(e-w.dl);let wa,q=sw.reach*(.45+.55*Math.sin(Math.min(1,u*1.25)*PI*.5)),y;if(sw.kind===2){wa=P.aim+(i-1)*.09;const k=sat((u-.1)/.55);y=.3+Math.sin(k*PI)*3.4*(1-k*.4);q*=.35+.65*k}else{wa=a-(sw.kind?-1:1)*w.dl*1.6+(M.hydra&&i%2?PI:0);y=.75+.35*Math.sin(u*6+i*2)}
      const r=w.r;r.step(dt,3,.9);const tx=P.x+Math.cos(wa)*q,tz=P.z+Math.sin(wa)*q;const n=r.n-1;r.pin(n,lerp(r.p[n*3],tx,.62),lerp(r.p[n*3+1],y+P.y,.62),lerp(r.p[n*3+2],tz,.62));for(let k=3;k<n;k++){const f=k/n;r.push(k,(P.x+Math.cos(wa)*q*f-r.p[k*3])*.16,(P.y+.7+(y-.7)*f*f-r.p[k*3+1])*.16,(P.z+Math.sin(wa)*q*f-r.p[k*3+2])*.16)}r.relax(7,1,1);r.pin(0,P.x,P.y+.65*P.sz,P.z);r.ground(.08);w.ret=1});
    if(u>=1){P.sw=null;P.swCd=.05/sw.sp}}
  else for(const w of P.whips)if(w.ret>0){w.ret-=dt*5.5;const r=w.r;r.seg*=Math.exp(-dt*11);r.step(dt,12,.9);r.relax(6,1);r.pin(0,P.x,P.y+.65*P.sz,P.z);r.ground(.08);if(w.ret<=0){w.ret=0;w.on=0}}else w.r.p.fill(0)||w.r.pin(0,P.x,P.y+.6,P.z),resetRope(w.r,P.x,P.y+.6,P.z)}
function resetRope(r,x,y,z){for(let i=0;i<r.n;i++){const k=i*3;r.p[k]=r.o[k]=x+Math.cos(P.aim)*i*.05;r.p[k+1]=r.o[k+1]=y;r.p[k+2]=r.o[k+2]=z+Math.sin(P.aim)*i*.05}}
function updGrab(dt){P.hvx=0;for(let i=P.grab.length-1;i>=0;i--){const g=P.grab[i],o=g.o;g.t+=dt;if(o.dead||(g.isE&&!EN.includes(o))){o.held=null;o.grabbed=0;P.grab.splice(i,1);continue}
    const oy=g.isE?o.y+o.T.h*.5:o.y;
    if(g.phase==='reach'){const dx=o.x-g.x,dy=oy-g.y,dz=o.z-g.z,l=Math.hypot(dx,dy,dz),v=62*dt;if(l<=v+.3){SFX.latch(o.x,o.z);shake(.06);if(g.isE)gore(o.x,oy,o.z,P.x-o.x>0?1:-1,0,.5,o.T);if(g.heavy){g.phase='zip';g.t=0}else if(g.cancel){P.grab.splice(i,1);if(g.isE){hurt(o,6,{src:'zip',nx:-dx,nz:-dz,kb:0});const q=Math.hypot(P.x-o.x,P.z-o.z)||1;o.vx+=(P.x-o.x)/q*13;o.vz+=(P.z-o.z)/q*13;tumble(o,0,0,8)}continue}else{g.phase='hold';if(g.isE){o.grabbed=1;tumble(o,0,0,4)}else{o.held=P;o.sleep=0}if(o.T&&o.T.onGrab)o.T.onGrab(o)}}else{g.x+=dx/l*v;g.y+=dy/l*v;g.z+=dz/l*v}if(g.t>.6&&g.phase==='reach')P.grab.splice(i,1)}
    else{g.x=o.x;g.y=oy;g.z=o.z}
    if(g.phase==='hold'){const n=P.grab.length,off=n>1?(i-(n-1)/2)*.9:0,a=P.aim+off,or=o.r||.6,R=P.r+or+1.35,tx=P.x+Math.cos(a)*R,tz=P.z+Math.sin(a)*R,ty=P.y+1.15+.12*Math.sin(G.time*3+g.sd);const k=clamp(26/Math.pow(o.m/20,.28),9,30);let wx=(tx-o.x)*13,wz=(tz-o.z)*13,wy=(ty-oy)*13;const wl=Math.hypot(wx,wz);if(wl>30){wx*=30/wl;wz*=30/wl}
      o.vx=damp(o.vx,wx+P.vx*.6,k*.75,dt);o.vz=damp(o.vz,wz+P.vz*.6,k*.75,dt);o.vy=damp(o.vy,wy,k,dt);const sv=Math.hypot(o.vx-P.vx,o.vz-P.vz);
      if(g.isE){o.thrown=null;o.stag=.3;if(o.tq){o.tw[0]+=rr(-9,9)*dt*4;o.tw[2]+=rr(-9,9)*dt*4}if(lv('constrict')){const d=(18+12*lv('constrict'))*dt,L=lv('constrict');hurt(o,d,{src:'crush',dot:1});healP(d*(.08+.04*L),1);if(chance(dt*9))drop(o.x,oy,o.z,rr(-1,1),0,rr(-1,1),.04,0)}}
      /* swinging a held thing through a crowd */
      if(sv>7){g.fs=g.fs||new Map();for(const e of foesNear(o.x,o.z,or+.15)){if(e===o||(g.fs.get(e)||0)>G.time)continue;g.fs.set(e,G.time+.45);const l=sv,nx=(o.vx-P.vx)/l,nz=(o.vz-P.vz)/l;const d=(5+sv*.75*Math.pow(o.m/40,.35))*(1+.5*lv('flail'))*S.thr;hurt(e,d,{src:'flail',nx,nz,kb:sv*.55,up:2});if(g.isE)hurt(o,d*.4,{src:'flail',nx:-nx,nz:-nz,kb:0});else if(o.hp>0)hurtBody(o,sv*.7,nx,nz);SFX.thud(e.x,e.z,.9);shake(.13);hitstop(.03);if(o.dead)break}}}
    /* the sinew itself */
    const r=g.rope;const d=Math.hypot(g.x-P.x,g.y-.8,g.z-P.z);r.seg=d/13*1.08;r.step(dt,4,.86);for(let k=1;k<13;k++)r.push(k,Math.sin(k*1.1+G.time*17+g.sd)*.02,Math.cos(k*.9+G.time*15)*.02,Math.cos(k*1.2+G.time*16)*.02);for(let q=0;q<3;q++){r.relax(3,1,1);r.pin(0,P.x,P.y+.7*P.sz,P.z);r.pin(13,g.x,g.y,g.z)}}
  if(P.miss){P.miss.t+=dt*4;if(P.miss.t>1)P.miss=null}}
function updBody(dt,sp){const R=P.r,t=G.time,wet=0,ms=clamp(sp/8,0,1.6);const fx_=P.vx*.02,fz_=P.vz*.02;let cdx=P.x-(P.lx===undefined?P.x:P.lx),cdz=P.z-(P.lz===undefined?P.z:P.lz);if(Math.hypot(cdx,cdz)>3)cdx=cdz=0;P.lx=P.x;P.lz=P.z;
  for(const w of P.worms){w.a+=w.sa*dt*(1+ms*1.4);w.e+=Math.cos(t*w.se+w.p)*dt*.9;const e=.5+.5*Math.sin(w.e*1.3+w.p),y=(.18+e*.95)*P.sz,rr_=R*(w.out?1.22+.25*Math.sin(t*2.2+w.p):.86)*Math.sqrt(Math.max(.12,1-Math.pow(e*.85,2)));const wob=Math.sin(t*5+w.p*3)*.12;
    const hx=P.x+Math.cos(w.a+wob)*rr_+fx_*2,hz=P.z+Math.sin(w.a+wob)*rr_+fz_*2,hy=P.y+y+.08*Math.sin(t*7+w.p);const r=w.r,cf=w.out?.84:.95;for(let i=0;i<r.n;i++){const q=i*3;r.p[q]+=cdx*cf;r.o[q]+=cdx*cf;r.p[q+2]+=cdz*cf;r.o[q+2]+=cdz*cf}r.step(dt,5,.80);const k=(r.n-1);r.pin(k,lerp(r.p[k*3],hx,.34),lerp(r.p[k*3+1],hy,.34),lerp(r.p[k*3+2],hz,.34));
    for(let i=0;i<k;i++){const q=i*3,dx=r.p[q]-P.x,dy=r.p[q+1]-P.y-.5*P.sz,dz=r.p[q+2]-P.z,l=Math.hypot(dx,dy*1.25,dz),mx=R*.95;const mn=R*.60;const pl=l>mx?(l-mx)/l*.42:l<mn?-(mn-l)/Math.max(l,.08)*.5:0;const s=.018;r.push(i,-dx*pl+Math.sin(t*6+i+w.p)*s,-dy*pl,-dz*pl+Math.cos(t*6+i+w.p)*s)}
    r.relax(3);r.ground(w.rad*.7)}
  /* planted tendrils step ahead of the body and haul it along */
  const live=P.legs.filter(l=>l.t<1).length;for(const L of P.legs){const a=L.a+Math.sin(t*.3+L.w)*.25,reach=R*2.0+.35;const dx=P.x+Math.cos(a)*reach+P.vx*.20,dz=P.z+Math.sin(a)*reach+P.vz*.20;if(L.t>=1){const d=Math.hypot(L.fx-dx,L.fz-dz);if((d>1.35+R*.3&&live<5)||d>4.5){L.ox=L.fx;L.oz=L.fz;L.t=0;L.tx=dx+rr(-.25,.25);L.tz=dz+rr(-.25,.25)}}
    else{L.t=Math.min(1,L.t+dt*(6.5+sp*.9));const u=L.t;L.fx=lerp(L.ox,L.tx,u);L.fz=lerp(L.oz,L.tz,u);if(L.t>=1){stTr(L.fx,L.fz,.6,.8,0,0,1);if(deep(L.fx,L.fz)>0||PH.liq===3)stRip(L.fx,L.fz,.5,-.22);if(chance(.45))SFX.step(L.fx,L.fz);if(W.b===3)puff(L.fx,.3,L.fz,1,[.75,.85,1],.18,.6);stFog(L.fx,L.fz,.9,2.5,0,0,-.05)}}
    const lift=Math.sin(Math.min(L.t,1)*PI)*.8,gy=Math.max(groundH(L.fx,L.fz),PH.liq>=2?PH.lvl:-9)+.06+lift;const bx=P.x,by=P.y+.55*P.sz,bz=P.z,mx=lerp(bx,L.fx,.58),mz=lerp(bz,L.fz,.58),my=Math.max(by,gy)+(.12+L.rad*2.2)*P.sz+lift*.45;for(let i=0;i<10;i++){const u=i/9,v=1-u,w=Math.sin(t*4+i*1.25+L.w)*.11*Math.sin(u*PI);const q=i*3;L.pts[q]=v*v*bx+2*u*v*mx+u*u*L.fx+w;L.pts[q+1]=v*v*by+2*u*v*my+u*u*gy;L.pts[q+2]=v*v*bz+2*u*v*mz+u*u*L.fz-w}}}
function updMinions(dt){for(let i=P.minions.length-1;i>=0;i--){const m=P.minions[i];m.t+=dt;m.cd-=dt;const e=nearest(m.x,m.z,12);let tx=P.x+Math.cos(m.ph+G.time)*2.6,tz=P.z+Math.sin(m.ph+G.time)*2.6;if(e){tx=e.x;tz=e.z}const dx=tx-m.x,dz=tz-m.z,l=Math.hypot(dx,dz)||1;m.vy-=PH.g*dt;m.y+=m.vy*dt;const g=groundH(m.x,m.z)+.12;if(m.y<g){m.y=g;m.vy=0}
    const sp=e?9.5:6;m.vx=damp(m.vx,dx/l*sp+Math.sin(G.time*9+m.ph)*2.5,5,dt);m.vz=damp(m.vz,dz/l*sp+Math.cos(G.time*9+m.ph)*2.5,5,dt);if(e&&l<2.4&&m.y<=g+.01&&m.cd<0){m.vy=5.5;m.cd=.6;m.bite=1}if(e&&m.bite&&l<e.r+.5){m.bite=0;const d=9+3*Math.max(1,lv('brood'));hurt(e,d,{src:'minion',nx:dx/l,nz:dz/l,kb:1.5});if(!e.dead){if(lv('cinder'))burn(e,4+2*lv('cinder'),2);if(lv('gastric'))rot(e,1);if(lv('rime'))chill(e,.5);if(lv('hooks'))bleed(e,5+2*lv('hooks'))}SFX.bite(m.x,m.z,.4);m.vx*=-.5;m.vz*=-.5}
    m.x+=m.vx*dt;m.z+=m.vz*dt;collide(m,.2,dt);m.r.pin(6,m.x,m.y+.05,m.z);m.r.step(dt,16,.9);m.r.relax(4,0,1);m.r.pin(6,m.x,m.y+.05,m.z);m.r.ground(.07);stTr(m.x,m.z,.4,.5,0,0,.5);
    if(m.t>m.life||(PH.liq===1&&deep(m.x,m.z)>.2)){P.minions.splice(i,1);gore(m.x,m.y,m.z,0,0,.6,P.T,6);if(M.queen)explode(m.x,.4,m.z,1.7,20+6*lv('bloom'),{own:'p',src:'bloom',small:1,c:[1.7,.5,.5]})}}}
function updOrbit(dt){const L=lv('gravity');if(!L){return}const mx=3+2*L;P.orb=P.orb.filter(b=>!b.dead&&b.orb);if(P.orb.length<mx)for(const b of PH.bodies)if(!b.orb&&!b.held&&!b.food&&!b.hurl&&b.kind==='debris'&&b.m<14&&b.age>.6&&Math.hypot(b.x-P.x,b.z-P.z)<5){b.orb=1;b.ttl=1e9;b.grav=0;P.orb.push(b);if(P.orb.length>=mx)break}
  if(P.orb.length<Math.min(3,mx)&&chance(dt*.8)){const c=shard('stone',P.x+rr(-3,3),.3,P.z+rr(-3,3),1.1,W.b===3?[.5,.6,.75]:[.22,.2,.19]);c.age=1}
  P.orb.forEach((b,i)=>{b.sleep=0;const a=G.time*3.4+i/P.orb.length*TAU,R=P.r+1.7+.25*Math.sin(i*3+G.time);const tx=P.x+Math.cos(a)*R,tz=P.z+Math.sin(a)*R,ty=1+.3*Math.sin(G.time*2+i);b.vx=(tx-b.x)*12;b.vy=(ty-b.y)*12;b.vz=(tz-b.z)*12;for(const e of foesNear(b.x,b.z,b.r))if((e.orbT||0)<G.time){e.orbT=G.time+.22;const l=Math.hypot(e.x-P.x,e.z-P.z)||1;hurt(e,5+3*L,{src:'orbit',nx:(e.x-P.x)/l,nz:(e.z-P.z)/l,kb:3});SFX.thud(e.x,e.z,.3)}})}

/* ---------- drawing ---------- */
function drawPlayer(){if(!P.on)return;const c1=P.c1,c2=P.c2,t=G.time,sr=STRAIN[P.strain||'writhe'],em=(sr.em||0)+(P.static>=1?.35:0)+P.flash*.25,rise=P.rise;let bl=P.blood;const mixB=(c,k)=>[lerp(c[0]*k,.38,bl*.55),lerp(c[1]*k,.015,bl*.55),lerp(c[2]*k,.02,bl*.55)];
  const hot=lv('cinder')||lv('magma')?[1,.45,.12]:lv('rime')||lv('glacial')?[.5,.85,1]:lv('gastric')?[.6,.9,.2]:c2;const tipC=[lerp(c2[0],hot[0],.55),lerp(c2[1],hot[1],.55),lerp(c2[2],hot[2],.55)];const tipE=hot===c2?em:Math.max(em,.13);
  if(rise>=1)return;const sink=rise*2.4;
  const S_=(p,n,...a)=>{if(sink>0){const q=p.slice();for(let i=0;i<n;i++)q[i*3+1]-=sink;strand(q,n,...a)}else strand(p,n,...a)};
  P.worms.forEach((w,i)=>S_(w.r.p,12,w.rad*P.sz*(1+P.flash*.15),0,mixB(c1,w.c),i%5===0?tipC:c2,i%5===0?tipE:em,w.p*.11));
  if(!P.dead){for(const L of P.legs)S_(L.pts,10,L.rad*P.sz,1,mixB(c1,.85),c2,em,L.w*.1);
    for(const w of P.whips)if(w.on&&(P.sw||w.ret>0))S_(w.r.p,14,w.rad*P.sz*(P.sw?1:sat(w.ret)),1,mixB(c1,1.1),tipC,Math.max(tipE,.05),w.dl);
    for(const g of P.grab)for(let k=0;k<3;k++){const q=g.rope.p.slice();for(let i=1;i<14;i++){const a=i*.9+k*2.09+t*3,m=.13*P.sz*(i>11&&g.phase==='hold'?2.6:1);q[i*3]+=Math.cos(a)*m;q[i*3+1]+=Math.sin(a)*m}strand(q,14,.085*P.sz,2,mixB(c1,1.1),tipC,tipE,k*.3)}
    if(P.miss){const q=new Float32Array(30),k=Math.sin(P.miss.t*PI);for(let i=0;i<10;i++){const u=i/9*k;q[i*3]=lerp(P.x,P.miss.x,u);q[i*3+1]=P.y+.8+Math.sin(u*9+t*20)*.12;q[i*3+2]=lerp(P.z,P.miss.z,u)}strand(q,10,.13,1,c1,c2,em,.4)}
    const s=P.r*.60,y=P.y+.52*P.sz-sink;put('orb',P.x,y,P.z,Q0,s,s*.8,s,mixB(c1,.30),0,0,bl*.6,0,0,0,1);
    /* eyes: a scatter of wet beads and two that really look at you */
    const ax=Math.cos(P.aim),az=Math.sin(P.aim),n=9+3*lv('ocelli'),E=P.eyeC;const pul=P.rage>=100?.25*(1+Math.sin(t*9)):0;for(let i=0;i<n;i++){const a=P.aim+((i*2.399+.4)%2.3-1.15)*1.1+.06*Math.sin(t*1.3+i),e=.12+((i*.618)%1)*.95,rr_=P.r*.97;const bk=Math.sin(t*.7+i*2.1)>.985?.1:1,q=(.040+.026*((i*.37)%1))*P.sz;const x=P.x+Math.cos(a)*Math.cos(e)*rr_,z=P.z+Math.sin(a)*Math.cos(e)*rr_,yy=y+Math.sin(e)*P.r*.86+.02*Math.sin(t*3+i);put('ball',x,yy,z,Q0,q,q*bk,q,E,9,.42+pul,0,0,0,0,1)}
    for(const k of[1,-1]){const a=P.aim+k*.42,e=.62-.1*k,rr_=P.r*.90,q=(k>0?.125:.095)*P.sz,bk=(t*.9+k)%5.3<.13?.1:1;const x=P.x+Math.cos(a)*Math.cos(e)*rr_,z=P.z+Math.sin(a)*Math.cos(e)*rr_,yy=y+Math.sin(e)*P.r*.88+.03*Math.sin(t*2+k);put('eye',x,yy,z,Q0,q*1.25,q*1.05,q*1.25,mixB(c1,.6),0,0,bl);const lx=ax*.62,lz=az*.62+.3,ly=.55,l=Math.hypot(lx,ly,lz);const ex=x+lx/l*q*.42,ey=yy+ly/l*q*.42,ez=z+lz/l*q*.42;put('eye',ex,ey,ez,Q0,q,q*bk,q,[E[0]*.75,E[1]*.6,E[2]*.6],15,.05+pul*.4,0,0,0,0,1);put('eye',ex-lx/l*q*.10,ey+q*(bk<1?.02:.30),ez-lz/l*q*.10,Q0,q*1.10,q*(bk<1?1.1:.92),q*1.10,mixB(c1,.55),0,0,bl,0,0,0,3);put('sph',ex+lx/l*q*.72,ey+ly/l*q*.72,ez+lz/l*q*.72,Q0,q*.22,q*.62*bk,q*.45,[.003,.001,.001],15)}
    /* maw */
    const open=Math.max(P.mawT*4,P.sw?.7:0,P.grab.length?.6:0,.12);const mw=sat(open),mx=P.x+ax*P.r*.88,mz=P.z+az*P.r*.88,my=y+.12;if(mw>.15){put('orb',mx-ax*.12,my,mz-az*.12,qFace(ax,az),.36*P.sz*mw,.34*P.sz*mw,.12,[.09,.0,.01],0,0,0,0,0,0,2);const Q=qFace(ax,az);for(let i=0;i<10;i++){const a=i/10*TAU,r=.36*P.sz*mw;const v=qRot([0,0,0],Q,Math.cos(a)*r,Math.sin(a)*r,.08);const d=qRot([0,0,0],Q,-Math.cos(a)*.75,-Math.sin(a)*.75,.55);const l=Math.hypot(...d);put('fang',mx+v[0],my+v[1],mz+v[2],qFromY([0,0,0,1],d[0]/l,d[1]/l,d[2]/l),.05*P.sz,.15*P.sz,.05*P.sz,[.85,.78,.62],7)}}
    if(lv('hide'))for(let i=0;i<10;i++){const a=i/10*TAU+.3,r=P.r*.85;const d=[Math.cos(a)*.85,.6,Math.sin(a)*.85];const l=Math.hypot(...d);put('fang',P.x+d[0]*r,y+.35,P.z+d[2]*r,qFromY([0,0,0,1],d[0]/l,d[1]/l,d[2]/l),.07,.38,.07,[.5,.42,.34],7)}
    light(P.x+Math.cos(P.aim)*.7,3.0,P.z+Math.sin(P.aim)*.7+.4,8,[lerp(E0(0),1,.45),lerp(E0(1),.9,.45),lerp(E0(2),.75,.45)],2.0+P.flash*3+(P.rage>=100?1:0),0)}
  for(const m of P.minions)strand(m.r.p,7,.085,0,mixB(c1,1.1),c2,em+.05,m.ph*.1);
  for(const s of P.spikes){const u=s.t/s.d,k=u<.16?u/.16:u>.65?1-(u-.65)/.35:1,h=s.h*k,q=new Float32Array(30);for(let i=0;i<10;i++){const v=i/9;q[i*3]=s.x+s.lx*v*v*k+Math.sin(v*5+t*8+s.x)*.08*v;q[i*3+1]=groundH(s.x,s.z)-.3+h*v;q[i*3+2]=s.z+s.lz*v*v*k+Math.cos(v*5+t*8)*.08*v}strand(q,10,s.rad*P.sz,3,mixB(c1,1.1),tipC,Math.max(.1,tipE),.3+s.rad)}
  if(P.decoy){const d=P.decoy,s=.8*(1+.12*Math.sin(t*14));put('rock',d.x,.5,d.z,qYaw(1),s,s*.8,s,mixB(c1,.8),0,.1+.2*Math.sin(t*14),.4)}
  for(const g of G.guts)strand(g.r.p,g.r.n,(g.w||.05)*sat((11-g.t)),2.25,[.15,.028,.030],[.22,.07,.055],0,g.sd);
  for(const m of G.motes){const c=m.k==='hp'?[.35,1,.45]:[1,.66,.2];fx(0,m.x,m.y,m.z,{s:.26,r:c[0]*1.6,g:c[1]*1.6,b:c[2]*1.6,d:.03,fi:.001,l:.3});put('ball',m.x,m.y,m.z,Q0,.07,.07,.07,c,9,.9);if(chance(.3))light(m.x,m.y,m.z,2.4,c,.8)}}
const E0=i=>P.eyeC[i];
