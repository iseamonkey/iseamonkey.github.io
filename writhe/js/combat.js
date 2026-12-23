'use strict';
/* ---------- shared combat: damage, elements, gore, explosions ---------- */
const G={state:'menu',time:0,hs:0,slow:1,tr:0,dt:1/60,nums:[],flashes:[],guts:[],motes:[],depth:0,kills:0,dread:0,sel:null,stats:{}};
const EN=[];let M={},S={};
const lv=k=>M[k]||0;
function shake(t){G.tr=Math.min(1,G.tr+t*(SET.shake))}
function hitstop(t){G.hs=Math.max(G.hs,t*SET.stop)}
function kickCam(nx,nz,k){CAM.kx+=nx*k*SET.shake;CAM.kz+=nz*k*SET.shake}
function flash(x,y,z,r,c,k,d,hero){G.flashes.push({x,y,z,r,c,k,t:0,d:d||.25,hero})}
function shockwave(x,y,z,r,k,d){SHOCK.push({x,y,z,r,k,t:0,d:d||.45})}
function num(x,y,z,v,c,s,tx){if(!SET.nums)return;if(G.nums.length>50)G.nums.shift();G.nums.push({x,y,z,v:tx||Math.round(v),c,s:s||1,t:0,vx:rr(-.6,.6)})}
function actorsNear(x,z,r){const o=[];if(P.on&&!P.dead&&Math.hypot(P.x-x,P.z-z)<r+P.r)o.push(P);for(const e of EN)if(!e.dead&&!e.under&&Math.hypot(e.x-x,e.z-z)<r+e.r)o.push(e);return o}
function foesNear(x,z,r,f){const o=[];for(const e of EN)if(!e.dead&&!e.under&&!e.friend&&Math.hypot(e.x-x,e.z-z)<r+e.r&&(!f||f(e)))o.push(e);return o}
function nearest(x,z,r,f){let b=null,d=r;for(const e of EN)if(!e.dead&&!e.under&&(!f||f(e))){const q=Math.hypot(e.x-x,e.z-z)-e.r;if(q<d){d=q;b=e}}return b}

/* ---------- gore ---------- */
function gore(x,y,z,nx,nz,a,T,wide=.5){const k=T.gore||'blood';const n=Math.round(a*7*SET.gore);
  if(k==='blood'||k==='oil'||k==='star'){const alt=k==='blood'?0:1;for(let i=0;i<n*1.4;i++){const v=rr(1.5,10)*(.6+a*.25),s=(Math.random()+Math.random()-1)*wide;const dx=nx*Math.cos(s)-nz*Math.sin(s),dz=nz*Math.cos(s)+nx*Math.sin(s);drop(x+rr(-.12,.12),y+rr(-.2,.2),z+rr(-.12,.12),dx*v,rr(.5,6.5),dz*v,rr(.011,.034)*(1+a*.10),alt)}
    const c=alt?W.bio.goo2:[.10,.003,.004];const sh=Math.round(clamp(a*2.4,1,9)*SET.gore);for(let i=0;i<sh;i++){const s=(Math.random()-.5)*wide*1.5,v=rr(3,8.5)*(.7+a*.12),dx=nx*Math.cos(s)-nz*Math.sin(s),dz=nz*Math.cos(s)+nx*Math.sin(s);fx(11,x+dx*.25,y+rr(-.15,.2),z+dz*.25,{s:rr(.07,.16)*(1+a*.10),st:rr(.08,.14),gs:.35,vx:dx*v,vy:rr(.8,4.6),vz:dz*v,gr:13,dr:1.2,r:c[0],g:c[1],b:c[2],add:0,d:rr(.24,.42),fi:.01})}
    fx(1,x+nx*.3,y,z+nz*.3,{s:rr(.2,.35),gs:1.1,r:c[0]*.9,g:c[1]*.9,b:c[2]*.9,a:.4,add:0,vx:nx*2,vy:.6,vz:nz*2,dr:3,d:rr(.25,.45)});
    if(a>1&&y>-3)stSplat(x+nx*rr(.3,1.4),z+nz*rr(.3,1.4),rr(.5,.9)*Math.min(2,.6+a*.3),alt?0:1,0,0,alt?1:0,1);if(k==='oil')sparks(x,y,z,n,nx,nz)}
  else if(k==='straw'){for(let i=0;i<n;i++)fx(7,x,y,z,{s:rr(.03,.08),r:.9,g:.65,b:.25,add:0,gr:3,dr:2,vx:nx*rr(1,6)+rr(-2,2),vy:rr(0,4),vz:nz*rr(1,6)+rr(-2,2),vr:rr(-9,9),d:rr(.8,1.8)})}
  else{puff(x,y,z,Math.min(4,n),[.35,.35,.36],.3,1.5);sparks(x,y,z,Math.min(6,n),nx,nz,k==='ice'?[1.2,2.4,4]:[3,2.4,1.6])}
  if(k==='blood'||k==='oil')for(const b of PH.bodies)if(b.kind==='prop'&&Math.hypot(b.x-x-nx,b.z-z-nz)<1.8)b.blood=Math.min(.75,b.blood+a*.12);
  if(Math.hypot(P.x-x,P.z-z)<2.6)P.blood=Math.min(1,P.blood+a*.05)}

/* ---------- elements ---------- */
const isWet=e=>deep(e.x,e.z)>.08||W.bio.rain>0;
function burn(e,dps,t=3){if(!e.st||e.dead)return;if(deep(e.x,e.z)>.15&&PH.liq===0){steam(e.x,.4,e.z,2);return}if(e.st.frz>0){e.st.frz=0;steam(e.x,1,e.z,5);return}e.st.burnD=Math.max(e.st.burn>0?e.st.burnD:0,dps);e.st.burn=Math.max(e.st.burn,t);if(e.st.rot>0&&lv('fumes'))gasBoom(e.x,e.z,e)}
function chill(e,n){if(!e.st||e.dead||e===P)return;e.st.chill+=n*(deep(e.x,e.z)>.1?2:1)*(e.T.boss?.35:1);const need=e.T.boss?9:Math.max(2,5-Math.floor(lv('rime')/2));if(e.st.chill>=need&&e.st.frz<=0){e.st.chill=0;e.st.frz=e.T.boss?1.1:2.6;e.st.burn=0;SFX.freeze(e.x,e.z);STATS.froze=(STATS.froze||0)+1;for(let i=0;i<8;i++)fx(0,e.x+rr(-.5,.5),rr(.2,1.6),e.z+rr(-.5,.5),{s:.25,r:.5,g:1.3,b:2.2,d:.5});stSplat(e.x,e.z,1.5,0,0,.9,0)}}
function rot(e,n){if(!e.st||e.dead)return;const mx=M.plague?999:3+lv('gastric');e.st.rot=Math.min(mx*(e.T.boss?1.5:1),e.st.rot+n);e.st.rotT=5}
function bleed(e,d){if(!e.st||e.dead||!['blood',undefined].includes(e.T.gore))return;e.st.bleed+=d}
function gasBoom(x,z,ex){const L=Math.max(1,lv('fumes'));STATS.boom=(STATS.boom||0)+1;if(ex)ex.st.rot=0;explode(x,.8,z,2.6,20+12*L,{own:'p',fire:1,c:[.7,1.6,.2]})}
function bolt(x0,y0,z0,x1,y1,z1,c=[2.4,2,5],w=.09){const n=Math.max(3,Math.round(Math.hypot(x1-x0,y1-y0,z1-z0)/.8));let px=x0,py=y0,pz=z0;for(let i=1;i<=n;i++){const t=i/n,j=i===n?0:.38;const x=lerp(x0,x1,t)+rr(-j,j),y=lerp(y0,y1,t)+rr(-j,j)*.7,z=lerp(z0,z1,t)+rr(-j,j);fx(9,px,py,pz,{s:w*rr(.8,1.3),ax:x-px,ay:y-py,az:z-pz,r:c[0],g:c[1],b:c[2],d:rr(.12,.24),fi:.01});px=x;py=y;pz=z}}
function arc(x,y,z,n,d,skip,own='p'){const hit=new Set(skip||[]);let cx=x,cy=y,cz=z;n+=lv('super');for(let i=0;i<n;i++){const e=nearest(cx,cz,6.5,e=>!hit.has(e)&&!e.friend);if(!e)break;hit.add(e);const ty=e.y+e.T.h*.55;bolt(cx,cy,cz,e.x,ty,e.z);let k=isWet(e)?(W.bio.rain&&deep(e.x,e.z)<.08?1.5:2):1;if(lv('super')&&(e.st.chill>0||e.st.frz>0))k*=1+.5*lv('super');hurt(e,d*k,{own,src:'volt',el:'volt',nx:e.x-cx,nz:e.z-cz,kb:2});flash(e.x,ty,e.z,5,[.6,.5,1],5,.2);sparks(e.x,ty,e.z,5,0,0,[2.5,2.2,5]);
    if(M.plasma)explode(e.x,.8,e.z,1.9,16,{own:'p',fire:1,small:1});cx=e.x;cy=ty;cz=e.z}
  if(hit.size>(skip?skip.length:0))SFX.zap(x,z);return hit}
/* lightning from the sky */
function skyBolt(x,z,d,own){const y=groundH(x,z);bolt(x+rr(-2,2),16,z-3,x,y,z,[3,2.8,5.5],.2);bolt(x+rr(-2,2),16,z-3,x,y,z,[3,2.8,5.5],.09);flash(x,1.4,z,14,[.65,.6,1],16,.3,1);shockwave(x,.5,z,4,.7);SFX.strike(x,z);shake(.22);stSplat(x,z,1.6,0,.8,0,0);blast(x,.2,z,2.6,5);sparks(x,.3,z,14,0,0,[2.5,2.2,5]);stFog(x,z,4,14,0,0,-1);
  if(own==='p')for(const e of foesNear(x,z,2.2))hurt(e,d*(isWet(e)?1.5:1),{own:'p',src:'storm',el:'volt',nx:e.x-x,nz:e.z-z,kb:6,up:3});else if(Math.hypot(P.x-x,P.z-z)<2+P.r*.5)hurtP(d,x,z)}

function explode(x,y,z,r,d,o={}){const big=o.small?.55:1,c=o.c||(o.cold?[.4,1.1,2]:[2.6,1,.22]);SFX.boom(x,z,o.small?.4:1);
  const n4=c.map(v=>v/Math.max(...c)*3.2);fx(0,x,y,z,{s:r*.75,gs:r*1.2,r:c[0]*.55,g:c[1]*.55,b:c[2]*.55,d:.12,fi:.01});
  for(let i=0;i<13*big;i++){const a=rr(0,TAU),v=rr(.5,r*2.1),up=rr(.3,3.8);fx(4,x+Math.cos(a)*.25*r,y+rr(-.1,.5),z+Math.sin(a)*.25*r,{s:rr(.42,.85)*r*.42,gs:rr(.7,1.5)*r*.35,vx:Math.cos(a)*v,vy:up,vz:Math.sin(a)*v,dr:2.6,r:n4[0],g:n4[1],b:n4[2],a:.95,d:rr(.45,.95)*(o.small?.7:1),fi:.01,vr:rr(-1,1)})}
  if(!o.cold)for(let i=0;i<5*big;i++){const a=rr(0,TAU);fx(1,x+Math.cos(a)*r*.4,y+rr(.3,1.2),z+Math.sin(a)*r*.4,{s:rr(.6,1)*r*.4,gs:1.1,vx:Math.cos(a)*rr(.3,1.6),vy:rr(.9,2.2),vz:Math.sin(a)*rr(.3,1.6),dr:1.2,r:.06,g:.055,b:.05,a:.5,add:0,d:rr(1.4,2.8),vr:rr(-.5,.5)})}
  const dirt=W.b===3?[.8,.88,1]:W.b===2?[.1,.08,.07]:[.10,.08,.06];for(let i=0;i<9*big;i++){const a=rr(0,TAU),v=rr(4,11);fx(11,x+Math.cos(a)*.4,.3,z+Math.sin(a)*.4,{s:rr(.05,.13),st:rr(.05,.09),vx:Math.cos(a)*v,vy:rr(3,9),vz:Math.sin(a)*v,gr:20,dr:.8,r:dirt[0],g:dirt[1],b:dirt[2],add:0,d:rr(.35,.7),fi:.01})}
  sparks(x,y,z,20*big,0,0,[c[0]*2.4,c[1]*2,c[2]*2]);flash(x,y+.6,z,r*3.4,[c[0]/2.6,c[1]/2.6,c[2]/2.6],8*big,.45,1);if(!o.cold)stHeat(x,z,r*.7,.55);
  stSplat(x,z,r*.95,0,o.cold?0:1,o.cold?1:0,0);stFog(x,z,r*1.7,26*big,0,0,-2.4);stTr(x,z,r*1.5,1.25,0,0,1);stRip(x,z,r*.7,-.7);if(!o.small)shockwave(x,y,z,r,1);shake(o.small?.12:.38);if(!o.small)hitstop(.03);blast(x,y-.4,z,r*1.35,o.small?6:13);
  for(const s of W.statics.slice())if(s.hit&&Math.hypot(s.x-x,s.z-z)<r+s.r)s.hit(d*.9,(s.x-x)/r,(s.z-z)/r);
  for(const e of foesNear(x,z,r)){if(e===o.skip)continue;const l=Math.hypot(e.x-x,e.z-z)||1,k=1-.45*sat(l/r);hurt(e,d*k,{own:o.own||'env',src:o.src||'blast',el:o.cold?'frost':'fire',nx:(e.x-x)/l,nz:(e.z-z)/l,kb:10,up:7,mode:'gib'});if(o.fire)burn(e,8+G.depth,3);if(o.cold)chill(e,3)}
  if(o.own!=='p'&&Math.hypot(P.x-x,P.z-z)<r+P.r*.4)hurtP(o.pd||Math.min(22,d*.35),x,z);
  if(o.fire)ignite(x,z,r*.55,o.burn||1.6)}

/* ---------- damage to enemies ---------- */
function hurt(e,d,o={}){if(e.dead||e.inv>0||e.friend)return 0;const T=e.T,mine=(o.own||'p')==='p';let k=1,crit=false;
  if(mine){k*=S.dmg;if(lv('frenzy'))k*=1+(.15+.13*lv('frenzy'))*sat((1-P.hp/S.maxHp)*1.25);if(P.tide>0)k*=1+.08+.06*lv('tide');if(e.st.burn>0&&lv('pyro'))k*=1+.1*lv('pyro');if(!o.dot&&chance(S.crit+(o.crit||0))){crit=true;k*=S.critM}}
  if(e.st.frz>0&&!o.dot)k*=1.4;if(e.weak>0)k*=1.6;if(T.armor&&!o.dot)k*=1-T.armor*(e.armorUp===false?0:1);
  d*=k;const l=Math.hypot(o.nx||0,o.nz||0)||1,nx=(o.nx||0)/l,nz=(o.nz||0)/l;e.hp-=d;e.seen=1;
  if(!o.dot){e.flash=1;e.hurtT=.18;const hy=e.y+T.h*.55,big=d/T.hp;const kb=(o.kb||0)*S.kb*(e.st.frz>0?.5:1)/Math.pow(e.m/60,.62)*(T.boss?.12:1);e.vx+=nx*kb;e.vz+=nz*kb;if(o.up&&!T.boss)e.vy=Math.max(e.vy,o.up/Math.pow(e.m/60,.5));
    e.lean[0]+=nx*Math.min(.9,kb*.09);e.lean[1]+=nz*Math.min(.9,kb*.09);if(!T.boss&&(kb>9||(o.up||0)/Math.pow(e.m/60,.5)>5)&&T.tumble!==false&&e.st.frz<=0)tumble(e,nx,nz,kb);
    if(!o.noStag&&!T.boss&&(o.kb||0)>=5&&!T.steady)e.stag=Math.max(e.stag,.22);if(o.src!=='minion')gore(e.x-nx*e.r*.3,hy,e.z-nz*e.r*.3,nx,nz,clamp(.35+big*2.2,.35,3),T);
    e.blood=Math.min(.95,e.blood+big*.55);
    if(crit){num(e.x,hy+.8,e.z,d,'#ffd27a',1.45);hitstop(.05);fx(0,e.x,hy,e.z,{s:.9,r:3,g:2.2,b:1.2,d:.12,fi:.01})}else num(e.x,hy+.6,e.z,d,o.el==='fire'?'#ff9a4d':o.el==='volt'?'#c9b8ff':o.el==='frost'?'#9fe2ff':'#fff',clamp(.75+big*.8,.75,1.35));
    if(T.parts&&!T.boss&&big>.28&&e.hp>0&&chance(.5)&&(T.gore||'blood')!=='stone')sever(e,nx,nz)}
  else if(o.show)num(e.x,e.y+T.h,e.z,d,o.show,.7);
  if(mine&&S.steal&&!o.dot&&o.src==='lash')healP(d*S.steal,1);
  if(e.hp>0&&lv('maw')&&mine&&!T.boss&&e.hp<e.mhp*(.06+.03*lv('maw'))){healP(1+lv('maw'));num(e.x,e.y+2,e.z,e.hp,'#ff5a5a',1.4);e.hp=0;SFX.bite(e.x,e.z);o.mode='gib';o.exec=1}
  if(e.hp<=0)slay(e,o,nx,nz,d);else if(T.onHurt)T.onHurt(e,d,o);return d}

function slay(e,o,nx,nz,d){if(e.dead)return;e.dead=1;const T=e.T,over=-e.hp/e.mhp;G.kills++;STATS.kills=(STATS.kills||0)+1;G.combo=(G.combo||0)+1;G.comboT=3;
  if(o.src==='hurl'&&P.throwId){P.tk=(P.tk||0)+1;if(P.tk>=3)deed('triple')}
  let mode=o.mode||'rag';if(e.st.frz>0)mode='ice';else if(e.st.burn>0||o.el==='fire')mode=mode==='gib'?'gib':'char';else if(over>.55)mode='gib';
  if(!T.boss||T.bossDie===undefined)corpse(e,mode,nx,nz,o,over);
  const hy=e.y+T.h*.5;if(mode==='gib'||mode==='ice'){hitstop(.045);shake(.2)}else{hitstop(.025);shake(.09)}
  SFX.kill(mode,T.gore,e.x,e.z);
  if(e.grabbed)dropGrab(e);
  /* rewards */
  G.ichor=(G.ichor||0)+(T.ich||1)*(e.elite?4:1);const n=T.boss?16:e.elite?6:chance(.55)?1+Math.round(T.ich||1):0;for(let i=0;i<n;i++)G.motes.push({x:e.x,y:hy,z:e.z,vx:rr(-4,4),vy:rr(3,7),vz:rr(-4,4),t:0,k:'ich'});
  if(!e.summon&&chance(T.boss?1:e.elite?.6:.045))G.motes.push({x:e.x,y:hy,z:e.z,vx:rr(-3,3),vy:rr(4,7),vz:rr(-3,3),t:0,k:'hp'});
  addRage(T.boss?40:e.elite?12:3.2);
  if(lv('adrenal')){P.adr=Math.min(8,(P.adr||0)+1);P.adrT=4}
  if(M.zero&&mode==='ice')for(const q of foesNear(e.x,e.z,3.6))if(q!==e){q.st.chill+=9;chill(q,1)}
  if(M.plague&&e.st.rot>0){for(const q of foesNear(e.x,e.z,4.2)){rot(q,e.st.rot);bolt(e.x,hy,e.z,q.x,q.y+1,q.z,[.4,1.8,.2],.07)}for(let i=0;i<9;i++)fx(1,e.x,hy,e.z,{s:.6,gs:1.6,r:.4,g:1.1,b:.15,a:.5,add:0,vx:rr(-3,3),vy:rr(0,2),vz:rr(-3,3),dr:2,d:1.1})}
  if(lv('tide')&&e.st.bleed>0)hazard({x:e.x,z:e.z,r:1.7,t:7,kind:'pool',lit:0});
  if(M.harvest&&o.src!=='razor')for(const q of foesNear(e.x,e.z,4)){bleed(q,24);hurt(q,16,{src:'razor',nx:q.x-e.x,nz:q.z-e.z,kb:3});bolt(e.x,hy,e.z,q.x,q.y+1,q.z,[3,.1,.12],.06)}
  if(lv('bloom')&&o.src!=='bloom'&&chance(.15+.09*lv('bloom')))later(.16,()=>{explode(e.x,.7,e.z,2.3,16+8*lv('bloom'),{own:'p',src:'bloom',small:1,c:[1.7,.5,.5]})});
  if(M.queen&&chance(.45))hatch(e.x,e.z);
  if(T.onDie)T.onDie(e,mode,nx,nz);if(T.boss)bossDown(e)}

/* turn a posed creature into jointed rigid bodies */
const MEAT=[.34,.028,.034],BONE=[.52,.45,.33];
/* the raw end of something that was attached a moment ago: torn muscle round a snapped bone */
function tornCap(b,jx,jy,jz,r,nub=1){const p=qInvRot([0,0,0],b.q,jx-b.x,jy-b.y,jz-b.z);const l=Math.hypot(...p)||.01,d=[p[0]/l,p[1]/l,p[2]/l];r=clamp(r,.05,.34);const q=qFromY([0,0,0,1],...d);b.draw.push(['torn',p[0],p[1],p[2],q,r*1.15,r*.65,r*1.15,MEAT,16,0]);if(nub)b.draw.push(['bone',p[0]+d[0]*r*.7,p[1]+d[1]*r*.7,p[2]+d[2]*r*.7,q,r*.36,r*.8,r*.36,BONE,7,0])}
function gib(k,x,y,z,s,vx,vy,vz){const D={meat:[pick(['meat1','meat2','meat3']),1,.7,1,[rr(.26,.40),rr(.02,.05),rr(.025,.05)],16],organ:[pick(['meat1','meat3']),.9,.62,.7,pick([[.17,.018,.026],[.26,.05,.07],[.30,.10,.09]]),0],bone:['bone',.17,1,.17,BONE,7],ribs:['ribs',1,1,.95,[.44,.30,.21],7]}[k];const d=[[D[0],0,0,0,null,D[1]*s,D[2]*s,D[3]*s,D[4],D[5],0]];if(k==='ribs'){d.push(['meat2',0,-.1*s,-.42*s,null,.42*s,.95*s,.30*s,MEAT,16,0]);d.push(['meat3',.38*s,-.55*s,-.1*s,null,.30*s,.34*s,.30*s,MEAT,16,0])}
  const b=addBody({x,y,z,q:qRand(),hx:Math.max(.04,D[1]*s*.75),hy:Math.max(.04,D[2]*s*.8),hz:Math.max(.04,D[3]*s*.75),m:k==='ribs'?7:1.6,kind:'gib',food:1,ttl:rr(9,13),blood:k==='bone'?.45:k==='ribs'?.4:.15,re:.04,fr:.95,dens:k==='bone'?1.4:.85,wetT:k==='bone'?0:1,draw:d});kick(b,vx,vy,vz,14);return b}
function corpse(e,mode,nx,nz,o,over){const A=poseWorld(e),T=e.T;const vx=e.vx*.7+nx*3,vy=Math.max(e.vy,0)*.7+2,vz=e.vz*.7+nz*3;const pow=mode==='gib'?1:mode==='ice'?.7:.25;const g=T.gore||'blood';
  const hy=e.y+T.h*.5;if(PH.bodies.length>300)PH.bodies.filter(b=>b.kind==='gib'&&!b.sink).slice(0,60).forEach(b=>b.ttl=b.age);
  if(mode==='ice'){for(let i=0;i<14;i++){const p=A[Math.floor(Math.random()*A.length)];const b=shard('ice',p.x,p.y,p.z,rr(.9,1.6),chance(.4)&&g==='blood'?[.5,.12,.15]:[.45,.72,.85]);b.kind='gib';b.food=1;kick(b,vx*.6+rr(-5,5),rr(1,7),vz*.6+rr(-5,5),14)}puff(e.x,hy,e.z,8,[.6,.75,.9],.5,2);flash(e.x,hy,e.z,5,[.4,.8,1],4,.25);SFX.brk('ice',e.x,e.z);return}
  const wreck=mode==='gib'&&g==='blood'&&!T.boss;const B=[];for(const p of A){const pi=B.length;if(wreck&&(pi===0||p.glue&&p.link===0)){B.push(null);continue}if(p.glue&&B[p.link]){const b=B[p.link];qInvRot(T3,b.q,p.x-b.x,p.y-b.y,p.z-b.z);const iq=[-b.q[0],-b.q[1],-b.q[2],b.q[3]];b.draw.push([p.m,T3[0],T3[1],T3[2],qMul([0,0,0,1],iq,p.q),p.sx,p.sy,p.sz,p.c,p.mat,p.em]);B.push(null);continue}
    const v=8*p.sx*p.sy*p.sz;const b=addBody({x:p.x,y:Math.max(p.y,groundH(p.x,p.z)+.1),z:p.z,q:p.q.slice(),hx:Math.max(.05,p.sx*.8),hy:Math.max(.05,p.sy*.85),hz:Math.max(.05,p.sz*.8),m:clamp(v*(p.mat===3||p.mat===4||p.mat===12?160:80),.8,60),kind:'gib',food:p.mat===0||p.mat===1||p.mat===10?1:0,dens:p.mat===3||p.mat===4||p.mat===12?2:.75,ttl:rr(9,14),re:.12,fr:.75,wetT:g==='blood'?1:0,blood:Math.min(.6,e.blood*.6+(mode==='gib'?.28:.08)),state:mode==='char'?-1:0,emK:mode==='char'?.3:.5,draw:[[p.m,0,0,0,null,p.sx,p.sy,p.sz,p.c,p.mat,p.em]],seed:p.seed});
    b.vx=vx;b.vy=vy;b.vz=vz;B.push(b)}
  A.forEach((p,i)=>{const b=B[i];if(!b)return;const par=B[p.link];if(mode==='rag'||mode==='char'){if(par&&!(over>.12&&chance(.18+over*.6)))joint(par,b,p.jx,p.jy,p.jz);else if(par&&g==='blood'){b.spurt=rr(.5,1.1);if(mode==='rag'){tornCap(b,p.jx,p.jy,p.jz,p.name==='head'?.075*(e.sc||1):p.sx*1.05);tornCap(par,p.jx,p.jy,p.jz,p.sx*1.05,0)}}}
    else if(wreck&&p.link>=0){tornCap(b,p.jx,p.jy,p.jz,p.name==='head'?.08*(e.sc||1):p.sx*1.1);if(chance(.5))b.spurt=rr(.4,.9)}
    const q=mode==='gib'?rr(3,9):rr(0,2.2);kick(b,(b.x-e.x)*q+nx*q*.8+rr(-1,1),rr(0,mode==='gib'?8:2.5),(b.z-e.z)*q+nz*q*.8+rr(-1,1),mode==='gib'?14:4)});
  gore(e.x,hy,e.z,nx,nz,mode==='gib'?4:1.8,T,mode==='gib'?6.2:1.1);
  if(mode==='gib'&&g==='blood'){stSplat(e.x,e.z,rr(1.2,1.8),1,0,0,0,1);const K=Math.cbrt(T.h*T.r*2)*(e.sc||1),V=(k,sz)=>gib(k,e.x+rr(-.22,.22)*K,hy+rr(-.2,.25),e.z+rr(-.22,.22)*K,sz*K,vx*.4+nx*rr(0,6)+rr(-4,4),rr(1.5,8),vz*.4+nz*rr(0,6)+rr(-4,4));const m=Math.round((T.boss?18:9)*clamp(SET.gore,.4,1.6));for(let i=0;i<m;i++)V('meat',rr(.06,.17)*(chance(.25)?1.4:1));for(let i=0;i<3;i++)V('organ',rr(.075,.125));for(let i=0;i<3;i++)V('bone',rr(.10,.20));V('ribs',rr(.25,.29));
    if(G.guts.length<14)for(let i=0;i<2;i++){const r=new Rope(14,rr(1.6,2.8)*K,e.x,hy,e.z);const w=rr(0,9);for(let k=0;k<14;k++)r.push(k,Math.cos(k*1.7+w)*.13+nx*k*.012,rr(0,.08)+k*.004,Math.sin(k*1.7+w)*.13+nz*k*.012);const v=[nx*rr(.02,.07)+rr(-.03,.03),rr(.03,.09),nz*rr(.02,.07)+rr(-.03,.03)];for(let k=0;k<14;k++){r.o[k*3]-=v[0]*(k/14+.4);r.o[k*3+1]-=v[1];r.o[k*3+2]-=v[2]*(k/14+.4)}G.guts.push({r,t:0,sd:Math.random(),w:rr(.026,.036)*K})}}
  if(mode==='char')for(let i=0;i<6;i++)fx(4,e.x+rr(-.3,.3),hy+rr(-.5,.5),e.z+rr(-.3,.3),{s:.5,vy:2,r:3,g:1,b:.2,d:.5});
  if(o.exec)for(const b of B)if(b){b.eaten=.2}}
/* tear a limb off something still alive */
function sever(e,nx,nz){const L=e.T.parts.filter(n=>!e.lost[n]);if(!L.length)return;const n=pick(L);const A=poseWorld(e).filter(p=>p.name===n);e.lost[n]=1;for(const p of A){const b=addBody({x:p.x,y:p.y,z:p.z,q:p.q.slice(),hx:p.sx*.8,hy:p.sy*.9,hz:p.sz*.8,m:4,kind:'gib',food:1,ttl:10,blood:.3,re:.1,dens:.8,spurt:.8,wetT:1,draw:[[p.m,0,0,0,null,p.sx,p.sy,p.sz,p.c,p.mat,p.em]]});if((e.T.gore||'blood')==='blood'&&!p.glue)tornCap(b,p.jx,p.jy,p.jz,n==='head'?.08:p.sx*1.05);kick(b,nx*rr(3,7)+rr(-2,2),rr(3,7),nz*rr(3,7)+rr(-2,2),15);gore(p.x,p.y,p.z,nx,nz,1.6,e.T)}e.spurt=1.4;SFX.tear(e.x,e.z)}

const LATER=[];function later(t,f){LATER.push({t,f})}
function stepShared(dt){for(let i=LATER.length-1;i>=0;i--){LATER[i].t-=dt;if(LATER[i].t<=0){const f=LATER[i].f;LATER.splice(i,1);f()}}
  for(let i=G.guts.length-1;i>=0;i--){const g=G.guts[i];g.t+=dt;if(g.t>11){G.guts.splice(i,1);continue}if(g.t<4){g.r.step(dt,16,.985);g.r.relax(3);g.r.ground(.05)}}
  for(const b of PH.bodies){if(b.spurt>0){b.spurt-=dt;if(chance(dt*38)){qRot(T3,b.q,0,1,0);drop(b.x,b.y,b.z,b.vx*.5+T3[0]*rr(1,4),b.vy*.3+T3[1]*rr(1,4)+1,b.vz*.5+T3[2]*rr(1,4),rr(.025,.06),0)}}
    if(b.wetT>0&&b.food&&b.y>-2){if(!b.sleep){const v2=b.vx*b.vx+b.vz*b.vz;if(v2>2.2&&b.y-b.r<groundH(b.x,b.z)+.12&&chance(dt*22)){stSplat(b.x+rr(-.05,.05),b.z+rr(-.05,.05),b.r*rr(1.1,1.9),rr(.55,.85),0,0,0,0);b.wetT-=.03}}else if(b.m>3.5&&(b.pool||0)<1){b.pool=(b.pool||0)+dt*.7;if(chance(.25))stSplat(b.x,b.z,.25+b.pool*rr(.55,.8),.9,0,0,0,0)}}
    if(b.hurl)stepHurl(b,dt);if(b.state<0&&b.state>-1.01&&chance(dt*2)&&b.age<4&&inView(b.x,b.z,1))fx(1,b.x,b.y+.1,b.z,{s:.12,gs:.4,r:.1,g:.1,b:.1,a:.35,add:0,vy:1,d:1})}
  for(let i=G.flashes.length-1;i>=0;i--){const f=G.flashes[i];f.t+=dt;if(f.t>=f.d){G.flashes.splice(i,1)}}
  for(let i=SHOCK.length-1;i>=0;i--){SHOCK[i].t+=dt;SHOCK[i].r+=dt*22;if(SHOCK[i].t>=SHOCK[i].d)SHOCK.splice(i,1)}
  for(let i=G.nums.length-1;i>=0;i--)if((G.nums[i].t+=dt)>.8)G.nums.splice(i,1)}
/* a body thrown (or toppled) hard enough to hurt */
function stepHurl(b,dt){const h=b.hurl;h.t-=dt;const v=Math.hypot(b.vx,b.vy,b.vz);
  if(h.tree){const dir=qRot([0,0,0],b.q,0,1,0);const tip=Math.hypot(b.wx,b.wz)*b.hy;h.set=h.set||new Set();const chk=(e,isP)=>{if(h.set.has(e))return;const rx=e.x-b.x,rz=e.z-b.z,t=clamp(rx*dir[0]+rz*dir[2],-b.hy,b.hy);const d=Math.hypot(rx-dir[0]*t,rz-dir[2]*t),y=b.y+dir[1]*t;if(d<b.hx+e.r+.35&&y<e.y+1.7&&(v>2||tip>2)){h.set.add(e);if(isP)hurtP(14,b.x,b.z);else hurt(e,h.d,{own:h.own,src:'tree',nx:dir[0]*.3+rx*.1,nz:dir[2]*.3+rz*.1,kb:3,mode:'gib'})}};for(const e of EN)if(!e.dead&&!e.under)chk(e);if(!P.dead)chk(P,1);if(Math.abs(dir[1])<.15&&!h.land){h.land=1;SFX.boom(b.x,b.z,.7);shake(.45);for(let t=-1;t<=1;t+=.18){const x=b.x+dir[0]*t*b.hy,z=b.z+dir[2]*t*b.hy;puff(x,.3,z,2,[.25,.26,.24],.7,2);stTr(x,z,1.7,1.2,0,0,1);stFog(x,z,2.4,12,0,0,-.8);stRip(x,z,.8,-.5);for(let i=0;i<4;i++)if(t*Math.sign(dir[1]+.01)>0)leafBit(x+rr(-1,1),rr(.5,2),z+rr(-1,1),pick(W.bio.leaf||[[.3,.3,.3]]))}}if(h.t<=0)b.hurl=null;return}
  if(h.t<=0||(v<4&&b.age>.1&&!h.fresh)){b.hurl=null;return}h.fresh=0;
  if(h.own==='foe'){if(!P.dead&&Math.hypot(P.x-b.x,P.z-b.z)<P.r+b.r&&b.y<2){hurtP(h.d,b.x,b.z);b.hurl=null;if(b.hp>0)hurtBody(b,99,b.vx/v,b.vz/v)}return}
  h.set=h.set||new Set();for(const e of EN){if(e.dead||e.under||e.friend||h.set.has(e))continue;const d=Math.hypot(e.x-b.x,e.z-b.z);if(d<e.r+b.r+.15&&b.y<e.y+e.T.h+b.r){h.set.add(e);const nx=b.vx/v,nz=b.vz/v;const dm=h.own==='p'?Math.min(130,(10+v*.55*Math.pow(b.m/14,.42))*S.thr):h.d*.7;hurt(e,dm,{own:h.own==='p'?'p':'env',src:'hurl',nx,nz,kb:Math.min(20,v*.4*Math.pow(b.m/20,.4)),up:4});b.vx*=.55;b.vz*=.55;SFX.thud(b.x,b.z,1);shake(.18);hitstop(.04);if(h.own==='p')hurlEnd(b,e);if(b.hp>0)hurtBody(b,v*1.6,nx,nz)}}}
function hurlEnd(b,e){const L=lv('cargo');if(L&&!b.boomed){b.boomed=1;if(M.meteor){explode(b.x,.6,b.z,4.4,(40+14*L),{own:'p',src:'hurl',fire:1,burn:4,skip:e});}else explode(b.x,.6,b.z,2.6,20+14*L,{own:'p',src:'hurl',small:1,fire:1,skip:e})}
  const R=lv('ricochet');if(R&&(b.rico||0)<R){b.rico=(b.rico||0)+1;b.boomed=0;const q=nearest(b.x,b.z,9,q=>q!==e&&!(b.hurl&&b.hurl.set&&b.hurl.set.has(q)));if(q){const l=Math.hypot(q.x-b.x,q.z-b.z)||1;b.vx=(q.x-b.x)/l*22;b.vz=(q.z-b.z)/l*22;b.vy=3;if(b.hurl){b.hurl.t=1.5;b.hurl.fresh=1}SFX.thud(b.x,b.z,.6)}}}
onImpact=(b,s)=>{if(!inView(b.x,b.z,2)){if(b.hp>0&&s>7)hurtBody(b,(s-6)*2.2,0,0);return}
  if(b.kind==='gib'&&b.food){if(s>3.5&&b.age>.05){SFX.splat(b.x,b.z,sat(s/14));if(W.bio.goo&&b.blood>.2)stSplat(b.x,b.z,rr(.25,.5)*(b.r*3+.4),.95,0,0,0,1)}}
  else{SFX.hitmat(b.mat===3||b.frag==='stone'?'stone':b.mat===12||b.frag==='metal'?'metal':b.frag==='ice'||b.mat===8?'ice':'wood',b.x,b.z,sat(s*Math.sqrt(b.m)/40));if(b.m>12&&s>4){puff(b.x,.2,b.z,2,W.b===3?[.7,.8,.9]:[.22,.2,.18],.35,1.5);stTr(b.x,b.z,b.r*1.6,.9,0,0,.9);if(s>7)shake(Math.min(.25,b.m*.002))}}
  if(b.hp>0&&s>7)hurtBody(b,(s-6)*2.2,b.vx*.1,b.vz*.1);if(b.hurl&&b.hurl.own==='p'&&s>6&&!b.boomed&&lv('cargo'))hurlEnd(b,null);if(b.held&&s>8)shake(.08)};
onSplash=(b,s,melt)=>{if(melt){for(let i=0;i<5;i++)fx(4,b.x,PH.lvl+.2,b.z,{s:rr(.3,.6),vy:rr(1,3),r:3,g:1,b:.2,d:.5});SFX.sizzle(b.x,b.z);return}splash(b.x,b.z,clamp(b.r*s*.25,.2,1.6))};
/* water crown: droplets, ring, sound */
function splash(x,z,k){if(PH.liq!==0&&PH.liq!==3)return;stRip(x,z,.4+k*.7,-.55*Math.min(1,k));const n=Math.round(5+k*12);for(let i=0;i<n;i++){const a=rr(0,TAU),v=rr(.6,2.4)*(.6+k);fx(2,x+Math.cos(a)*.2*k,PH.lvl+.05,z+Math.sin(a)*.2*k,{s:rr(.014,.034),st:.05,vx:Math.cos(a)*v,vy:rr(1.5,4.2)*(.5+k*.6),vz:Math.sin(a)*v,gr:15,r:.45,g:.6,b:.7,a:.6,add:.5,d:rr(.3,.65)})}fx(8,x,PH.lvl+.02,z,{s:.3+k*.6,gs:1.6,r:.22,g:.3,b:.34,a:.28,add:.7,d:.35});SFX.splash(x,z,k)}
function stepHazards(dt){for(const h of W.hz){h.tk-=dt;if(h.tk>0)continue;h.tk=.4;
  if(h.kind==='pool'){if(Math.hypot(P.x-h.x,P.z-h.z)<h.r+P.r*.5){P.tide=.6;healP(.8+.4*lv('tide'),1)}continue}
  if(h.kind==='frost'){for(const e of foesNear(h.x,h.z,h.r))chill(e,deep(e.x,e.z)>.05?9:1);continue}
  if(h.kind==='gas'){if(onFire(h.x,h.z)||onFire(h.x+1,h.z)||onFire(h.x,h.z+1)){h.t=0;gasBoom(h.x,h.z);continue}for(const e of foesNear(h.x,h.z,h.r))hurt(e,h.d*.4,{src:'gas',dot:1});continue}
  if(h.own==='p'){for(const e of foesNear(h.x,h.z,h.r)){hurt(e,h.d*.4,{src:h.kind,dot:1});}}else if(Math.hypot(P.x-h.x,P.z-h.z)<h.r+P.r*.3&&P.y<.4)hurtP(h.d,h.x,h.z,{soft:1})}}
function stepStatus(e,dt){const s=e.st,T=e.T;if(s.frz>0){s.frz-=dt}
  if(s.chill>0)s.chill=Math.max(0,s.chill-dt*.45);
  if(s.burn>0){s.burn-=dt;e.char=Math.min(.8,(e.char||0)+dt*.25);hurt(e,s.burnD*dt,{own:'p',src:'burn',dot:1,el:'fire'});if(chance(dt*2.2))fx(4,e.x+rr(-.3,.3),e.y+T.h*rr(.7,1.1),e.z+rr(-.3,.3),{s:rr(.2,.34),gs:.4,vy:rr(1.2,2.4),r:3.2,g:1.05,b:.18,a:.7,l:.2,d:rr(.4,.7)});if(chance(dt*7))fx(2,e.x+rr(-.3,.3),e.y+rr(.4,T.h),e.z+rr(-.3,.3),{s:.012,st:.05,vx:rr(-1,1),vy:rr(1.5,3.5),vz:rr(-1,1),r:4.5,g:1.4,b:.2,d:rr(.5,1.1)});if((e.id*7+Math.floor(G.time*3))%3===0)light(e.x,e.y+1,e.z,4.5,[1,.42,.1],2);if(deep(e.x,e.z)>.15&&PH.liq===0)s.burn=0;if(chance(dt*2.5))ignite(e.x,e.z,.4,1.5);if(!e.panic&&!T.boss&&chance(dt*1.2))e.panic=.6}
  if(s.rot>0){s.rotT-=dt;if(s.rotT<=0)s.rot=0;hurt(e,s.rot*(3+2*Math.max(1,lv('gastric')))*.5*dt,{own:'p',src:'rot',dot:1});if(chance(dt*7))fx(1,e.x+rr(-.4,.4),e.y+rr(.3,T.h),e.z+rr(-.3,.3),{s:.2,gs:.7,r:.35,g:.9,b:.12,a:.5,add:0,vy:.8,d:.8});if(lv('fumes')){e.gasT=(e.gasT||0)-dt;if(e.gasT<=0){e.gasT=1.3;hazard({x:e.x,z:e.z,r:1.4,t:3.2,d:4+3*lv('fumes'),kind:'gas',lit:0})}}}
  if(s.bleed>0){const mv=Math.hypot(e.vx,e.vz)>1.2?3:1,d=Math.min(s.bleed,(3+s.bleed*.16)*mv*dt);s.bleed-=d;if(s.bleed<.3)s.bleed=0;hurt(e,d,{own:'p',src:'bleed',dot:1,el:'blood'});if(chance(dt*11*mv*.6))drop(e.x+rr(-.2,.2),e.y+rr(.6,1.2),e.z+rr(-.2,.2),rr(-1,1),rr(0,1.5),rr(-1,1),rr(.025,.05),0)}
  if(onFire(e.x,e.z)&&e.y<.6&&s.burn<=.5&&!T.fireproof&&!T.fly)burn(e,7+G.depth*.6,2.4);
  if(PH.liq===1&&!T.fly&&e.y<.1&&deep(e.x,e.z)>.12&&!T.fireproof){hurt(e,e.mhp*(T.boss?.02:.55)*dt+20*dt,{own:'env',src:'lava',dot:1});s.burn=Math.max(s.burn,1.5);s.burnD=Math.max(s.burnD,9)}
  if(e.spurt>0){e.spurt-=dt;if(chance(dt*40))drop(e.x,e.y+T.h*.65,e.z,rr(-3,3),rr(1,4),rr(-3,3),rr(.03,.06),0)}}
