'use strict';
/* =====================================================================
   THE CREATURE
   A core body moved only by worms that plant on the ground and pull.
   Each frame we decide the force we WANT, then solve for tendon tensions
   in [0, grip] along each planted tendril. Tendrils can only pull, toward
   their own hold, so where they are planted decides what moves are possible.
   ===================================================================== */
const NS=10,MAXW=90;
const wx=new Float32Array(MAXW*NS),wy=new Float32Array(MAXW*NS),wox=new Float32Array(MAXW*NS),woy=new Float32Array(MAXW*NS);
const wAng=new Float32Array(MAXW),wPh=new Float32Array(MAXW),wLen=new Float32Array(MAXW),wThk=new Float32Array(MAXW);
const wRef=new Array(MAXW).fill(null);let nW=0;
const PL={x:0,y:0,vx:0,vy:0,r:14,hp:100,inv:0,anchors:[],strikes:[],dashCd:0,charge:0,dashT:0,searchT:0,load:0,Fd:[0,0],Fs:[0,0],revive:0,face:0,biteT:0,dragT:0,regenAcc:0,hold:null,hurlCd:0,tickMass:0,acc:0,pvx:0,pvy:0};
const S={};

function recalc(){
  const st=STRAINS[G.strain],t=G.traits,sh=META.shop,L=G.level;
  const tl=k=>t[k]||0;
  S.size=1+.085*tl('hyper')+Math.min(.35,L*.01)+(st.mass>1.3?.25:st.mass<.8?-.12:0);
  S.maxHp=(st.hp+20*tl('hyper'))*(1+.08*(sh.vit||0));
  S.mass=st.mass*(1+.12*tl('hyper')+.03*tl('chitin'))*(1+Math.min(.3,L*.008));
  S.grip=430*st.grip*(1+.1*tl('cilia')+.05*(sh.mus||0))*(1+Math.min(.25,L*.007));
  S.speed=172*st.speed*(1+.06*tl('cilia')+.05*(sh.mus||0));
  S.reach=92*(1+.12*tl('elong'))*Math.sqrt(S.size);
  S.anchors=st.anchors+tl('tendril');
  S.worms=Math.min(MAXW,st.worms+4*tl('tendril')+Math.floor(L/2));
  S.armor=(st.armor||0)+tl('chitin');
  S.magnet=100*(1+.25*tl('ocelli')+.15*(sh.mag||0));
  S.crit=.05*tl('ocelli');
  S.regen=.4*tl('metab');
  S.dmg=1+.1*tl('venom');
  S.area=1+.1*tl('elong');
  S.amount=[0,1,1,2,2,3][tl('fecund')];
  S.dur=1+.06*tl('fecund');
  S.xp=1+.1*tl('mutagen');
  S.cd=1-.04*tl('mutagen');
  S.lifesteal=st.lifesteal||0;
  PL.r=16*S.size;
  while(nW<S.worms)wormAdd();
  while(nW>S.worms)wormRemove();
  PL.hp=Math.min(PL.hp,S.maxHp);
}

/* ---------- worms ---------- */
function wormAdd(){
  if(nW>=MAXW)return;const w=nW++;
  wAng[w]=(w*2.39996)%TAU+rnd(-.2,.2);wPh[w]=R()*20;wLen[w]=rnd(.7,1.25);wThk[w]=rnd(2.9,4.4);wRef[w]=null;
  for(let i=0;i<NS;i++){const k=w*NS+i;wx[k]=wox[k]=PL.x+rnd(-3,3);wy[k]=woy[k]=PL.y+rnd(-3,3)}
}
function wormRemove(){if(nW<=3)return;const w=nW-1;if(wRef[w])releaseRef(wRef[w]);nW--}
function releaseRef(o){
  const arr=o.kind==='anchor'?PL.anchors:PL.strikes;const i=arr.indexOf(o);if(i>=0)arr.splice(i,1);
  if(wRef[o.w]===o)wRef[o.w]=null;
}
function freeWorm(tx,ty){let b=-1,bd=1e18;for(let w=0;w<nW;w++){if(wRef[w])continue;const k=w*NS+NS-1,d=(wx[k]-tx)**2+(wy[k]-ty)**2;if(d<bd){bd=d;b=w}}return b}
function addAnchor(o){const w=freeWorm(o.x,o.y);if(w<0)return null;o.w=w;o.kind='anchor';o.t=0;o.age=0;wRef[w]=o;PL.anchors.push(o);return o}
function addStrike(e,dmg,src,opt){
  const w=freeWorm(e.x,e.y);if(w<0)return false;const k=w*NS+NS-1;
  const o={kind:'strike',w,e,t:0,dur:.11,hold:opt&&opt.drag?.55:.08,sx:wx[k],sy:wy[k],x:wx[k],y:wy[k],dmg,src,hit:false,opt:opt||{}};
  wRef[w]=o;PL.strikes.push(o);return true;
}

/* ---------- body physics ---------- */
const DRAG=2.6,STEER=7;
function playerStep(dt){
  const ix=inp.x,iy=inp.y,mag=hyp(ix,iy),m=S.mass+PL.tickMass;
  PL.hurlCd-=dt;holdStep(dt);
  PL.inv-=dt;PL.dashT-=dt;PL.dashCd-=dt;PL.searchT-=dt;
  if(mag>.1)PL.face=Math.atan2(iy,ix);
  // grow new holds ahead
  if(mag>.1&&PL.searchT<=0&&PL.anchors.length<S.anchors){
    PL.searchT=.03;
    let best=null,bs=-1e9;
    for(let p=0;p<3;p++){
      const a=Math.atan2(iy,ix)+(R()+R()-1)*1.05,dx=Math.cos(a),dy=Math.sin(a);
      const hit=rayRocks(PL.x,PL.y,dx,dy,S.reach);let c;
      if(hit)c={x:hit.x,y:hit.y,grip:1.8,rock:true};
      else{const d=S.reach*rnd(.55,1),x=PL.x+dx*d,y=PL.y+dy*d;c={x,y,grip:inPool(x,y)?.42:1}}
      const sc=(c.x-PL.x)*ix+(c.y-PL.y)*iy+(c.rock?30:0);
      if(sc>bs&&PL.anchors.every(a=>hyp(a.x-c.x,a.y-c.y)>26)){bs=sc;best=c}
    }
    if(best&&addAnchor(best))sfx('grip');
  }
  // release holds that are behind, overstretched or too many
  const lim=S.reach*1.35;
  for(let i=PL.anchors.length-1;i>=0;i--){
    const a=PL.anchors[i];a.age+=dt;const dx=a.x-PL.x,dy=a.y-PL.y,d=hyp(dx,dy)||1;
    if(d>lim||(mag>.1&&(dx*ix+dy*iy)/(d*mag)<-.15&&d>S.reach*.3)||(mag<.1&&a.age>2.2)||PL.anchors.length>S.anchors&&i===0)releaseRef(a);
  }
  // desired force: steer to target velocity, plus feed-forward against ground drag
  let tvx=ix*S.speed,tvy=iy*S.speed;
  if(inp.dashHeld&&PL.dashCd<=0){PL.charge=Math.min(1,PL.charge+dt/.75);tvx*=.25;tvy*=.25}
  const Fx=m*(STEER*(tvx-PL.vx)+DRAG*tvx),Fy=m*(STEER*(tvy-PL.vy)+DRAG*tvy);PL.Fd=[Fx,Fy];
  // projected Gauss-Seidel over unilateral (pull-only) tendons
  const E=[];
  for(const a of PL.anchors){const dx=a.x-PL.x,dy=a.y-PL.y,d=hyp(dx,dy);if(d<2)continue;E.push({x:dx/d,y:dy/d,max:S.grip*a.grip,t:0,a})}
  let Sx=0,Sy=0,tot=0,cap=0;
  for(let it=0;it<8;it++)for(const e of E){const nt=clamp(e.t+(Fx-Sx)*e.x+(Fy-Sy)*e.y,0,e.max);Sx+=(nt-e.t)*e.x;Sy+=(nt-e.t)*e.y;e.t=nt}
  for(const e of E){tot+=e.t;cap+=e.max;e.a.t=e.t/e.max}
  PL.load=cap?tot/cap:0;PL.Fs=[Sx,Sy];
  PL.vx+=Sx/m*dt;PL.vy+=Sy/m*dt;
  const dr=Math.exp(-DRAG*dt*(PL.dashT>0?.25:1));PL.vx*=dr;PL.vy*=dr;
  // lunge
  if(inp.dashRelease){inp.dashRelease=false;
    if(PL.dashCd<=0){const c=PL.charge;let dx=ix,dy=iy;if(hyp(dx,dy)<.1){dx=Math.cos(PL.face);dy=Math.sin(PL.face)}const l=hyp(dx,dy)||1;
      const imp=(430+520*c)/Math.sqrt(m);PL.vx=PL.vx*.2+dx/l*imp;PL.vy=PL.vy*.2+dy/l*imp;PL.dashT=.28+c*.2;PL.dashCd=1.25*S.cd;
      for(const a of[...PL.anchors])releaseRef(a);PL.searchT=.15;sfx('dash');shake(3+c*5);
      for(let i=0;i<10;i++)spawnPart(PL.x,PL.y,-dx/l*rnd(60,200)+rnd(-60,60),-dy/l*rnd(60,200)+rnd(-60,60),.5,'#6a0d18',rnd(2,4))}
    PL.charge=0}
  PL.x+=PL.vx*dt;PL.y+=PL.vy*dt;
  PL.m=m;collideRocks(PL,.15);
  PL.acc=hyp(PL.vx-PL.pvx,PL.vy-PL.pvy)/dt;PL.pvx=PL.vx;PL.pvy=PL.vy;
  // regen
  if(S.regen&&PL.hp<S.maxHp){PL.hp=Math.min(S.maxHp,PL.hp+S.regen*dt)}
  // strikes (lashes)
  for(let i=PL.strikes.length-1;i>=0;i--){
    const o=PL.strikes[i];if(o.kind==='hold')continue;o.t+=dt;const e=o.e;
    const k=clamp(o.t/o.dur,0,1),ee=1-(1-k)**3;
    if(!e.dead){o.tx=e.x;o.ty=e.y}
    o.x=lerp(o.sx,o.tx,ee);o.y=lerp(o.sy,o.ty,ee);
    if(o.t>=o.dur&&!o.hit){o.hit=true;
      if(!e.dead){const dx=e.x-PL.x,dy=e.y-PL.y,d=hyp(dx,dy)||1;hitEnemy(e,o.dmg,o.src,dx/d,dy/d,o.opt.drag?0:160);if(o.opt.bleed)poison(e,o.opt.bleed,2.5,'lash');sfx('lash')}}
    if(o.hit&&o.opt.drag&&!e.dead&&!e.boss){const dx=PL.x-e.x,dy=PL.y-e.y,d=hyp(dx,dy)||1;e.vx+=dx/d*900/e.m*dt;e.vy+=dy/d*900/e.m*dt}
    if(o.t>o.dur+o.hold)releaseRef(o);
  }
}

function hurtPlayer(d,src){
  if(PL.inv>0||PL.dashT>0||G.state!=='play')return;
  const dd=Math.max(1,d-S.armor);PL.hp-=dd;PL.inv=.5;hitstop(.035);G.hurt=1;G.dmgTaken+=dd;shake(7);sfx('hurt');
  if(src&&!src.dead&&src.hp!==undefined&&G.organs.barbs&&G.organs.barbs.evo)hitEnemy(src,dd*2*S.dmg+20,'barbs',0,0,0);
  for(let i=0;i<6;i++)spawnPart(PL.x,PL.y,rnd(-150,150),rnd(-150,150),.6,'#8a0f1e',rnd(2,4));
  if(PL.hp<=0){
    if(PL.revive>0){PL.revive--;PL.hp=S.maxHp*.5;PL.inv=2.5;toast('The core knits itself back together');shockwave(PL.x,PL.y,260,80,900,1.5,'revive')}
    else endRun(false);
  }
}
function drainPlayer(n){if(G.state!=='play')return;PL.hp-=n;G.hurt=Math.max(G.hurt,.3);G.dmgTaken+=n;if(PL.hp<=0){PL.inv=0;PL.dashT=0;PL.hp=.01;hurtPlayer(9999)}}

/* ---------- HURL: seize prey on a sinew, whirl it, let it fly ---------- */
function hurlRange(){return(150+22*(G.traits.tendril||0))*S.area}
function hurlPress(){
  if(G.state!=='play')return;
  if(PL.hold){releaseHold(true);return}
  if(PL.hurlCd>0)return;
  const t=nearestN(PL.x,PL.y,hurlRange(),8,e=>!e.boss&&!e.under&&!(e.z>14)&&!e.latched)[0];
  if(!t){hint('Nothing in reach to grab',1.2);return}
  const e=t.e,w=freeWorm(e.x,e.y);if(w<0)return;
  const cr=(PL.vx*(e.y-PL.y)-PL.vy*(e.x-PL.x));
  const o={kind:'hold',w,e,x:e.x,y:e.y,t:0,L:clamp(t.d,50,110)+PL.r,spin:cr>=0?-1:1};
  wRef[w]=o;PL.strikes.push(o);PL.hold=o;e.held=true;sfx('lash');sfx('bite');
  G.seenHurl=true;
}
function releaseHold(thrown){
  const o=PL.hold;if(!o)return;PL.hold=null;releaseRef(o);const e=o.e;e.held=false;PL.hurlCd=1.6*S.cd;
  if(thrown&&!e.dead){e.vx*=1.25;e.vy*=1.25;e.thrownT=1.5;e.stun=Math.max(e.stun,1.3);sfx('dash');shake(3)}
}
function holdStep(dt){
  const o=PL.hold;if(!o)return;const e=o.e;
  if(e.dead){PL.hold=null;releaseRef(o);PL.hurlCd=.6;return}
  o.t+=dt;o.x=e.x;o.y=e.y;e.stun=Math.max(e.stun,.15);
  const dx=e.x-PL.x,dy=e.y-PL.y,d=hyp(dx,dy)||1,ux=dx/d,uy=dy/d;
  o.L=Math.max(PL.r+e.r+26,o.L-36*dt);
  // tendrils whirl it like a hammer-throw; the heavier it is, the slower it spins up
  const spin=Math.min(1,o.t/.5)*(1500+250*(G.traits.hyper||0))/Math.sqrt(Math.max(.5,e.m));
  e.vx+=-uy*o.spin*spin*dt;e.vy+=ux*o.spin*spin*dt;
  // inextensible sinew; the correction is shared by mass, so a brute drags YOU around
  if(d>o.L){const ex=d-o.L,tm=S.mass+PL.tickMass+e.m,wp=e.m/tm,we=1-wp;e.x-=ux*ex*we;e.y-=uy*ex*we;PL.x+=ux*ex*wp;PL.y+=uy*ex*wp;
    const vr=(e.vx-PL.vx)*ux+(e.vy-PL.vy)*uy;if(vr>0){e.vx-=ux*vr*we;e.vy-=uy*vr*we;PL.vx+=ux*vr*wp;PL.vy+=uy*vr*wp}}
  if(o.t>3.2)releaseHold(true);
}
function healPlayer(n){if(PL.hp>=S.maxHp)return;PL.hp=Math.min(S.maxHp,PL.hp+n)}

/* ---------- worm simulation (verlet chains rooted on the body rim) ---------- */
function wormsStep(dt){
  const r=PL.r,cx=PL.x,cy=PL.y,dt2=dt*dt,T=G.t,el=1+.13*(G.traits.elong||0);
  const seg0=6.2*Math.sqrt(S.size)*el,coil=1-PL.charge*.5;
  for(let w=0;w<nW;w++){
    const o=wRef[w],b=w*NS,pinned=!!o;
    let rx,ry,tx=0,ty=0;
    if(pinned){tx=o.x;ty=o.y;const dx=tx-cx,dy=ty-cy,d=hyp(dx,dy)||1;rx=cx+dx/d*r*.75;ry=cy+dy/d*r*.75}
    else{const a=wAng[w]+Math.sin(T*.8+wPh[w])*.35;rx=cx+Math.cos(a)*r*.72;ry=cy+Math.sin(a)*r*.72}
    wx[b]=wox[b]=rx;wy[b]=woy[b]=ry;
    const seg=seg0*wLen[w]*coil;let rest=seg;
    if(pinned)rest=Math.max(seg*.5,hyp(tx-rx,ty-ry)/(NS-1)*.98);
    const a=wAng[w],ux=Math.cos(a),uy=Math.sin(a);
    for(let i=1;i<NS;i++){
      const k=b+i,vx=(wx[k]-wox[k])*.85,vy=(wy[k]-woy[k])*.85;wox[k]=wx[k];woy[k]=wy[k];let ax=0,ay=0;
      if(!pinned){const L=r*.7+i*seg*.92,gx=cx+ux*L,gy=cy+uy*L;ax=(gx-wx[k])*55;ay=(gy-wy[k])*55;
        const s=Math.sin(T*5.5+wPh[w]+i*.75)*900*(i/NS);ax-=uy*s;ay+=ux*s}
      else{const s=Math.sin(T*16+wPh[w]+i*1.4)*700*(1-(o.t>=0?Math.min(1,o.t||0):0)*.3);ax+=s*.6;ay-=s*.5}
      wx[k]+=vx+ax*dt2;wy[k]+=vy+ay*dt2;
    }
    for(let it=0;it<3;it++){
      for(let i=1;i<NS;i++){const k=b+i,j=k-1,dx=wx[k]-wx[j],dy=wy[k]-wy[j],d=hyp(dx,dy)||1e-6,df=(d-rest)/d;
        if(i===1){wx[k]-=dx*df;wy[k]-=dy*df}else{wx[k]-=dx*df*.5;wy[k]-=dy*df*.5;wx[j]+=dx*df*.5;wy[j]+=dy*df*.5}}
      if(pinned){wx[b+NS-1]=tx;wy[b+NS-1]=ty}
    }
  }
}

/* ---------- rendering ---------- */
const LX=new Float32Array(NS),LY=new Float32Array(NS),RX=new Float32Array(NS),RY=new Float32Array(NS);
function bodyHue(){const st=STRAINS[G.strain];return st.hue+(G.traits.mutagen?Math.sin(G.t*.8)*12*G.traits.mutagen:0)}
function drawWorm(w,fill,shine){
  const b=w*NS,o=wRef[w];let th=wThk[w]*Math.sqrt(S.size);
  if(o&&o.kind==='hold')th*=1.7;else if(o){const d=hyp(wx[b+NS-1]-wx[b],wy[b+NS-1]-wy[b]);th*=clamp(Math.sqrt(70/(d+1)),.55,1)}
  for(let i=0;i<NS;i++){
    const k=b+i,p=Math.max(b,k-1),n=Math.min(b+NS-1,k+1);let dx=wx[n]-wx[p],dy=wy[n]-wy[p];const l=hyp(dx,dy)||1;dx/=l;dy/=l;
    const wd=th*(1-i/NS*.78)*(i===NS-1?.6:1);LX[i]=wx[k]-dy*wd;LY[i]=wy[k]+dx*wd;RX[i]=wx[k]+dy*wd;RY[i]=wy[k]-dx*wd;
  }
  ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(LX[0],LY[0]);for(let i=1;i<NS;i++)ctx.lineTo(LX[i],LY[i]);
  ctx.lineTo(wx[b+NS-1],wy[b+NS-1]);for(let i=NS-1;i>=0;i--)ctx.lineTo(RX[i],RY[i]);ctx.closePath();ctx.fill();
  if(shine){ctx.strokeStyle=shine;ctx.lineWidth=th*.35;ctx.beginPath();ctx.moveTo(wx[b+1]-.6*th,wy[b+1]-.6*th);for(let i=2;i<NS-1;i++)ctx.lineTo(wx[b+i]-.5*th,wy[b+i]-.5*th);ctx.stroke()}
}
function drawPlayer(){
  const r=PL.r,T=G.t,h=bodyHue(),tr=G.traits,sp=hyp(PL.vx,PL.vy),x=PL.x,y=PL.y;
  const blink=PL.inv>0&&((T*30)|0)%2===0;
  // shadow
  ctx.fillStyle='rgba(0,0,0,.42)';ctx.beginPath();ctx.ellipse(x+5,y+9,r*2.1,r*1.6,0,0,TAU);ctx.fill();
  // acid / venom tint on worms
  const venom=tr.venom||0;
  const fillA=`hsl(${h},${62-venom*5}%,${24+venom*2}%)`,fillB=`hsl(${h+8},70%,32%)`,shine=`hsla(${h+20},90%,80%,.22)`;
  ctx.lineCap='round';ctx.lineJoin='round';
  for(let w=0;w<nW;w++)drawWorm(w,wRef[w]?fillB:fillA,META.settings.hi?shine:null);
  if(venom){ctx.fillStyle=`rgba(150,240,80,${.2+venom*.08})`;for(let w=0;w<nW;w+=3){const k=w*NS+NS-1;ctx.beginPath();ctx.arc(wx[k],wy[k],1.6+venom*.3,0,TAU);ctx.fill()}}
  // cilia carpet
  if(tr.cilia){ctx.strokeStyle=`hsla(${h+10},60%,70%,.5)`;ctx.lineWidth=1;ctx.beginPath();const n=18+tr.cilia*6;
    for(let i=0;i<n;i++){const a=i/n*TAU,w=Math.sin(T*12+i)*.4,r0=r*.95,r1=r*(1.2+tr.cilia*.04);ctx.moveTo(x+Math.cos(a)*r0,y+Math.sin(a)*r0);ctx.lineTo(x+Math.cos(a+w*.2)*r1,y+Math.sin(a+w*.2)*r1)}ctx.stroke()}
  // barbs: spines
  if(G.organs.barbs){const p=organP('barbs'),n=10+(G.organs.barbs.evo?10:G.organs.barbs.lv*2),L=r*.3+p.reach*.6*S.area;ctx.fillStyle=G.organs.barbs.evo?'#d8d0c8':'#e8b098';ctx.beginPath();
    for(let i=0;i<n;i++){const a=i/n*TAU+T*.3,c=Math.cos(a),s=Math.sin(a);ctx.moveTo(x+c*r*.8-s*3,y+s*r*.8+c*3);ctx.lineTo(x+c*(r+L),y+s*(r+L));ctx.lineTo(x+c*r*.8+s*3,y+s*r*.8-c*3)}ctx.fill()}
  // body blob, stretched along velocity, squashed when coiling
  const ang=Math.atan2(PL.vy,PL.vx),st=1+Math.min(.32,sp/700)-PL.charge*.18;
  ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.scale(st,1/st+PL.charge*.12);
  const g=ctx.createRadialGradient(-r*.3,-r*.35,r*.1,0,0,r*1.15);
  g.addColorStop(0,blink?'#fff':`hsl(${h+15},75%,${55+(tr.metab?Math.sin(T*6)*6:0)}%)`);g.addColorStop(.55,`hsl(${h},70%,32%)`);g.addColorStop(1,`hsl(${h-5},70%,12%)`);
  ctx.fillStyle=g;ctx.beginPath();
  for(let i=0;i<=24;i++){const a=i/24*TAU,rr=r*(1+.06*Math.sin(a*3+T*4)+.04*Math.sin(a*5-T*3));i?ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr)}ctx.fill();
  ctx.restore();
  // metabolism veins
  if(tr.metab){ctx.strokeStyle=`rgba(255,120,110,${.25+.2*Math.sin(T*6)})`;ctx.lineWidth=1.2;ctx.beginPath();
    for(let i=0;i<3+tr.metab;i++){let a=i*2.1,px=x,py=y;ctx.moveTo(px,py);for(let s=1;s<4;s++){a+=Math.sin(i*7+s)*.6;px+=Math.cos(a)*r*.28;py+=Math.sin(a)*r*.28;ctx.lineTo(px,py)}}ctx.stroke()}
  // chitin plates
  if(tr.chitin){const n=tr.chitin+2;for(let i=0;i<n;i++){const a=i/n*TAU+.4;ctx.fillStyle=i%2?'#7d6e5e':'#9c8b74';ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=1;
    ctx.beginPath();ctx.arc(x,y,r*.92,a-.45,a+.45);ctx.arc(x,y,r*.45,a+.4,a-.4,true);ctx.closePath();ctx.fill();ctx.stroke()}}
  // egg sacs (fecundity)
  if(tr.fecund){for(let i=0;i<tr.fecund+1;i++){const a=i*2.4+2,ex=x+Math.cos(a)*r*.85,ey=y+Math.sin(a)*r*.85,er=r*(.22+.03*Math.sin(T*3+i));
    ctx.fillStyle='rgba(255,225,180,.55)';ctx.beginPath();ctx.arc(ex,ey,er,0,TAU);ctx.fill();ctx.fillStyle='rgba(120,40,30,.6)';ctx.beginPath();ctx.arc(ex+er*.2,ey,er*.35,0,TAU);ctx.fill()}}
  // spore pods
  if(G.organs.spore){ctx.fillStyle='#c9d84a';for(let i=0;i<3;i++){const a=i*2.1+.9+T*.2;ctx.beginPath();ctx.arc(x+Math.cos(a)*r*.55,y+Math.sin(a)*r*.55,r*.16*(1+.15*Math.sin(T*5+i)),0,TAU);ctx.fill()}}
  // bioelectric organ
  if(G.organs.volt&&R()<.5){ctx.strokeStyle='rgba(140,220,255,.8)';ctx.lineWidth=1;ctx.beginPath();let px=x+rnd(-r,r)*.5,py=y+rnd(-r,r)*.5;ctx.moveTo(px,py);for(let i=0;i<3;i++){px+=rnd(-6,6);py+=rnd(-6,6);ctx.lineTo(px,py)}ctx.stroke()}
  // shock heart glow
  if(G.organs.pulse){const o=G.organs.pulse,p=organP('pulse'),k=1-clamp(o.cd/(p.cd*S.cd),0,1);ctx.fillStyle=`rgba(255,80,120,${.25+k*.5})`;ctx.beginPath();ctx.arc(x,y,r*(.22+k*.12),0,TAU);ctx.fill()}
  // maw: opens toward travel
  if(G.organs.maw){const a=PL.face,open=.25+.25*Math.max(0,Math.sin(T*7))+(PL.biteT>0?.4:0),mx=x+Math.cos(a)*r*.5,my=y+Math.sin(a)*r*.5,mr=r*.42*(G.organs.maw.evo?1.4:1);
    ctx.fillStyle='#14020a';ctx.beginPath();ctx.ellipse(mx,my,mr,mr*open,a+Math.PI/2,0,TAU);ctx.fill();
    ctx.fillStyle='#f1e6d8';for(let i=0;i<6;i++){const ta=a+Math.PI/2+(i/5-.5)*2.2,c=Math.cos(ta),s=Math.sin(ta);ctx.beginPath();ctx.moveTo(mx+c*mr,my+s*mr);ctx.lineTo(mx+c*mr*.6+s*2,my+s*mr*.6-c*2);ctx.lineTo(mx+c*mr*.6-s*2,my+s*mr*.6+c*2);ctx.fill()}}
  // ocelli: eyes that track the nearest threat
  if(tr.ocelli){const tg=G.nearest,n=tr.ocelli+1;for(let i=0;i<n;i++){const a=i*2.4+.6+Math.sin(T*.5)*.1,ex=x+Math.cos(a)*r*.6,ey=y+Math.sin(a)*r*.6,er=r*(.17+i%2*.05);
    let lx=0,ly=0;if(tg){const dx=tg.x-ex,dy=tg.y-ey,d=hyp(dx,dy)||1;lx=dx/d*er*.45;ly=dy/d*er*.45}
    const bl=(Math.sin(T*1.3+i*4)>.985)?.15:1;
    ctx.fillStyle='#f4ecd0';ctx.beginPath();ctx.ellipse(ex,ey,er,er*bl,0,0,TAU);ctx.fill();ctx.fillStyle='#0b0004';ctx.beginPath();ctx.arc(ex+lx,ey+ly*bl,er*.5*bl,0,TAU);ctx.fill()}}
  // mutagen sheen
  if(tr.mutagen){ctx.strokeStyle=`hsla(${(T*60)%360},90%,70%,.35)`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r*1.02,T,T+2.2);ctx.stroke()}
  // health bar under the body
  const bw=r*2.6,f=clamp(PL.hp/S.maxHp,0,1);ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(x-bw/2,y+r*1.5+6,bw,4);ctx.fillStyle=f<.3?'#ff5a3a':'#e0485c';ctx.fillRect(x-bw/2,y+r*1.5+6,bw*f,4);
  drawLatched();
  if(PL.hold){const e=PL.hold.e;ctx.strokeStyle='rgba(255,106,122,.5)';ctx.lineWidth=2;ctx.setLineDash([3,5]);ctx.beginPath();ctx.arc(PL.x,PL.y,hyp(e.x-PL.x,e.y-PL.y),0,TAU);ctx.stroke();ctx.setLineDash([])}
  // lunge charge ring
  if(PL.charge>0){ctx.strokeStyle=`rgba(217,242,122,${.4+PL.charge*.5})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,r*1.9,-Math.PI/2,-Math.PI/2+TAU*PL.charge);ctx.stroke()}
}
function drawForces(){
  ctx.lineWidth=1.5;
  for(const a of PL.anchors){ctx.strokeStyle=`rgba(217,242,122,${.15+(a.t||0)*.7})`;ctx.lineWidth=1+(a.t||0)*3;ctx.beginPath();ctx.moveTo(PL.x,PL.y);ctx.lineTo(a.x,a.y);ctx.stroke();
    ctx.fillStyle=a.rock?'#ffd24a':a.grip<1?'#7cf06a':'#d9f27a';ctx.beginPath();ctx.arc(a.x,a.y,a.rock?4:2.5,0,TAU);ctx.fill()}
  const sc=.045;const arrow=(fx,fy,col)=>{ctx.strokeStyle=col;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(PL.x,PL.y);ctx.lineTo(PL.x+fx*sc/S.mass,PL.y+fy*sc/S.mass);ctx.stroke()};
  arrow(PL.Fd[0],PL.Fd[1],'rgba(120,220,255,.8)');arrow(PL.Fs[0],PL.Fs[1],'#fff');
}
