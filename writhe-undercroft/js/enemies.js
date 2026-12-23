'use strict';
/* =====================================================================
   ENEMIES: every species moves by a different piece of physics
   ===================================================================== */
const COL={tick:'#5a3848',burrower:'#7a3424',pod:'#7ac040',egg:'#e8dcc0',mite:'#93a35e',flea:'#7a5232',slime:'#62d88a',roller:'#56636e',jelly:'#c98bff',eel:'#2a5a5a',drone:'#5e656e',brute:'#7a5f6c',myriapod:'#6a2a1e',titan:'#6e5464',leviathan:'#b07cff'};
const BLOOD={tick:'#6a0a20',burrower:'#3a1a10',pod:'#8ae04a',egg:'#f0e6c8',mite:'#5a6a2a',flea:'#4a2a10',slime:'#3fae6a',roller:'#2a3a44',jelly:'#a060ff',eel:'#1a5a50',drone:'#ffb040',brute:'#5a1020',myriapod:'#5a1a0a',titan:'#5a1020',leviathan:'#9050ff'};

function vchain(n,x,y){const a=[];for(let i=0;i<n;i++)a.push({x,y,px:x,py:y});return a}
function vstep(ch,ax,ay,dt,damp,from){for(let i=from||1;i<ch.length;i++){const p=ch[i],vx=(p.x-p.px)*damp,vy=(p.y-p.py)*damp;p.px=p.x;p.py=p.y;p.x+=vx+ax*dt*dt;p.y+=vy+ay*dt*dt}}
function vcons(ch,L,it,heavyLast){for(let k=0;k<it;k++)for(let i=1;i<ch.length;i++){const a=ch[i-1],b=ch[i],dx=b.x-a.x,dy=b.y-a.y,d=hyp(dx,dy)||1e-6,df=(d-L)/d;
  if(i===1){b.x-=dx*df;b.y-=dy*df}else{const wb=heavyLast&&i===ch.length-1?.15:.5;b.x-=dx*df*wb;b.y-=dy*df*wb;a.x+=dx*df*(1-wb);a.y+=dy*df*(1-wb)}}}
function follow(segs,hx,hy,L){let px=hx,py=hy;for(const s of segs){const dx=s.x-px,dy=s.y-py,d=hyp(dx,dy)||1;s.x=px+dx/d*L;s.y=py+dy/d*L;px=s.x;py=s.y}}

function hpScale(){const m=G.t/60;return 1+m*.32+(m>10?(m-10)*.7:0)}
function makeEnemy(type,x,y,o){
  o=o||{};const d=ET[type]||{r:30,m:50,hp:1000,dmg:20,xp:100},el=!!o.elite,hs=hpScale();
  const e={type,x,y,vx:0,vy:0,r:d.r*(el?1.55:1),m:d.m*(el?3:1),hp:d.hp*hs*(el?9:1),dmg:d.dmg*(1+G.t/420)*(el?1.4:1),xp:d.xp*(el?12:1),
    elite:el,t:rnd(0,2),z:0,vz:0,ang:R()*TAU,pT:0,pdps:0,pAcc:0,slowT:0,stun:0,flash:0,dead:false,seed:R()*99,roll:0,boss:false,tier:o.tier==null?2:o.tier};
  e.e=e;
  if(type==='eel'){e.segs=[];for(let i=0;i<9;i++)e.segs.push({x,y,r:e.r*(1-i*.06),e})}
  if(type==='jelly'){e.tents=[];for(let i=0;i<4;i++)e.tents.push(vchain(6,x,y));e.pulse=0}
  if(type==='slime'){const tr=[.55,.8,1][e.tier];e.r*=tr;e.m*=tr*tr;e.hp*=tr;e.xp=Math.max(1,Math.round(e.xp*tr));e.ring=[];for(let i=0;i<12;i++)e.ring.push({o:0,v:0})}
  if(type==='drone'){e.orb=R()*TAU;e.t=rnd(1.5,3);e.ax=0;e.ay=0}
  if(type==='brute'){e.flails=[{ch:vchain(7,x,y),L:9,ball:9,side:1}];e.spin=1}
  if(type==='flea'){e.t=rnd(.3,1)}
  if(type==='burrower'){e.st=0;e.t=rnd(3,5);e.under=true}
  if(type==='pod'||type==='egg'){e.prop=true;e.ph=R()*9}
  e.maxhp=e.hp;
  return e;
}
function makeBoss(kind,x,y){
  const b=BOSSES[kind],hs=hpScale()*(G.endless?1.5:1);
  const e=makeEnemy('mite',x,y);Object.assign(e,{type:kind,boss:true,hp:b.hp*hs,maxhp:b.hp*hs,dmg:16*(1+G.t/500),xp:0,t:2,phase:0,elite:false});
  if(kind==='myriapod'){e.r=26;e.m=60;e.segs=[];for(let i=0;i<24;i++)e.segs.push({x,y,r:26-i*.5,e});e.lt=4}
  if(kind==='titan'){e.r=46;e.m=120;e.flails=[{ch:vchain(10,x,y),L:13,ball:18,side:1},{ch:vchain(10,x,y),L:13,ball:18,side:-1}];e.whirl=0;e.wt=8;e.spin=1}
  if(kind==='leviathan'){e.r=64;e.m=90;e.tents=[];for(let i=0;i<8;i++)e.tents.push(vchain(13,x,y));e.pulse=0;e.st=6}
  return e;
}

/* ---------- damage & death ---------- */
function hitEnemy(e,dmg,src,dx,dy,kb,quiet){
  if(e.dead)return;
  let crit=false;if(S.crit&&R()<S.crit){dmg*=2;crit=true}
  e.hp-=dmg;e.flash=.08;G.dmgBy[src]=(G.dmgBy[src]||0)+dmg;
  if(S.lifesteal)healPlayer(dmg*S.lifesteal);
  if(kb){const f=kb/e.m*(e.boss?.08:1);e.vx+=dx*f;e.vy+=dy*f}
  if(e.ring)for(let i=0;i<e.ring.length;i++){const a=i/e.ring.length*TAU;e.ring[i].v-=(Math.cos(a)*dx+Math.sin(a)*dy)*Math.min(3,dmg/10)}
  if(!quiet&&META.settings.nums&&G.texts.length<45&&(crit||R()<(dmg>=30?.35:dmg>=12?.18:.08)))G.texts.push({x:e.x+rnd(-6,6),y:e.y-e.r,vy:-50,t:.7,s:Math.round(dmg),crit});
  if(!quiet)sfx('hit');
  if(e.hp<=0)killEnemy(e,src);
}
function poison(e,dps,dur,src){e.pdps=Math.max(e.pdps,dps*S.dmg);e.pT=Math.max(e.pT,dur*S.dur);e.psrc=src}
function killEnemy(e,src){
  if(e.dead)return;
  if(e.prop){e.dead=true;G.propDead.add(e.pid);G.propLive.delete(e.pid);
    if(e.type==='pod'){G.pops.push({x:e.x,y:e.y,r:95,col:'154,230,90',t:0});for(let i=0;i<3;i++)G.puddles.push({x:e.x+rnd(-30,30),y:e.y+rnd(-30,30),r:32,dps:16,life:3,max:3,tick:0,rot:R()*TAU});
      for(let i=0;i<18;i++){const a=R()*TAU,s=rnd(80,320);spawnPart(e.x,e.y,Math.cos(a)*s,Math.sin(a)*s,rnd(.3,.7),'#a8f05a',rnd(2,5))}
      addDecal(e.x,e.y,40,'#3a6a1a');sfx('squish');hitstop(.03);shockwave(e.x,e.y,100,45*Math.sqrt(hpScale()),450,0,'bile')}
    else{for(let i=0;i<12;i++){const a=R()*TAU,s=rnd(60,200);spawnPart(e.x,e.y,Math.cos(a)*s,Math.sin(a)*s,rnd(.3,.6),'#f0e6c8',rnd(2,4))}sfx('squish');
      const r=R();if(r<.45){for(let i=0;i<6;i++)dropGem(e.x,e.y,3)}else if(r<.6)dropPickup('meat',e.x,e.y);else if(r<.66)dropPickup('magnet',e.x,e.y);else if(r<.7)dropPickup('rupture',e.x,e.y);
      else{for(let i=0;i<5;i++)G.enemies.push(makeEnemy('mite',e.x+rnd(-14,14),e.y+rnd(-14,14)));G.enemies.push(makeEnemy('tick',e.x,e.y));toast('It hatched')}}
    return}
  e.dead=true;G.kills++;G.combo++;G.comboT=2.2;
  G.pops.push({x:e.x,y:e.y,r:e.r*(e.boss?5:2),col:e.elite?'255,210,74':'255,235,225',t:0});
  if(e.elite)hitstop(.07);if(e.boss)hitstop(.15);
  const bl=BLOOD[e.type]||'#5a1020';
  const n=e.boss?60:Math.min(14,4+e.r*.4);
  for(let i=0;i<n;i++){const a=R()*TAU,s=rnd(40,e.boss?380:200);spawnPart(e.x,e.y,Math.cos(a)*s,Math.sin(a)*s,rnd(.3,.8),bl,rnd(1.5,e.boss?6:3.5))}
  addDecal(e.x,e.y,e.r*rnd(.9,1.5),bl);
  if(e.boss){for(let i=0;i<40;i++)dropGem(e.x+rnd(-60,60),e.y+rnd(-60,60),8);dropPickup('cyst',e.x,e.y,{boss:true});G.boss=null;G.bossKills++;$('boss').classList.add('hide');toast(BOSSES[e.type].name+' devoured');shake(14);sfx('evolve')}
  else{dropGem(e.x,e.y,e.xp);
    if(e.elite)dropPickup('cyst',e.x,e.y,{});
    else{const r=R();if(r<.012)dropPickup('meat',e.x,e.y);else if(r<.0145)dropPickup('magnet',e.x,e.y);else if(r<.0175)dropPickup('rupture',e.x,e.y)}}
  if(e.type==='slime'&&e.tier>0)for(let s=-1;s<=1;s+=2){const c=makeEnemy('slime',e.x+s*e.r*.5,e.y,{tier:e.tier-1});c.vx=s*220;c.vy=rnd(-80,80);G.enemies.push(c)}
  if(G.organs.spore&&G.organs.spore.evo&&e.cloudT>G.t-.3&&G.clouds.length<45){const p=organP('spore');G.clouds.push({x:e.x,y:e.y,r:p.rad*.75*S.area,dps:p.dps,life:p.dur*.7*S.dur,max:p.dur*.7*S.dur,tick:0,src:'spore'})}
  if(src==='brood'&&G.organs.brood&&G.organs.brood.evo&&G.larvae.length<60){for(let i=0;i<2;i++)spawnLarva(e.x,e.y,organP('brood'))}
  sfx(e.r>16?'squish':'kill');
}

/* ---------- per-species behaviour ---------- */
function steerTo(e,dx,dy,d,spd,acc,dt){const tx=dx/d*spd,ty=dy/d*spd;e.vx+=(tx-e.vx)*Math.min(1,acc*dt);e.vy+=(ty-e.vy)*Math.min(1,acc*dt)}
const AI={
  pod(e){e.vx=e.vy=0},egg(e){e.vx=e.vy=0},
  tick(e,dt,dx,dy,d,sm){ // darting zig-zag, latches on contact
    const z=Math.sin(G.t*7+e.seed)*.75;steerTo(e,dx-dy*z,dy+dx*z,d*1.25,ET.tick.spd*sm,5,dt);e.ang=Math.atan2(e.vy,e.vx)},
  burrower(e,dt,dx,dy,d,sm){ // underground pursuit -> telegraph -> erupt -> exposed -> dive
    e.t-=dt;
    if(e.st===0){e.under=true;const tx=dx+PL.vx*.4,ty=dy+PL.vy*.4,tl=hyp(tx,ty)||1;steerTo(e,tx,ty,tl,ET.burrower.spd*sm,3,dt);
      if(R()<.35&&onScreen(e.x,e.y,20))spawnPart(e.x+rnd(-9,9),e.y+rnd(-9,9),rnd(-40,40),rnd(-40,40),.5,'#4a2a1c',rnd(2,4));
      if(d<60||e.t<=0){e.st=1;e.t=.7;e.vx=e.vy=0;if(onScreen(e.x,e.y,0))tutorial('burrow')}}
    else if(e.st===1){e.vx=e.vy=0;if(e.t<=0){e.st=2;e.t=2.4;e.under=false;
      if(d<e.r+PL.r+34){hurtPlayer(e.dmg*1.3,e);PL.vx-=dx/d*380/S.mass;PL.vy-=dy/d*380/S.mass}
      for(let i=0;i<16;i++){const a=R()*TAU,s=rnd(80,260);spawnPart(e.x,e.y,Math.cos(a)*s,Math.sin(a)*s,rnd(.4,.8),i%3?'#4a2a1c':'#7a3424',rnd(2,5))}
      addDecal(e.x,e.y,e.r*2,'#120604');if(onScreen(e.x,e.y,0)){shake(5);sfx('pulse')}}}
    else if(e.st===2){steerTo(e,dx,dy,d,38*sm,2,dt);e.ang=Math.atan2(dy,dx);if(e.t<=0){e.st=3;e.t=.35}}
    else{e.vx*=.8;e.vy*=.8;if(e.t<=0){e.st=0;e.t=rnd(4,6);e.under=true}}},
  mite(e,dt,dx,dy,d,sm){ // flocking skitter with a sideways wiggle
    const w=Math.sin(G.t*9+e.seed)*.55,px=-dy/d,py=dx/d;steerTo(e,dx+px*w*d,dy+py*w*d,d*1.15,ET.mite.spd*sm,4,dt);e.ang=Math.atan2(e.vy,e.vx)},
  flea(e,dt,dx,dy,d,sm){ // crouch, then ballistic leap; untouchable mid-air
    if(e.z>0||e.vz>0){e.z+=e.vz*dt;e.vz-=1300*dt;if(e.z<=0){e.z=0;e.vz=0;e.vx*=.15;e.vy*=.15;e.t=rnd(.45,1);e.squash=1;if(onScreen(e.x,e.y,0))sfx('land')}}
    else{const f=Math.exp(-8*dt);e.vx*=f;e.vy*=f;e.t-=dt*sm;e.squash=Math.max(0,(e.squash||0)-dt*4);
      if(e.t<=0){const lead=.22,tx=PL.x+PL.vx*lead-e.x,ty=PL.y+PL.vy*lead-e.y,td=hyp(tx,ty)||1,flight=.52,dist=Math.min(td,300);e.vx=tx/td*dist/flight;e.vy=ty/td*dist/flight;e.vz=1300*flight/2;e.z=.1;e.ang=Math.atan2(ty,tx)}}},
  slime(e,dt,dx,dy,d,sm){ // soft body; little hops that squash the ring
    const f=Math.exp(-3.2*dt);e.vx*=f;e.vy*=f;e.t-=dt*sm;
    if(e.t<=0){e.t=rnd(.6,.9);const s=(110+60*(2-e.tier))*sm;e.vx+=dx/d*s;e.vy+=dy/d*s;for(let i=0;i<e.ring.length;i++){const a=i/e.ring.length*TAU;e.ring[i].v+=(Math.cos(a)*dx+Math.sin(a)*dy)/d*2.5-.8}}
    for(const p of e.ring){p.v+=(-p.o*140-p.v*6)*dt;p.o+=p.v*dt}},
  roller(e,dt,dx,dy,d,sm){ // momentum: limited turn rate, low friction, elastic bounces
    const want=Math.atan2(dy,dx);let da=((want-e.ang+Math.PI*3)%TAU)-Math.PI;e.ang+=clamp(da,-1.3*dt,1.3*dt);
    e.vx+=Math.cos(e.ang)*420*sm*dt;e.vy+=Math.sin(e.ang)*420*sm*dt;const f=Math.exp(-.55*dt);e.vx*=f;e.vy*=f;
    const sp=hyp(e.vx,e.vy);if(sp>ET.roller.spd*sm){e.vx*=ET.roller.spd*sm/sp;e.vy*=ET.roller.spd*sm/sp}e.roll+=sp*dt},
  jelly(e,dt,dx,dy,d,sm){ // jet pulse then drift
    const f=Math.exp(-1.5*dt);e.vx*=f;e.vy*=f;e.t-=dt*sm;e.pulse=Math.max(0,e.pulse-dt*2.5);
    if(e.t<=0){e.t=rnd(1.1,1.5);const a=Math.atan2(dy,dx)+rnd(-.35,.35);e.vx+=Math.cos(a)*250;e.vy+=Math.sin(a)*250;e.pulse=1;e.ang=a}
    tentStep(e,dt,4,e.r*.55)},
  eel(e,dt,dx,dy,d,sm){ // head steers on a sine; body follows
    const want=Math.atan2(dy,dx)+Math.sin(G.t*4.5+e.seed)*.85;let da=((want-e.ang+Math.PI*3)%TAU)-Math.PI;e.ang+=clamp(da,-3*dt,3*dt);
    steerTo(e,Math.cos(e.ang),Math.sin(e.ang),1,ET.eel.spd*sm,5,dt)},
  drone(e,dt,dx,dy,d,sm){ // underdamped hover controller: overshoots and sways
    e.orb+=dt*.5;const a=Math.atan2(-dy,-dx)+Math.sin(e.orb)*.6,R0=240,tx=PL.x+Math.cos(a)*R0,ty=PL.y+Math.sin(a)*R0;
    e.ax=(tx-e.x)*5.5-e.vx*1.3;e.ay=(ty-e.y)*5.5-e.vy*1.3;const al=hyp(e.ax,e.ay),mx=700;if(al>mx){e.ax*=mx/al;e.ay*=mx/al}
    e.vx+=e.ax*dt*sm;e.vy+=e.ay*dt*sm;e.t-=dt*sm;e.aim=e.t<.65;
    if(e.t<=0&&d<520){e.t=rnd(2.2,3);const sp=300;G.eproj.push({x:e.x,y:e.y,vx:dx/d*sp,vy:dy/d*sp,r:5,dmg:e.dmg,life:3});if(onScreen(e.x,e.y,0))sfx('shot')}},
  brute(e,dt,dx,dy,d,sm){ // heavy walker, whirls a flail on a verlet chain
    steerTo(e,dx,dy,d,ET.brute.spd*sm,2,dt);e.ang=Math.atan2(dy,dx);flailStep(e,dt,900)},
  myriapod(e,dt,dx,dy,d,sm){
    e.lt-=dt;
    if(e.lunge>0){e.lunge-=dt;const want=Math.atan2(dy,dx);let da=((want-e.ang+Math.PI*3)%TAU)-Math.PI;e.ang+=clamp(da,-.9*dt,.9*dt);steerTo(e,Math.cos(e.ang),Math.sin(e.ang),1,400,6,dt)}
    else{const want=Math.atan2(dy,dx)+Math.sin(G.t*2.5)*.7;let da=((want-e.ang+Math.PI*3)%TAU)-Math.PI;e.ang+=clamp(da,-2.2*dt,2.2*dt);steerTo(e,Math.cos(e.ang),Math.sin(e.ang),1,e.lt<.7?40:165,4,dt);
      if(e.lt<=0){e.lt=rnd(4,6);e.lunge=1;sfx('dash');shake(5)}}},
  titan(e,dt,dx,dy,d,sm){
    e.wt-=dt;if(e.wt<=0){if(e.whirl>0){e.whirl=0;e.wt=rnd(7,9)}else{e.whirl=4;e.wt=4;toast('The Titan spins up');sfx('boss')}}
    if(e.whirl>0)e.whirl-=dt;
    steerTo(e,dx,dy,d,(e.whirl>0?90:52)*sm,1.5,dt);e.ang=Math.atan2(dy,dx);flailStep(e,dt,e.whirl>0?3200:1100)},
  leviathan(e,dt,dx,dy,d,sm){
    const f=Math.exp(-1.2*dt);e.vx*=f;e.vy*=f;e.t-=dt;e.pulse=Math.max(0,e.pulse-dt*2);
    if(e.t<=0){e.t=1.7;const a=Math.atan2(dy,dx);e.vx+=Math.cos(a)*200;e.vy+=Math.sin(a)*200;e.pulse=1;e.ang=a}
    e.st-=dt;if(e.st<=0){e.st=7;for(let i=0;i<4;i++){const j=makeEnemy('jelly',e.x+rnd(-40,40),e.y+rnd(-40,40));j.vx=rnd(-300,300);j.vy=rnd(-300,300);G.enemies.push(j)}}
    tentStep(e,dt,13,e.r*.38,true)},
};
function tentStep(e,dt,n,L,grab){
  const back=e.ang+Math.PI,k=e.tents.length;
  for(let i=0;i<k;i++){const ch=e.tents[i],a=back+(i/(k-1||1)-.5)*(grab?3.6:1.6);ch[0].x=e.x+Math.cos(a)*e.r*.8;ch[0].y=e.y+Math.sin(a)*e.r*.8;ch[0].px=ch[0].x;ch[0].py=ch[0].y;
    let ax=0,ay=0;
    if(grab){const tip=ch[ch.length-1],dx=PL.x-tip.x,dy=PL.y-tip.y,d=hyp(dx,dy)||1;if(d<420){ax=dx/d*1500*(.5+.5*Math.sin(G.t*1.7+i));ay=dy/d*1500*(.5+.5*Math.sin(G.t*1.7+i))}}
    vstep(ch,ax+Math.sin(G.t*3+i)*200,ay+Math.cos(G.t*2.6+i)*200,dt,grab?.94:.9);vcons(ch,L*(grab?1.15:.45),2)}
}
function flailStep(e,dt,spin){
  for(const fl of e.flails){
    const ha=e.ang+fl.side*1.2,hx=e.x+Math.cos(ha)*e.r*.9,hy=e.y+Math.sin(ha)*e.r*.9,ch=fl.ch;
    ch[0].x=hx;ch[0].y=hy;ch[0].px=hx;ch[0].py=hy;
    const b=ch[ch.length-1],rx=b.x-e.x,ry=b.y-e.y,rl=hyp(rx,ry)||1;
    vstep(ch,0,0,dt,.995,1);b.x+=(-ry/rl*fl.side*e.spin)*spin*dt*dt;b.y+=(rx/rl*fl.side*e.spin)*spin*dt*dt;
    vcons(ch,fl.L,3,true);
    fl.spd=hyp(b.x-b.px,b.y-b.py)/dt;
    collideRocks({get x(){return b.x},set x(v){b.x=v},get y(){return b.y},set y(v){b.y=v},r:fl.ball,vx:0,vy:0},0);
    // the ball is a real mass: hurts on fast contact
    const dx=PL.x-b.x,dy=PL.y-b.y,d=hyp(dx,dy);
    if(d<PL.r+fl.ball&&fl.spd>140){hurtPlayer(e.dmg*(e.boss?1.2:1)*clamp(fl.spd/400,.6,1.6),e);const k=fl.spd*.6/S.mass;PL.vx+=dx/(d||1)*k;PL.vy+=dy/(d||1)*k}
    if(G.t%0.25<dt){hQuery(b.x,b.y,fl.ball+30,o=>{const q=o.e;if(q===e||q.dead||q.boss)return;if(hyp(o.x-b.x,o.y-b.y)<o.r+fl.ball&&fl.spd>160){q.vx+=(b.x-b.px)/dt*.4/q.m;q.vy+=(b.y-b.py)/dt*.4/q.m}})}
  }
}

/* ---------- update all ---------- */
function enemiesStep(dt){
  const[hw,hh]=viewHalf(),far=Math.max(hw,hh)*2+420;
  let nearest=null,nd=1e9,tm=0,nl=0;
  const shakeOff=PL.dashT>0||PL.acc>700;
  for(const e of G.enemies){
    if(e.dead)continue;
    e.flash-=dt;e.slowT-=dt;
    if(e.pT>0){e.pT-=dt;e.pAcc+=dt;if(e.pAcc>=.3){e.pAcc=0;hitEnemy(e,e.pdps*.3,e.psrc||'spore',0,0,0,true);if(e.dead)continue}}
    let dx=PL.x-e.x,dy=PL.y-e.y;const d=hyp(dx,dy)||1;
    if(e.prop){if(d>far){e.dead=true;G.propLive.delete(e.pid)}continue}
    if(e.latched){ // riding the player: drinks, and its weight is added to the body we have to haul
      if(shakeOff&&(PL.dashT>0||R()<(PL.acc-700)/1500*.3)){detachTick(e);continue}
      e.la+=dt*.5;e.x=PL.x+Math.cos(e.la)*PL.r*.95;e.y=PL.y+Math.sin(e.la)*PL.r*.95;e.vx=PL.vx;e.vy=PL.vy;
      e.dr-=dt;if(e.dr<=0){e.dr=.5;drainPlayer(e.dmg*.5);e.fat=Math.min(1.9,(e.fat||1)+.06)}
      tm+=.28*(e.fat||1)*(e.elite?2.5:1);nl++;continue;
    }
    if(d<nd&&!(e.z>20)&&!e.under){nd=d;nearest=e}
    if(d>far&&!e.boss){const a=Math.atan2(PL.vy,PL.vx)+rnd(-1,1),rr=Math.max(hw,hh)+120;e.x=PL.x+Math.cos(a)*rr;e.y=PL.y+Math.sin(a)*rr;if(e.segs)for(const s of e.segs){s.x=e.x;s.y=e.y}continue}
    const sm=e.slowT>0?.45:1;
    if(e.held||e.thrownT>0){e.thrownT-=dt;e.stun-=dt;const f=Math.exp(-(e.held?.5:1.1)*dt);e.vx*=f;e.vy*=f}
    else if(e.stun>0){e.stun-=dt;const f=Math.exp(-4*dt);e.vx*=f;e.vy*=f}
    else AI[e.type](e,dt,dx,dy,d,sm);
    e.x+=e.vx*dt;e.y+=e.vy*dt;
    if(!(e.z>0)&&!e.under){const h=collideRocks(e,e.type==='roller'?.85:e.type==='slime'?.4:e.thrownT>0?.5:.05);
      if(e.thrownT>0&&h>160){hitEnemy(e,(6+h*.08*Math.pow(e.m,.4))*S.dmg,'hurl',0,0,0);shake(3);sfx('land')}
      else if(h>120&&e.type==='roller'&&onScreen(e.x,e.y,0))sfx('land')}
    if(e.segs)follow(e.segs,e.x,e.y,e.boss?e.r*.95:e.r*1.15);
  }
  PL.tickMass=tm;G.nLatched=nl;G.nearest=nearest;
  // spatial hash: bodies and body-segments (burrowers underground are untouchable)
  hClear();
  for(const e of G.enemies){if(e.dead||e.under)continue;hAdd(e);if(e.segs)for(const s of e.segs)hAdd(s)}
  // separation: heavy things shove light things; props are immovable
  for(const e of G.enemies){
    if(e.dead||e.z>0||e.boss||e.prop||e.latched||e.under)continue;
    hQuery(e.x,e.y,e.r+30,o=>{if(o===e||o.e===e||o.e.z>0||o.e.latched)return;const dx=e.x-o.x,dy=e.y-o.y,m=e.r+o.r,d2=dx*dx+dy*dy;if(d2>=m*m||d2<1e-6)return;
      const d=Math.sqrt(d2),pen=m-d,w=o.e.prop?1:o.e.m/(e.m+o.e.m)*(o.e.boss?1:.85);e.x+=dx/d*pen*w;e.y+=dy/d*pen*w;
      if(e.type==='roller'||o.e.type==='roller'||o.e.prop){const rv=(o.e.vx-e.vx)*dx/d+(o.e.vy-e.vy)*dy/d;if(rv>0){e.vx+=dx/d*rv*w;e.vy+=dy/d*rv*w}}});
  }
  // momentum weapons: anything you are whirling or have thrown smashes into whatever it meets
  for(const e of G.enemies){
    if(e.dead||!(e.held||e.thrownT>0))continue;const sp=hyp(e.vx,e.vy);if(sp<170)continue;
    hQuery(e.x,e.y,e.r+40,o=>{const q=o.e;if(q===e||q.dead||q.latched||(q.smashT||0)>G.t)return;if(hyp(o.x-e.x,o.y-e.y)>=o.r+e.r)return;q.smashT=G.t+.25;
      const dmg=(8+Math.pow(e.m,.6)*sp*.05)*S.dmg;hitEnemy(q,dmg,'hurl',e.vx/sp,e.vy/sp,sp*Math.min(e.m,8)*.5);hitEnemy(e,dmg*.4,'hurl',0,0,0,true);
      e.vx*=.82;e.vy*=.82;hitstop(.02);shake(2+Math.min(6,dmg*.04))});
  }
  // contact with the player
  hQuery(PL.x,PL.y,PL.r+70,o=>{
    const e=o.e;if(e.dead||e.z>14||e.latched||e.held)return;const dx=PL.x-o.x,dy=PL.y-o.y,m=PL.r+o.r,d=hyp(dx,dy);if(d>=m||d<1e-4)return;
    const nx=dx/d,ny=dy/d,pen=m-d,tm2=S.mass+e.m,wp=e.m/tm2,we=S.mass/tm2;
    PL.x+=nx*pen*wp;PL.y+=ny*pen*wp;if(o===e&&!e.prop){e.x-=nx*pen*we;e.y-=ny*pen*we}
    const rv=(e.vx-PL.vx)*nx+(e.vy-PL.vy)*ny;if(rv>0){PL.vx+=nx*rv*wp;PL.vy+=ny*rv*wp;e.vx-=nx*rv*we;e.vy-=ny*rv*we}
    if(e.thrownT>0)return;
    // lunge = battering ram
    if(PL.dashT>0){if(!e.ramT||e.ramT<G.t){e.ramT=G.t+.3;const sp=hyp(PL.vx,PL.vy);hitEnemy(e,(8+sp*.03)*S.mass*S.dmg,'lunge',-nx,-ny,sp*S.mass*.8)}return}
    if(e.prop)return;
    if(e.type==='tick'&&G.nLatched<8){latchTick(e);return}
    if(G.organs.maw&&!e.boss){const p=organP('maw');if(e.hp<=p.thr*S.dmg*(e.elite?.3:1)){devour(e,p);return}}
    hurtPlayer(e.dmg,e);
  });
  for(const b of G.eproj){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(hyp(b.x-PL.x,b.y-PL.y)<PL.r+b.r){b.life=0;hurtPlayer(b.dmg,null)}}
  G.eproj=G.eproj.filter(b=>b.life>0);
  // leviathan tentacle tips
  if(G.boss&&G.boss.tents&&G.boss.type==='leviathan')for(const ch of G.boss.tents){const t=ch[ch.length-1];if(hyp(t.x-PL.x,t.y-PL.y)<PL.r+10)hurtPlayer(G.boss.dmg*.6,G.boss)}
  if(G.enemies.some(e=>e.dead))G.enemies=G.enemies.filter(e=>!e.dead);
}
function latchTick(e){e.latched=true;e.la=Math.atan2(e.y-PL.y,e.x-PL.x);e.dr=.5;e.fat=e.fat||1;sfx('bite');tutorial('tick')}
function detachTick(e){e.latched=false;const a=e.la,r=PL.r+e.r+4;e.x=PL.x+Math.cos(a)*r;e.y=PL.y+Math.sin(a)*r;e.vx=PL.vx*.4+Math.cos(a)*340;e.vy=PL.vy*.4+Math.sin(a)*340;e.stun=.8;e.thrownT=.6;hitEnemy(e,10*S.dmg,'lunge',0,0,0)}
function devour(e,p){
  e.hp=0;e.dead=true;G.kills++;G.dmgBy.maw=(G.dmgBy.maw||0)+1;healPlayer(p.heal);dropGem(e.x,e.y,e.xp);PL.biteT=.25;sfx('bite');
  for(let i=0;i<6;i++)spawnPart(e.x,e.y,(PL.x-e.x)*3+rnd(-60,60),(PL.y-e.y)*3+rnd(-60,60),.3,BLOOD[e.type],rnd(2,3));
}

/* ---------- spawning director ---------- */
function ringPos(extra){const[hw,hh]=viewHalf(),a=R()*TAU,r=hyp(hw,hh)+40+(extra||0);return[PL.x+Math.cos(a)*r,PL.y+Math.sin(a)*r,a]}
function pickW(w){let s=0;for(const k in w)s+=w[k];let r=R()*s;for(const k in w){r-=w[k];if(r<=0)return k}return'mite'}
function spawnOne(type,elite){
  const[x,y]=ringPos(type==='brute'?60:0);
  if(type==='mite'&&!elite){const n=3+(R()*5|0);for(let i=0;i<n;i++)G.enemies.push(makeEnemy('mite',x+rnd(-30,30),y+rnd(-30,30)))}
  else G.enemies.push(makeEnemy(type,x,y,{elite}));
}
function director(dt){
  G.propT-=dt;if(G.propT<=0){G.propT=.5;const[hw,hh]=viewHalf();forChunks(PL.x-hw-220,PL.y-hh-220,PL.x+hw+220,PL.y+hh+220,c=>{for(const p of c.props){if(G.propDead.has(p.id)||G.propLive.has(p.id))continue;const e=makeEnemy(p.k,p.x,p.y);e.pid=p.id;G.propLive.add(p.id);G.enemies.push(e);if(p.k==='pod'&&G.t>5)tutorial('pod')}})}
  const t=G.t,min=t/60,cap=(TOUCH||!META.settings.hi)?240:380;
  let rate=1.1+min*1.3+(G.endless?Math.max(0,min-10)*1.8:0);if(G.boss)rate*=.4;
  G.spawnAcc+=dt*rate;
  while(G.spawnAcc>=1){G.spawnAcc--;if(G.enemies.length<cap)spawnOne(pickW(spawnWeights(min)))}
  const ev=(at,fn)=>{if(t>=at&&!G.ev[at]){G.ev[at]=1;fn()}};
  if(t>40&&t-G.lastElite>48&&!G.boss){G.lastElite=t;const w=spawnWeights(min);delete w.mite;spawnOne(pickW(Object.keys(w).length?w:{flea:1}),true);toast('An elite approaches')}
  for(const at of[90,270,450,720])ev(at,()=>{toast('The swarm closes in');for(let i=0;i<48;i++){const a=i/48*TAU;G.enemies.push(makeEnemy('mite',PL.x+Math.cos(a)*460,PL.y+Math.sin(a)*460))}});
  for(const at of[330,500,660])ev(at,()=>{toast('Stampede');const a=R()*TAU,px=-Math.sin(a),py=Math.cos(a);for(let i=0;i<12;i++){const o=(i-5.5)*36,x=PL.x+Math.cos(a)*620+px*o,y=PL.y+Math.sin(a)*620+py*o,e=makeEnemy('roller',x,y);e.ang=a+Math.PI;e.vx=-Math.cos(a)*200;e.vy=-Math.sin(a)*200;G.enemies.push(e)}});
  const boss=(at,k)=>ev(at,()=>{const[x,y]=ringPos(120);const b=makeBoss(k,x,y);G.enemies.push(b);G.boss=b;$('boss').classList.remove('hide');$('bossName').textContent=BOSSES[k].name;toast(BOSSES[k].name+' wakes');sfx('boss');shake(8)});
  boss(180,'myriapod');boss(360,'titan');boss(540,'leviathan');
  if(G.endless){const k=Math.floor((t-600)/150);if(k>=0&&!G.ev['e'+k]&&!G.boss){G.ev['e'+k]=1;const kinds=['myriapod','titan','leviathan'],kk=kinds[k%3],[x,y]=ringPos(120),b=makeBoss(kk,x,y);G.enemies.push(b);G.boss=b;$('boss').classList.remove('hide');$('bossName').textContent=BOSSES[kk].name;toast(BOSSES[kk].name+' returns');sfx('boss')}}
  if(t>=600&&!G.endless&&!G.won){G.won=true;endRun(true)}
}

/* ---------- rendering ---------- */
function drawEnemies(){
  const[hw,hh]=viewHalf(),vis=e=>Math.abs(e.x-cam.x)<hw+120&&Math.abs(e.y-cam.y)<hh+120;
  // batched shadows
  ctx.fillStyle='rgba(0,0,0,.33)';ctx.beginPath();
  for(const e of G.enemies){if(!vis(e)||e.latched||e.under)continue;const s=e.z>0?Math.max(.4,1-e.z/160):1;ctx.moveTo(e.x+4+e.r*s,e.y+6);ctx.ellipse(e.x+4,e.y+6,e.r*s,e.r*.7*s,0,0,TAU)}
  ctx.fill();
  for(const e of G.enemies){if((!vis(e)&&!e.boss)||e.latched)continue;
    if((e.thrownT>0||e.held)&&hyp(e.vx,e.vy)>200){ctx.strokeStyle='rgba(255,240,230,.22)';ctx.lineWidth=e.r*1.6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(e.x-e.vx*.07,e.y-e.vy*.07);ctx.stroke()}
    DRAW[e.type](e);
    if(e.elite||e.boss){ctx.strokeStyle=e.boss?'rgba(255,80,100,.5)':'rgba(255,210,74,.75)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(e.x,e.y-(e.z||0),e.r+5+Math.sin(G.t*6)*2,0,TAU);ctx.stroke()}
    if(e.elite){const f=e.hp/e.maxhp;ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(e.x-e.r,e.y+e.r+8,e.r*2,3);ctx.fillStyle='#ffd24a';ctx.fillRect(e.x-e.r,e.y+e.r+8,e.r*2*f,3)}
    if(e.pT>0&&R()<.3){ctx.fillStyle='rgba(180,240,80,.7)';ctx.beginPath();ctx.arc(e.x+rnd(-e.r,e.r),e.y+rnd(-e.r,e.r)-(e.z||0),2,0,TAU);ctx.fill()}}
  for(const b of G.eproj){ctx.fillStyle='#ffcf6a';ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,TAU);ctx.fill();ctx.strokeStyle='rgba(255,180,60,.4)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.x-b.vx*.05,b.y-b.vy*.05);ctx.stroke()}
}
const fc=(e,c)=>e.flash>0?'#fff':c;
function drawLatched(){for(const e of G.enemies)if(e.latched&&!e.dead)DRAW.tick(e)}
const DRAW={
  tick(e){const r=e.r*(e.fat||1),a=e.latched?e.la+Math.PI:e.ang,c=Math.cos(a),s=Math.sin(a),w=Math.sin(G.t*24+e.seed)*.4;
    ctx.strokeStyle='#1a0a10';ctx.lineWidth=1.3;ctx.beginPath();for(let i=0;i<4;i++)for(const sd of[-1,1]){const la=a+sd*(1.1+i*.35)+w*sd;ctx.moveTo(e.x,e.y);ctx.lineTo(e.x+Math.cos(la)*r*1.5,e.y+Math.sin(la)*r*1.5)}ctx.stroke();
    const g=ctx.createRadialGradient(e.x-r*.3,e.y-r*.3,1,e.x,e.y,r);g.addColorStop(0,e.flash>0?'#fff':e.latched?'#c0406a':'#8a6070');g.addColorStop(1,fc(e,e.elite?'#7a6a20':COL.tick));
    ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(e.x-c*r*.2,e.y-s*r*.2,r,r*.82,a,0,TAU);ctx.fill();ctx.fillStyle='#1a0a10';ctx.beginPath();ctx.arc(e.x+c*r*.75,e.y+s*r*.75,r*.35,0,TAU);ctx.fill()},
  burrower(e){
    if(e.st===0){const a=Math.atan2(e.vy,e.vx);ctx.save();ctx.translate(e.x,e.y);ctx.rotate(a);ctx.fillStyle='rgba(30,12,8,.85)';ctx.beginPath();ctx.ellipse(0,0,e.r*1.3,e.r*.8,0,0,TAU);ctx.fill();
      ctx.fillStyle='#4a2a1c';for(let i=0;i<7;i++){const q=i/7*TAU+G.t*3;ctx.beginPath();ctx.arc(Math.cos(q)*e.r*1.1,Math.sin(q)*e.r*.7,3,0,TAU);ctx.fill()}ctx.restore();return}
    if(e.st===1){const k=1-e.t/.7;ctx.strokeStyle=`rgba(255,110,50,${.4+k*.5})`;ctx.lineWidth=2+k*2;ctx.beginPath();for(let i=0;i<8;i++){const a=i/8*TAU+e.seed;ctx.moveTo(e.x,e.y);ctx.lineTo(e.x+Math.cos(a)*(e.r+28)*k,e.y+Math.sin(a)*(e.r+28)*k)}ctx.stroke();
      ctx.beginPath();ctx.arc(e.x,e.y,(e.r+30)*(.5+k*.5),0,TAU);ctx.stroke();return}
    const k=e.st===3?Math.max(0,e.t/.35):Math.min(1,(2.4-e.t)*6),r=e.r*k;if(r<1)return;
    ctx.fillStyle=fc(e,COL.burrower);ctx.beginPath();ctx.arc(e.x,e.y,r*1.2,0,TAU);ctx.fill();ctx.fillStyle='#16040a';ctx.beginPath();ctx.arc(e.x,e.y,r*.8,0,TAU);ctx.fill();
    ctx.fillStyle='#f0e2c8';for(let i=0;i<10;i++){const a=i/10*TAU+G.t*.8,c=Math.cos(a),s=Math.sin(a);ctx.beginPath();ctx.moveTo(e.x+c*r*.8-s*3,e.y+s*r*.8+c*3);ctx.lineTo(e.x+c*r*.35,e.y+s*r*.35);ctx.lineTo(e.x+c*r*.8+s*3,e.y+s*r*.8-c*3);ctx.fill()}},
  pod(e){const r=e.r*(1+.06*Math.sin(G.t*3+e.ph));const g=ctx.createRadialGradient(e.x-r*.3,e.y-r*.4,1,e.x,e.y,r);g.addColorStop(0,e.flash>0?'#fff':'#e8ffb0');g.addColorStop(.6,'rgba(120,200,60,.85)');g.addColorStop(1,'rgba(40,90,20,.9)');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(e.x,e.y,r,0,TAU);ctx.fill();ctx.strokeStyle='rgba(40,70,20,.7)';ctx.lineWidth=1.2;ctx.beginPath();for(let i=0;i<5;i++){const a=i*1.26+e.ph;ctx.moveTo(e.x,e.y+r);ctx.quadraticCurveTo(e.x+Math.cos(a)*r*.6,e.y+Math.sin(a)*r*.6,e.x+Math.cos(a)*r,e.y+Math.sin(a)*r)}ctx.stroke()},
  egg(e){for(let i=0;i<6;i++){const a=i*1.05+e.ph,ex=e.x+Math.cos(a)*e.r*.55*(i?1:0),ey=e.y+Math.sin(a)*e.r*.45*(i?1:0),er=e.r*(i?.42:.5);
    ctx.fillStyle=e.flash>0?'#fff':'#e8dcc0';ctx.beginPath();ctx.ellipse(ex,ey,er,er*1.15,a,0,TAU);ctx.fill();ctx.fillStyle=`rgba(120,40,40,${.25+.15*Math.sin(G.t*4+i)})`;ctx.beginPath();ctx.arc(ex+1,ey+1,er*.4,0,TAU);ctx.fill()}},
  mite(e){const c=Math.cos(e.ang),s=Math.sin(e.ang),r=e.r,w=Math.sin(G.t*30+e.seed)*.5;ctx.strokeStyle='#2a2a14';ctx.lineWidth=1.2;ctx.beginPath();
    for(let i=-1;i<=1;i++)for(const sd of[-1,1]){const bx=e.x+c*i*r*.4,by=e.y+s*i*r*.4,la=e.ang+sd*(1.6+i*.35+w*sd*i);ctx.moveTo(bx,by);ctx.lineTo(bx+Math.cos(la)*r*1.3,by+Math.sin(la)*r*1.3)}ctx.stroke();
    ctx.fillStyle=fc(e,e.elite?'#c8b060':COL.mite);ctx.beginPath();ctx.ellipse(e.x,e.y,r,r*.7,e.ang,0,TAU);ctx.fill();ctx.fillStyle='#1a1a0a';ctx.beginPath();ctx.arc(e.x+c*r*.7,e.y+s*r*.7,r*.35,0,TAU);ctx.fill()},
  flea(e){const y=e.y-e.z,sc=1+e.z/180,r=e.r*sc,sq=1-(e.squash||0)*.3+(e.t<.2&&!e.z?.25:0);ctx.save();ctx.translate(e.x,y);ctx.rotate(e.ang);ctx.scale(1/sq,sq);
    ctx.strokeStyle='#2a1808';ctx.lineWidth=2;ctx.beginPath();for(const sd of[-1,1]){ctx.moveTo(-r*.3,sd*r*.4);ctx.lineTo(-r*1.2,sd*r*1.1);ctx.lineTo(-r*.6,sd*r*1.5)}ctx.stroke();
    const g=ctx.createRadialGradient(-r*.2,-r*.3,1,0,0,r);g.addColorStop(0,e.flash>0?'#fff':'#c08a5a');g.addColorStop(1,fc(e,COL.flea));ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,r,r*.75,0,0,TAU);ctx.fill();ctx.restore()},
  slime(e){const n=e.ring.length,r=e.r;ctx.fillStyle=e.flash>0?'rgba(255,255,255,.9)':(e.elite?'rgba(220,210,90,.7)':'rgba(90,210,130,.62)');ctx.beginPath();
    for(let i=0;i<=n;i++){const a=i/n*TAU,rr=r*(1+e.ring[i%n].o*.35),x=e.x+Math.cos(a)*rr,y=e.y+Math.sin(a)*rr;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.fill();
    ctx.fillStyle='rgba(20,80,40,.7)';ctx.beginPath();ctx.arc(e.x+e.vx*.02,e.y+e.vy*.02,r*.3,0,TAU);ctx.fill();ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.ellipse(e.x-r*.35,e.y-r*.4,r*.25,r*.14,-.6,0,TAU);ctx.fill()},
  roller(e){const r=e.r;ctx.save();ctx.translate(e.x,e.y);ctx.rotate(e.ang);const g=ctx.createLinearGradient(0,-r,0,r);g.addColorStop(0,e.flash>0?'#fff':'#8a96a0');g.addColorStop(1,fc(e,'#2a3238'));ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,r*1.15,r,0,0,TAU);ctx.fill();
    ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<5;i++){const xx=((i*r*.5-e.roll*.6)%(r*2.5)+r*2.5)%(r*2.5)-r*1.25;const h=r*Math.sqrt(Math.max(0,1-(xx/(r*1.15))**2));ctx.moveTo(xx,-h);ctx.lineTo(xx,h)}ctx.stroke();ctx.restore()},
  jelly(e){drawTents(e,'rgba(220,160,255,.45)',1.6);const r=e.r,sq=1-e.pulse*.3;ctx.save();ctx.translate(e.x,e.y);ctx.rotate(e.ang);ctx.scale(sq,1/sq);
    const g=ctx.createRadialGradient(r*.2,0,1,0,0,r);g.addColorStop(0,e.flash>0?'#fff':'rgba(255,220,255,.9)');g.addColorStop(.6,e.elite?'rgba(240,200,90,.6)':'rgba(190,120,255,.55)');g.addColorStop(1,'rgba(120,60,200,.2)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();
    ctx.strokeStyle='rgba(255,230,255,.5)';ctx.lineWidth=1;ctx.beginPath();for(let i=0;i<4;i++){ctx.moveTo(0,0);ctx.lineTo(Math.cos(i*1.57+.78)*r*.8,Math.sin(i*1.57+.78)*r*.8)}ctx.stroke();ctx.restore()},
  eel(e){drawSnake(e,e.elite?'#7a6a2a':COL.eel,'#9ad0b8',false)},
  drone(e){const r=e.r,tx=clamp(e.ax/1400,-.35,.35),ty=clamp(e.ay/1400,-.35,.35);ctx.save();ctx.translate(e.x,e.y);ctx.transform(1+Math.abs(tx)*.3,ty*.3,tx*.3,1+Math.abs(ty)*.3,0,0);
    ctx.strokeStyle=fc(e,e.elite?'#c8a850':COL.drone);ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-r,-r);ctx.lineTo(r,r);ctx.moveTo(r,-r);ctx.lineTo(-r,r);ctx.stroke();
    for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){ctx.fillStyle='rgba(200,210,220,.18)';ctx.beginPath();ctx.arc(a*r,b*r,r*.6,0,TAU);ctx.fill();ctx.strokeStyle='rgba(220,230,240,.6)';ctx.lineWidth=1.2;const s=G.t*40;ctx.beginPath();ctx.moveTo(a*r+Math.cos(s)*r*.55,b*r+Math.sin(s)*r*.55);ctx.lineTo(a*r-Math.cos(s)*r*.55,b*r-Math.sin(s)*r*.55);ctx.stroke()}
    ctx.fillStyle=fc(e,'#3a3e44');ctx.beginPath();ctx.arc(0,0,r*.55,0,TAU);ctx.fill();ctx.fillStyle=e.aim?'#ff3a3a':'#ff7a3a';ctx.beginPath();ctx.arc(0,0,r*.22,0,TAU);ctx.fill();ctx.restore();
    if(e.aim){ctx.strokeStyle=`rgba(255,60,60,${.3+.5*Math.sin(G.t*30)**2})`;ctx.lineWidth=1;ctx.setLineDash([6,6]);ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(PL.x,PL.y);ctx.stroke();ctx.setLineDash([])}},
  brute(e){drawFlails(e);drawBruteBody(e,e.elite?'#a08a50':COL.brute)},
  myriapod(e){drawSnake(e,COL.myriapod,'#e0a060',true);if(e.lt<.7&&!(e.lunge>0)){ctx.strokeStyle='rgba(255,60,60,.7)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,e.r+10+Math.sin(G.t*40)*3,0,TAU);ctx.stroke()}},
  titan(e){drawFlails(e);drawBruteBody(e,COL.titan)},
  leviathan(e){drawTents(e,'rgba(200,140,255,.55)',5);const r=e.r,sq=1-e.pulse*.22;ctx.save();ctx.translate(e.x,e.y);ctx.rotate(e.ang);ctx.scale(sq,1/sq);
    const g=ctx.createRadialGradient(r*.25,0,4,0,0,r);g.addColorStop(0,e.flash>0?'#fff':'rgba(255,230,255,.95)');g.addColorStop(.5,'rgba(170,100,255,.6)');g.addColorStop(1,'rgba(80,30,160,.3)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();
    ctx.fillStyle='rgba(255,120,200,.6)';for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(Math.cos(i*1.57)*r*.4,Math.sin(i*1.57)*r*.4,r*.16,0,TAU);ctx.fill()}ctx.restore()},
};
function drawTents(e,col,w){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();for(const ch of e.tents){ctx.moveTo(ch[0].x,ch[0].y);for(let i=1;i<ch.length;i++)ctx.lineTo(ch[i].x,ch[i].y)}ctx.stroke();
  if(e.boss){ctx.fillStyle='rgba(255,140,220,.8)';for(const ch of e.tents){const t=ch[ch.length-1];ctx.beginPath();ctx.arc(t.x,t.y,6,0,TAU);ctx.fill()}}}
function drawSnake(e,col,belly,legs){
  const s=e.segs;
  if(legs){ctx.strokeStyle='#3a1208';ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<s.length;i++){const p=s[i],q=s[Math.max(0,i-1)],a=Math.atan2(p.y-q.y,p.x-q.x)+Math.PI/2,w=Math.sin(G.t*14+i*.9)*.5,L=p.r*1.6;
    for(const sd of[-1,1]){ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+Math.cos(a+w*sd)*L*sd,p.y+Math.sin(a+w*sd)*L*sd)}}ctx.stroke()}
  ctx.lineCap='round';ctx.lineJoin='round';
  for(let pass=0;pass<2;pass++){ctx.strokeStyle=pass?belly:fc(e,col);ctx.globalAlpha=pass?.35:1;
    for(let i=s.length-1;i>=0;i--){const p=s[i],q=i?s[i-1]:e;ctx.lineWidth=(pass?.35:2)*p.r;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke()}}
  ctx.globalAlpha=1;
  const c=Math.cos(e.ang),sn=Math.sin(e.ang);ctx.fillStyle=fc(e,col);ctx.beginPath();ctx.arc(e.x,e.y,e.r*1.05,0,TAU);ctx.fill();
  ctx.fillStyle=e.lunge>0?'#ff3030':'#f0e0a0';for(const sd of[-1,1]){ctx.beginPath();ctx.arc(e.x+c*e.r*.5-sn*sd*e.r*.45,e.y+sn*e.r*.5+c*sd*e.r*.45,e.r*.16,0,TAU);ctx.fill()}
  ctx.strokeStyle='#1a0a06';ctx.lineWidth=e.r*.18;ctx.beginPath();for(const sd of[-1,1]){ctx.moveTo(e.x+c*e.r*.8-sn*sd*e.r*.3,e.y+sn*e.r*.8+c*sd*e.r*.3);ctx.lineTo(e.x+c*e.r*1.5-sn*sd*e.r*.1*(1+Math.sin(G.t*12)),e.y+sn*e.r*1.5+c*sd*e.r*.1*(1+Math.sin(G.t*12)))}ctx.stroke();
}
function drawFlails(e){for(const fl of e.flails){const ch=fl.ch;ctx.strokeStyle='#6a6060';ctx.lineWidth=e.boss?3:2;ctx.setLineDash([4,3]);ctx.beginPath();ctx.moveTo(ch[0].x,ch[0].y);for(let i=1;i<ch.length;i++)ctx.lineTo(ch[i].x,ch[i].y);ctx.stroke();ctx.setLineDash([]);
  const b=ch[ch.length-1],r=fl.ball;ctx.fillStyle='#3a3434';ctx.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU+G.t,rr=i%2?r:r*1.45;ctx.lineTo(b.x+Math.cos(a)*rr,b.y+Math.sin(a)*rr)}ctx.fill();
  const g=ctx.createRadialGradient(b.x-r*.3,b.y-r*.3,1,b.x,b.y,r);g.addColorStop(0,'#a09898');g.addColorStop(1,'#2a2424');ctx.fillStyle=g;ctx.beginPath();ctx.arc(b.x,b.y,r,0,TAU);ctx.fill();
  if(fl.spd>300){ctx.strokeStyle='rgba(255,255,255,.15)';ctx.lineWidth=r*1.6;ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.px,b.py);ctx.stroke()}}}
function drawBruteBody(e,col){const r=e.r;ctx.save();ctx.translate(e.x,e.y);ctx.rotate(e.ang);
  ctx.fillStyle=fc(e,col);ctx.beginPath();ctx.ellipse(0,0,r,r*1.1,0,0,TAU);ctx.fill();
  ctx.fillStyle='rgba(220,210,200,.55)';for(let i=-1;i<=1;i++){ctx.beginPath();ctx.ellipse(-r*.15+Math.abs(i)*-r*.15,i*r*.5,r*.42,r*.26,i*.3,0,TAU);ctx.fill()}
  ctx.fillStyle='#2a1a20';ctx.beginPath();ctx.arc(r*.6,0,r*.32,0,TAU);ctx.fill();ctx.fillStyle=e.boss&&e.whirl>0?'#ff3a3a':'#ffd070';ctx.beginPath();ctx.arc(r*.75,-r*.1,r*.07,0,TAU);ctx.arc(r*.75,r*.1,r*.07,0,TAU);ctx.fill();ctx.restore()}
