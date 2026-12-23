'use strict';
/* =====================================================================
   ORGANS (auto weapons), projectiles, clouds, larvae, pickups, particles
   ===================================================================== */
function organP(id){const o=G.organs[id],d=ORG[id];return o.evo?d.evo.p:d.p(o.lv)}
function nearestN(x,y,range,n,filter){
  const seen=new Set(),out=[];
  hQuery(x,y,range,o=>{const e=o.e;if(e.dead||e.prop||seen.has(e)||(filter&&!filter(e)))return;const d=hyp(o.x-x,o.y-y);if(d>range)return;seen.add(e);out.push({e,d,x:o.x,y:o.y})});
  out.sort((a,b)=>a.d-b.d);return out.slice(0,n);
}
function shockwave(x,y,rad,dmg,imp,stun,src){
  G.rings.push({x,y,r:0,R:rad,t:0,col:src==='revive'?'217,242,122':'255,80,120'});
  const seen=new Set();
  hQuery(x,y,rad+40,o=>{const e=o.e;if(e.dead||seen.has(e))return;const dx=o.x-x,dy=o.y-y,d=hyp(dx,dy)||1;if(d>rad+o.r)return;seen.add(e);
    const k=1-d/rad*.5;if(dmg>0)hitEnemy(e,dmg*S.dmg*k,src,dx/d,dy/d,imp*k);else if(!e.prop){const f=imp*k/e.m*(e.boss?.05:1);e.vx+=dx/d*f;e.vy+=dy/d*f}if(stun)e.stun=Math.max(e.stun,stun);if(e.z>0)e.vz=0});
  sfx('pulse');shake(4);
}
function spawnLarva(x,y,p){G.larvae.push({x,y,vx:rnd(-200,200),vy:rnd(-200,200),tg:null,lat:null,ox:0,oy:0,life:p.life*S.dur,dps:p.dps*S.dmg,acc:0,rt:0,ph:R()*9})}

function organsStep(dt){
  const sp=hyp(PL.vx,PL.vy);
  for(const id in G.organs){
    const o=G.organs[id],p=organP(id);o.cd-=dt;
    switch(id){
      case'lash':if(o.cd<=0){const t=nearestN(PL.x,PL.y,p.range*S.area,p.n+S.amount);if(t.length){for(const q of t)addStrike(q.e,p.dmg*S.dmg,'lash',{bleed:p.bleed});o.cd=p.cd*S.cd}else o.cd=.12}break;
      case'quill':if(o.cd<=0){const t=nearestN(PL.x,PL.y,520,1)[0];
        if(p.ring){const n=p.n+S.amount*2,off=R()*TAU;for(let i=0;i<n;i++){const a=off+i/n*TAU;fireQuill(a,p)}o.cd=p.cd*S.cd;sfx('quill')}
        else if(t){const a0=Math.atan2(t.y-PL.y,t.x-PL.x),n=p.n+S.amount;for(let i=0;i<n;i++)fireQuill(a0+(i-(n-1)/2)*.11,p);o.cd=p.cd*S.cd;sfx('quill')}else o.cd=.15}break;
      case'spore':if(o.cd<=0){const n=p.n+S.amount,t=nearestN(PL.x,PL.y,380,14);
        for(let i=0;i<n;i++){let tx,ty;if(t.length){const q=pick(t);tx=q.x+rnd(-20,20);ty=q.y+rnd(-20,20)}else{const a=R()*TAU;tx=PL.x+Math.cos(a)*rnd(80,220);ty=PL.y+Math.sin(a)*rnd(80,220)}
          G.projs.push({k:'spore',x:PL.x,y:PL.y,x0:PL.x,y0:PL.y,x1:tx,y1:ty,t:0,T:.55+i*.06,p})}o.cd=p.cd*S.cd;sfx('spore')}break;
      case'acid':if(o.cd<=0&&sp>30){o.cd=p.cd;const bx=PL.x-PL.vx/sp*PL.r*.8,by=PL.y-PL.vy/sp*PL.r*.8;G.puddles.push({x:bx+rnd(-4,4),y:by+rnd(-4,4),r:p.rad*S.area*rnd(.8,1.1),dps:p.dps,life:p.dur*S.dur,max:p.dur*S.dur,slow:p.slow,tick:R()*.25,rot:R()*TAU})}break;
      case'barbs':if(o.cd<=0){o.cd=.2;const reach=PL.r+p.reach*S.area;const seen=new Set();
        hQuery(PL.x,PL.y,reach+40,q=>{const e=q.e;if(e.dead||seen.has(e)||e.z>14)return;const dx=q.x-PL.x,dy=q.y-PL.y,d=hyp(dx,dy)||1;if(d<reach+q.r){seen.add(e);hitEnemy(e,p.dps*.2*S.dmg,'barbs',dx/d,dy/d,p.push,true)}})}break;
      case'brood':if(o.cd<=0){o.cd=p.cd*S.cd;const n=p.n+S.amount;for(let i=0;i<n&&G.larvae.length<80;i++)spawnLarva(PL.x,PL.y,p)}break;
      case'volt':if(o.cd<=0){const bolts=p.bolts||1,starts=nearestN(PL.x,PL.y,300,bolts*2);if(!starts.length){o.cd=.15;break}
        for(let b=0;b<bolts;b++){const st=starts[Math.min(starts.length-1,b*2)];chain(st.e,p)}o.cd=p.cd*S.cd;sfx('zap')}break;
      case'pulse':if(o.cd<=0){if(!nearestN(PL.x,PL.y,p.rad*S.area*.85,1).length){o.cd=.12;break}o.cd=p.cd*S.cd;shockwave(PL.x,PL.y,p.rad*S.area,p.dmg,p.imp,p.stun||0,'pulse')}break;
      case'maw':if(o.cd<=0){const t=nearestN(PL.x,PL.y,PL.r+30,1,e=>!(e.z>14))[0];if(t){const dx=t.x-PL.x,dy=t.y-PL.y,d=hyp(dx,dy)||1;hitEnemy(t.e,p.bite*S.dmg,'maw',dx/d,dy/d,60);healPlayer(p.heal*.5);PL.biteT=.2;sfx('bite');o.cd=p.cd*S.cd}else o.cd=.1}
        PL.biteT-=dt;
        if(p.drag){PL.dragT-=dt;if(PL.dragT<=0){PL.dragT=.7;for(const q of nearestN(PL.x,PL.y,230*S.area,3,e=>!e.boss&&!(e.z>14)))addStrike(q.e,6*S.dmg,'maw',{drag:1})}}break;
      case'teeth':{const n=p.n+S.amount;o.st=o.st||[];const T=o.st;while(T.length<n)T.push({x:PL.x,y:PL.y,vx:0,vy:0});T.length=n;
        for(let i=0;i<n;i++){const t=T[i],a=G.t*2.5+i/n*TAU,R0=p.rad*S.area,ax=PL.x+Math.cos(a)*R0,ay=PL.y+Math.sin(a)*R0;
          // each tooth hangs on a damped spring: it lags, swings and whips when you turn
          t.vx+=((ax-t.x)*60-(t.vx-PL.vx)*4.5)*dt;t.vy+=((ay-t.y)*60-(t.vy-PL.vy)*4.5)*dt;t.x+=t.vx*dt;t.y+=t.vy*dt;
          hQuery(t.x,t.y,p.size+40,q=>{const e=q.e;if(e.dead||(e.toothT||0)>G.t||e.z>14)return;if(hyp(q.x-t.x,q.y-t.y)<q.r+p.size){e.toothT=G.t+.38;const v=hyp(t.vx,t.vy)||1;hitEnemy(e,p.dmg*S.dmg*clamp(v/260,.7,1.6),'teeth',t.vx/v,t.vy/v,v*.5)}})}}break;
    }
  }
}
function fireQuill(a,p){G.projs.push({k:'quill',x:PL.x,y:PL.y,vx:Math.cos(a)*p.spd,vy:Math.sin(a)*p.spd,r:4,dmg:p.dmg*S.dmg,pierce:p.pierce,life:1.1,hit:new Set()})}
function chain(first,p){
  let cur=first,px=PL.x,py=PL.y;const hit=new Set(),pts=[[PL.x,PL.y]];
  for(let i=0;i<p.n+S.amount&&cur;i++){
    hit.add(cur);pts.push([cur.x,cur.y]);hitEnemy(cur,p.dmg*S.dmg,'volt',0,0,0);if(p.stun)cur.stun=Math.max(cur.stun,p.stun);
    px=cur.x;py=cur.y;const nx=nearestN(px,py,p.jump*S.area,6,e=>!hit.has(e));cur=nx.length?nx[0].e:null;
  }
  G.bolts.push({pts,t:.18});
}

/* ---------- projectiles, clouds, puddles, larvae ---------- */
function projStep(dt){
  for(const b of G.projs){
    if(b.k==='quill'){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
      hQuery(b.x,b.y,b.r+40,o=>{const e=o.e;if(b.life<=0||e.dead||b.hit.has(e)||e.z>14)return;if(hyp(o.x-b.x,o.y-b.y)<o.r+b.r){b.hit.add(e);const v=hyp(b.vx,b.vy);hitEnemy(e,b.dmg,'quill',b.vx/v,b.vy/v,90);if(--b.pierce<0)b.life=0}});
      let blocked=false;rocksNear(b.x,b.y,4,k=>{if(hyp(b.x-k.x,b.y-k.y)<k.r)blocked=true});if(blocked){b.life=0;for(let i=0;i<3;i++)spawnPart(b.x,b.y,rnd(-80,80),rnd(-80,80),.3,'#efe2c8',1.5)}}
    else if(b.k==='spore'){b.t+=dt;const k=Math.min(1,b.t/b.T);b.x=lerp(b.x0,b.x1,k);b.y=lerp(b.y0,b.y1,k);b.z=Math.sin(k*Math.PI)*60;
      if(k>=1){b.life=0;const p=b.p;G.clouds.push({x:b.x1,y:b.y1,r:p.rad*S.area,dps:p.dps,life:p.dur*S.dur,max:p.dur*S.dur,tick:0,src:'spore'});for(let i=0;i<8;i++)spawnPart(b.x1,b.y1,rnd(-90,90),rnd(-90,90),.5,'#c9d84a',2.5)}else b.life=1}
  }
  G.projs=G.projs.filter(b=>b.life>0);
  const area=(arr,dt,isP)=>{for(const c of arr){c.life-=dt;c.tick-=dt;if(c.tick<=0){c.tick=.25;const seen=new Set();
    hQuery(c.x,c.y,c.r+30,o=>{const e=o.e;if(e.dead||seen.has(e)||e.z>14)return;if(hyp(o.x-c.x,o.y-c.y)<c.r+o.r*.5){seen.add(e);e.cloudT=G.t;if(c.slow)e.slowT=.4;hitEnemy(e,c.dps*.25*S.dmg,isP?'acid':'spore',0,0,0,true)}})}}
    return arr.filter(c=>c.life>0)};
  G.clouds=area(G.clouds,dt,false);G.puddles=area(G.puddles,dt,true);
  for(const l of G.larvae){
    l.life-=dt;
    if(l.lat){if(l.lat.dead){l.lat=null;l.tg=null}else{l.x=l.lat.x+l.ox;l.y=l.lat.y+l.oy;l.acc+=dt;if(l.acc>=.3){l.acc=0;hitEnemy(l.lat,l.dps*.3,'brood',0,0,0,true)}continue}}
    l.rt-=dt;if((!l.tg||l.tg.dead)&&l.rt<=0){l.rt=.25;const t=nearestN(l.x,l.y,380,4);l.tg=t.length?pick(t).e:null}
    let tx=PL.x+Math.cos(G.t+l.ph)*40,ty=PL.y+Math.sin(G.t+l.ph)*40;if(l.tg){tx=l.tg.x;ty=l.tg.y}
    const dx=tx-l.x,dy=ty-l.y,d=hyp(dx,dy)||1,w=Math.sin(G.t*14+l.ph)*.6;
    l.vx+=((dx/d-dy/d*w)*340-l.vx)*3*dt;l.vy+=((dy/d+dx/d*w)*340-l.vy)*3*dt;l.x+=l.vx*dt;l.y+=l.vy*dt;
    if(l.tg&&d<l.tg.r+3){l.lat=l.tg;l.ox=l.x-l.tg.x;l.oy=l.y-l.tg.y}
  }
  G.larvae=G.larvae.filter(l=>l.life>0);
  for(const b of G.bolts)b.t-=dt;G.bolts=G.bolts.filter(b=>b.t>0);
  for(const r of G.rings){r.t+=dt;r.r=r.R*Math.min(1,r.t/.25)}G.rings=G.rings.filter(r=>r.t<.45);
}

/* ---------- pickups ---------- */
function dropGem(x,y,v){
  if(G.gems.length>380){const g=G.gems[(R()*G.gems.length)|0];g.v+=v;return}
  G.gems.push({x:x+rnd(-4,4),y:y+rnd(-4,4),vx:rnd(-40,40),vy:rnd(-40,40),v,pull:false});
}
function dropPickup(k,x,y,opt){G.pickups.push({k,x,y,t:0,opt:opt||{}});if(k==='cyst')tutorial('cyst')}
function pickupsStep(dt){
  const mr=S.magnet;
  for(const g of G.gems){
    const dx=PL.x-g.x,dy=PL.y-g.y,d=hyp(dx,dy)||1;
    if(d<mr||g.pull){g.pull=true;g.vx+=dx/d*1700*dt;g.vy+=dy/d*1700*dt;const s=hyp(g.vx,g.vy);if(s>900){g.vx*=900/s;g.vy*=900/s}}
    else{const f=Math.exp(-5*dt);g.vx*=f;g.vy*=f}
    g.x+=g.vx*dt;g.y+=g.vy*dt;
    if(d<PL.r+6){g.dead=true;G.xp+=g.v*S.xp*(1+Math.min(.5,G.combo*.01));sfx('gem')}
  }
  G.gems=G.gems.filter(g=>!g.dead);
  for(const p of G.pickups){p.t+=dt;const d=hyp(PL.x-p.x,PL.y-p.y);
    if(d<mr*.6&&p.k!=='cyst'){p.x+=(PL.x-p.x)*6*dt;p.y+=(PL.y-p.y)*6*dt}
    if(d<PL.r+14){p.dead=true;
      if(p.k==='meat'){healPlayer(30);sfx('heal');toast('+30 health')}
      if(p.k==='magnet'){for(const g of G.gems)g.pull=true;sfx('heal');toast('Pheromone surge')}
      if(p.k==='rupture'){const[hw,hh]=viewHalf();for(const e of G.enemies)if(Math.abs(e.x-PL.x)<hw&&Math.abs(e.y-PL.y)<hh)hitEnemy(e,(e.boss?300:120)*hpScale()*.6,'rupture',0,0,0);G.rings.push({x:PL.x,y:PL.y,r:0,R:hw*1.4,t:0,col:'217,242,122'});shake(12);sfx('pulse')}
      if(p.k==='cyst'){openCyst(p.opt)}}}
  G.pickups=G.pickups.filter(p=>!p.dead);
}

/* ---------- particles, decals, texts ---------- */
function spawnPart(x,y,vx,vy,life,col,s){if(G.parts.length>700)return;G.parts.push({x,y,vx,vy,life,max:life,col,s})}
function addDecal(x,y,r,col){G.decals.push({x,y,r,col,a:R()*TAU,k:R()});if(G.decals.length>140)G.decals.shift()}
function fxStep(dt){
  for(const p of G.parts){p.life-=dt;const f=Math.exp(-4*dt);p.vx*=f;p.vy*=f;p.x+=p.vx*dt;p.y+=p.vy*dt}
  G.parts=G.parts.filter(p=>p.life>0);
  for(const t of G.texts){t.t-=dt;t.y+=t.vy*dt;t.vy*=.95}G.texts=G.texts.filter(t=>t.t>0);
  for(const p of G.pops)p.t+=dt;G.pops=G.pops.filter(p=>p.t<.3);
  G.comboT-=dt;if(G.comboT<=0)G.combo=0;
}

/* ---------- drawing ---------- */
function drawGround(){
  const[hw,hh]=viewHalf(),x0=cam.x-hw-80,y0=cam.y-hh-80,x1=cam.x+hw+80,y1=cam.y+hh+80;
  ctx.fillStyle=groundPat;ctx.fillRect(x0,y0,x1-x0,y1-y0);
  forChunks(x0,y0,x1,y1,c=>{
    for(const d of c.decor){ctx.save();ctx.translate(d.x,d.y);ctx.rotate(d.a);ctx.scale(d.s,d.s);
      if(d.k===0){ctx.strokeStyle='rgba(220,200,180,.18)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-14,0);ctx.lineTo(14,0);ctx.stroke();ctx.fillStyle='rgba(220,200,180,.18)';for(const s of[-1,1]){ctx.beginPath();ctx.arc(s*15,-3,4,0,TAU);ctx.arc(s*15,3,4,0,TAU);ctx.fill()}}
      else if(d.k===1){ctx.fillStyle='rgba(240,220,170,.12)';for(let i=0;i<5;i++){ctx.beginPath();ctx.arc(Math.cos(i)*8,Math.sin(i*1.7)*8,4,0,TAU);ctx.fill()}}
      else if(d.k===2){ctx.strokeStyle='rgba(130,20,30,.25)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-30,0);ctx.quadraticCurveTo(0,-14,30,4);ctx.stroke()}
      else if(d.k===3){ctx.fillStyle='rgba(100,160,140,.13)';for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(i*5-8,0,3,8,i,0,TAU);ctx.fill()}}
      else{ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(0,0,18,9,0,0,TAU);ctx.fill()}
      ctx.restore()}
    for(const g of c.glow)for(const q of g.caps){ctx.fillStyle='rgba(20,90,80,.8)';ctx.beginPath();ctx.arc(q.x,q.y,q.s,0,TAU);ctx.fill();ctx.fillStyle=`rgba(120,255,230,${.55+.25*Math.sin(G.t*2+q.x)})`;ctx.beginPath();ctx.arc(q.x-q.s*.2,q.y-q.s*.2,q.s*.55,0,TAU);ctx.fill()}
    for(const p of c.pools){const g=ctx.createRadialGradient(p.x,p.y,p.r*.1,p.x,p.y,p.r);g.addColorStop(0,'rgba(120,170,60,.45)');g.addColorStop(.8,'rgba(70,110,30,.35)');g.addColorStop(1,'rgba(40,60,20,0)');ctx.fillStyle=g;ctx.beginPath();
      for(let i=0;i<=16;i++){const a=i/16*TAU,rr=p.r*(1+.07*Math.sin(a*3+G.t*.6+p.ph));i?ctx.lineTo(p.x+Math.cos(a)*rr,p.y+Math.sin(a)*rr):ctx.moveTo(p.x+Math.cos(a)*rr,p.y+Math.sin(a)*rr)}ctx.fill();
      ctx.fillStyle='rgba(220,255,160,.12)';ctx.beginPath();ctx.arc(p.x+Math.sin(G.t+p.ph)*p.r*.4,p.y+Math.cos(G.t*.7)*p.r*.3,4,0,TAU);ctx.fill()}
  });
  for(const d of G.decals){ctx.fillStyle=d.col;ctx.globalAlpha=.4;ctx.beginPath();ctx.ellipse(d.x,d.y,d.r,d.r*(.5+d.k*.4),d.a,0,TAU);ctx.fill()}
  ctx.globalAlpha=1;
}
function drawRocks(){
  const[hw,hh]=viewHalf();
  forChunks(cam.x-hw-80,cam.y-hh-80,cam.x+hw+80,cam.y+hh+80,c=>{for(const k of c.rocks){
    ctx.fillStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.ellipse(k.x+k.r*.25,k.y+k.r*.35,k.r*1.05,k.r*.85,0,0,TAU);ctx.fill();
    const g=ctx.createRadialGradient(k.x-k.r*.4,k.y-k.r*.45,k.r*.1,k.x,k.y,k.r*1.1);
    if(k.bone){g.addColorStop(0,'#efe2c8');g.addColorStop(1,'#6e6050')}else{g.addColorStop(0,'#6a5a58');g.addColorStop(1,'#1e1414')}
    ctx.fillStyle=g;ctx.beginPath();for(let i=0;i<=9;i++){const a=i/9*TAU,rr=k.r*k.pts[i%9];i?ctx.lineTo(k.x+Math.cos(a)*rr,k.y+Math.sin(a)*rr):ctx.moveTo(k.x+Math.cos(a)*rr,k.y+Math.sin(a)*rr)}ctx.fill();
    if(k.bone){ctx.strokeStyle='rgba(80,60,40,.5)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(k.x-k.r*.4,k.y);ctx.lineTo(k.x+k.r*.3,k.y-k.r*.2);ctx.stroke()}}});
}
function drawUnder(){
  for(const p of G.puddles){const a=Math.min(1,p.life/p.max*2);ctx.fillStyle=p.slow?`rgba(90,250,120,${.32*a})`:`rgba(120,240,90,${.28*a})`;ctx.beginPath();ctx.ellipse(p.x,p.y,p.r,p.r*.8,p.rot,0,TAU);ctx.fill();
    ctx.fillStyle=`rgba(220,255,180,${.25*a})`;ctx.beginPath();ctx.arc(p.x+Math.sin(G.t*3+p.rot)*p.r*.3,p.y,2,0,TAU);ctx.fill()}
  for(const c of G.clouds){const a=Math.min(1,c.life/c.max*2.5,(c.max-c.life)*6);const g=ctx.createRadialGradient(c.x,c.y,0,c.x,c.y,c.r*1.15);g.addColorStop(0,`rgba(210,230,80,${.38*a})`);g.addColorStop(1,'rgba(150,180,40,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(c.x,c.y,c.r*1.15,0,TAU);ctx.fill();
    ctx.fillStyle=`rgba(230,250,140,${.3*a})`;for(let i=0;i<3;i++){const t=G.t*.8+i*2.1;ctx.beginPath();ctx.arc(c.x+Math.cos(t)*c.r*.5,c.y+Math.sin(t*1.3)*c.r*.4,c.r*.22,0,TAU);ctx.fill()}}
}
function drawPickups(){
  ctx.globalCompositeOperation='lighter';
  ctx.globalCompositeOperation='source-over';
  for(const g of G.gems){const r=g.v>=20?7:g.v>=5?5.5:4,c=g.v>=20?'#ffd24a':g.v>=5?'#7ad8ff':'#d9f27a',a=G.t*2+g.x*.05,c1=Math.cos(a)*r,s1=Math.sin(a)*r*.55;
    ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(g.x,g.y-r*1.25);ctx.lineTo(g.x+c1,g.y+s1*.3);ctx.lineTo(g.x,g.y+r*1.25);ctx.lineTo(g.x-c1,g.y-s1*.3);ctx.closePath();ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillRect(g.x-1,g.y-r*.8,1.6,r*.7)}
  for(const p of G.pickups){const b=Math.sin(p.t*4)*2;
    if(p.k==='cyst'){const r=12+Math.sin(p.t*6)*1.5;const g=ctx.createRadialGradient(p.x-3,p.y-4+b,1,p.x,p.y+b,r);g.addColorStop(0,'#ffe39a');g.addColorStop(.5,'#e0485c');g.addColorStop(1,'#3a0610');ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y+b,r,0,TAU);ctx.fill();ctx.strokeStyle='rgba(255,210,74,.7)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y+b,r+6+Math.sin(p.t*5)*3,0,TAU);ctx.stroke()}
    else if(p.k==='meat'){ctx.fillStyle='#b8323a';ctx.beginPath();ctx.ellipse(p.x,p.y+b,9,6,.4,0,TAU);ctx.fill();ctx.fillStyle='#efe2c8';ctx.fillRect(p.x+5,p.y+b-2,8,3)}
    else if(p.k==='magnet'){ctx.strokeStyle='#d9f27a';ctx.lineWidth=2;for(let i=1;i<4;i++){ctx.beginPath();ctx.arc(p.x,p.y+b,i*4+((p.t*10)%4),0,TAU);ctx.stroke()}}
    else if(p.k==='rupture'){ctx.fillStyle='#d9f27a';ctx.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU,rr=i%2?5:11;ctx.lineTo(p.x+Math.cos(a)*rr,p.y+b+Math.sin(a)*rr)}ctx.fill()}}
}
function drawWeaponsFx(){
  for(const b of G.projs){
    if(b.k==='quill'){const v=hyp(b.vx,b.vy);ctx.strokeStyle='#efe2c8';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.x-b.vx/v*14,b.y-b.vy/v*14);ctx.stroke()}
    else{ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.arc(b.x,b.y,5,0,TAU);ctx.fill();ctx.fillStyle='#d7e64e';ctx.beginPath();ctx.arc(b.x,b.y-b.z,6,0,TAU);ctx.fill()}}
  for(const l of G.larvae){const a=Math.atan2(l.vy,l.vx);ctx.strokeStyle='#f6b9cc';ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(l.x,l.y);ctx.lineTo(l.x-Math.cos(a+Math.sin(G.t*20+l.ph)*.5)*7,l.y-Math.sin(a+Math.sin(G.t*20+l.ph)*.5)*7);ctx.stroke()}
  if(G.organs.teeth&&G.organs.teeth.st){const p=organP('teeth');for(const t of G.organs.teeth.st){
    ctx.strokeStyle='rgba(180,60,70,.5)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(PL.x,PL.y);ctx.quadraticCurveTo((PL.x+t.x)/2+(t.vy-PL.vy)*.03,(PL.y+t.y)/2-(t.vx-PL.vx)*.03,t.x,t.y);ctx.stroke();
    const a=Math.atan2(t.vy-PL.vy,t.vx-PL.vx),s=p.size;ctx.fillStyle='#f3ead8';ctx.beginPath();ctx.moveTo(t.x+Math.cos(a)*s*1.4,t.y+Math.sin(a)*s*1.4);ctx.lineTo(t.x+Math.cos(a+2.4)*s,t.y+Math.sin(a+2.4)*s);ctx.lineTo(t.x+Math.cos(a-2.4)*s,t.y+Math.sin(a-2.4)*s);ctx.fill()}}
  ctx.globalCompositeOperation='lighter';
  for(const b of G.bolts){ctx.strokeStyle=`rgba(140,220,255,${b.t*5})`;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(b.pts[0][0],b.pts[0][1]);
    for(let i=1;i<b.pts.length;i++){const[a0,a1]=b.pts[i-1],[c0,c1]=b.pts[i];for(let s=1;s<=3;s++){const k=s/3;ctx.lineTo(lerp(a0,c0,k)+(s<3?rnd(-9,9):0),lerp(a1,c1,k)+(s<3?rnd(-9,9):0))}}ctx.stroke()}
  for(const r of G.rings){const a=1-r.t/.45;ctx.strokeStyle=`rgba(${r.col},${a*.8})`;ctx.lineWidth=6*a+1;ctx.beginPath();ctx.arc(r.x,r.y,r.r,0,TAU);ctx.stroke()}
  ctx.globalCompositeOperation='source-over';
}
function drawPops(){for(const p of G.pops){const k=p.t/.3;ctx.strokeStyle=`rgba(${p.col},${(1-k)*.8})`;ctx.lineWidth=3*(1-k)+1;ctx.beginPath();ctx.arc(p.x,p.y,p.r*(.4+k*.8),0,TAU);ctx.stroke();
  if(k<.35){ctx.fillStyle=`rgba(${p.col},${(.35-k)*1.6})`;ctx.beginPath();ctx.arc(p.x,p.y,p.r*.5,0,TAU);ctx.fill()}}}
function drawParts(){
  for(const p of G.parts){ctx.globalAlpha=Math.min(1,p.life/p.max*1.5);ctx.fillStyle=p.col;ctx.fillRect(p.x-p.s/2,p.y-p.s/2,p.s,p.s)}ctx.globalAlpha=1;
  ctx.textAlign='center';ctx.font='700 13px Chakra Petch,sans-serif';
  for(const t of G.texts){ctx.globalAlpha=Math.min(1,t.t*2.5);ctx.fillStyle=t.crit?'#ffd24a':'#fff';ctx.strokeStyle='rgba(0,0,0,.8)';ctx.lineWidth=3;if(t.crit)ctx.font='700 17px Chakra Petch,sans-serif';ctx.strokeText(t.s,t.x,t.y);ctx.fillText(t.s,t.x,t.y);if(t.crit)ctx.font='700 13px Chakra Petch,sans-serif'}
  ctx.globalAlpha=1;
}
