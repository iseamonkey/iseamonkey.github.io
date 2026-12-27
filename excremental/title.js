"use strict";
/* The title page. The game loop hands over to this until the player sits down. */
document.head.insertAdjacentHTML('beforeend',`<style>
#ttl{position:fixed;inset:0;z-index:30;background:#f9a9ba;transition:opacity .5s}#ttl.off{opacity:0;pointer-events:none}
#ttl canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#ttl form{position:absolute;left:50%;bottom:max(18px,3.2vh);transform:translateX(-50%);width:min(400px,calc(100% - 40px));text-align:center;margin:0}
#ttl .sit{width:100%;min-height:70px;border-radius:24px;background:var(--lem);color:var(--ink);border:5px solid var(--ink);box-shadow:0 7px 0 var(--ink);font:400 clamp(28px,5.4vh,38px)/1 Modak,"Baloo 2",sans-serif;padding:.32em .4em .14em;transition:transform .08s}
#ttl .sit:hover{background:#ffe978}#ttl .sit:active{transform:translateY(6px);box-shadow:0 1px 0 var(--ink)}
#ttl p{margin:15px auto 0;font-size:16px;font-weight:700;line-height:1.25;color:#fff;background:var(--ink);border-radius:14px;padding:5px 15px;width:fit-content;max-width:100%}
</style>`);
document.body.insertAdjacentHTML('beforeend','<div id="ttl" role="dialog" aria-label="Excremental title page"><canvas></canvas><form><button class="sit" id="sit" type="submit"></button><p id="tline"></p></form></div>');
const TT={on:1,t:0,drop:1.2,y:-1,k:0,rip:0,
 play(){if(!this.on||this.go)return;this.go=1;initAudio();setTimeout(()=>flushSnd(false,1.3),60);$('ttl').classList.add('off');setTimeout(()=>{this.on=0;$('ttl').style.display='none';away();S.t=Date.now();ui()},CALM?60:480)},
 frame(dt){this.t+=dt;T+=dt;const e=$('ttl').firstChild,d=Math.min(2,devicePixelRatio||1),w=innerWidth,h=innerHeight;if(e.width!==Math.round(w*d)||e.height!==Math.round(h*d)){e.width=Math.round(w*d);e.height=Math.round(h*d);this.bg=null}
  const c=e.getContext('2d'),tall=w<h*.85,N=THEME[0];c.setTransform(d,0,0,d,0,0);c.lineJoin=c.lineCap='round';
  // pink tile, painted once
  const s=h/950;if(!this.bg){this.bg=document.createElement('canvas');this.bg.width=e.width;this.bg.height=e.height;const b=this.bg.getContext('2d');b.setTransform(s*d,0,0,s*d,e.width/2,0);b.lineJoin=b.lineCap='round';drawTile(b,w/2/s,tall?730:845);const g=b.createRadialGradient(0,420,240,0,420,Math.max(w/s,950)*.72);g.addColorStop(0,'#fff0');g.addColorStop(1,'#2b100c70');b.fillStyle=g;b.fillRect(-w/s,0,w/s*2,950)}c.drawImage(this.bg,0,0,w,h);
  // the toilet
  const ts=tall?Math.min(s*.8,w/640):s*.9,fl_=h*(tall?.775:.905),ty=fl_-850*ts;c.save();c.translate(w/2,ty);c.scale(ts,ts);c.fillStyle='#00000030';ell(c,10,FLOOR-3,230,13);c.fill();const sv=[surf,tank,fl.on];surf=600;tank=1;fl.on=false;drawToilet(c,N,true);water(c,N,false);
  this.drop-=dt;if(this.drop<0&&this.y<0){this.y=120;this.v=60;this.k=pick([0,2,3,4,6,7,8]);this.x=rnd(-60,60)}if(this.y>=0){this.v+=1500*dt;this.y+=this.v*dt;if(this.y>620&&!this.hit){this.hit=1;this.rip=1;wv[clamp(22+this.x/7|0,2,41)]+=16}if(this.y>780){this.y=-1;this.hit=0;this.drop=rnd(1.1,2.4)}else{const b=demo(this.k);c.save();c.translate(this.x+30,this.y);c.rotate(Math.PI/2);c.scale(1.15,1.15);c.translate(-43,-30);b.face=0;drawBody(c,b,'fall');c.restore()}}
  for(let i=0;i<44;i++){const l=waves[Math.max(0,i-1)],r=waves[Math.min(43,i+1)];wv[i]+=((l+r)/2-waves[i])*.2-waves[i]*.02;wv[i]*=.96}for(let i=0;i<44;i++)waves[i]=clamp(waves[i]+wv[i],-26,26);
  water(c,N,true);drawToilet(c,N,false);[surf,tank,fl.on]=sv;c.restore();
  // the management
  const lw=Math.min(w*(tall?.95:.8),h*(tall?.9:1.28)),z=lw/7.05,bs=lw/(tall?330:430),B0=[butt.x,butt.sq,butt.st,butt.v],V0=S.ven,ly=tall?Math.max(h*.2,ty+216*ts-lw*.12):h*.33;butt.x=0;butt.v=0;butt.sq=Math.sin(T*2.2)*1.6;butt.st=this.y>=0&&this.y<240?.5:0;S.ven=0;c.save();c.translate(w/2,0);c.scale(bs,bs);const dy=ly/bs-(tall?120:128);if(dy>0){c.fillStyle=THEME[0].shirt;c.fillRect(-150,-10,300,dy+4);c.strokeStyle=LINE;c.lineWidth=5;c.beginPath();c.moveTo(-150,-10);c.lineTo(-150,dy);c.moveTo(150,-10);c.lineTo(150,dy);c.stroke()}c.translate(0,Math.max(0,dy));drawButt(c);c.restore();[butt.x,butt.sq,butt.st,butt.v]=B0;S.ven=V0;
  // the cast, lined up on the floor
  const cs=tall?Math.min(w/800,h/1500):Math.min(h/900,w/1500),fy=fl_-104*cs*1.15,line=tall?[['dud',-.375,1.02,0],['corn',.375,.98,1],['gen',-.17,.86,0,62],['phan',.17,.86,1,62]]:[['vac',-.45,.8,0],['dud',-.335,1.3,0],['gen',-.215,1.12,0],['corn',.215,1.15,1],['phan',.335,1.2,1],['coo',.45,1.05,1]];
  for(const q of line){const k=cs*q[2],x=w/2+q[1]*w,b=Math.abs(Math.sin(T*2.4+q[1]*9))*7*cs,y=fl_-108*k-b+(q[4]||0)*cs;c.fillStyle='#00000030';ell(c,x,fl_+(q[4]||0)*cs,96*k,11*k);c.fill();castAt(c,q[0],x,y,k,0,q[3]&&q[0]!=='corn')}
  // the name
  c.save();c.translate(w/2,ly);c.rotate(-.03);c.font=`400 ${z*1.62}px Modak,"Baloo 2",sans-serif`;c.textAlign='left';c.textBaseline='alphabetic';const W='Excremental',tw=c.measureText(W).width,sc=lw/tw;c.scale(sc,sc);let x=-tw/2;const L=[...W].map((ch,i)=>{const a=c.measureText(ch).width,p=[ch,x+a/2,Math.sin(T*2.6-i*.55)*z*.035-Math.sin((i+.5)/11*Math.PI)*z*.2,(i-5)*.012+Math.sin(T*1.8+i)*.012];x+=a;return p});c.textAlign='center';
  const all=(f)=>{for(const[ch,X,Y,r]of L){c.save();c.translate(X,Y+z*.5);c.rotate(r);f(ch);c.restore()}};
  all(ch=>{c.lineWidth=z*.44;c.strokeStyle=LINE;c.strokeText(ch,0,z*.1);c.strokeText(ch,0,0)});all(ch=>{c.lineWidth=z*.2;c.strokeStyle='#fff1e4';c.strokeText(ch,0,0)});
  const g=c.createLinearGradient(0,-z*1.15,0,z*.05);g.addColorStop(0,'#cf8a4c');g.addColorStop(.5,'#96532a');g.addColorStop(1,'#5f3017');all(ch=>{c.fillStyle=g;c.fillText(ch,0,0)});
  c.restore()}};
/* tiles only, without the window and the pictures */
function drawTile(c,HW,F){const L=-HW,W2=HW*2;c.fillStyle='#f9a9ba';c.fillRect(L,0,W2,950);const s=58;for(let r=0;r*s<560;r++)for(let i=-Math.ceil(HW/s)-1;i<HW/s+1;i++){const x=i*s+(r%2)*s/2;rr(c,x+2,r*s+2,s-4,s-4,7);c.fillStyle=['#fbb4c3','#f8a1b4','#fdbecb','#f9aabb'][Math.abs(i*7+r*13+i*r)%4];c.fill();c.fillStyle='#ffffff55';rr(c,x+7,r*s+7,s-30,5,3);c.fill()}
 c.fillStyle='#2ba79d';c.fillRect(L,560,W2,F-545);c.fillStyle='#3cc9bd';c.fillRect(L,560,W2,24);c.fillStyle='#1b7f78';c.fillRect(L,584,W2,7);for(let x=-Math.ceil(HW/90)*90;x<HW;x+=90){c.fillStyle='#ffffff14';c.fillRect(x+10,602,64,F-625)}
 c.fillStyle='#fff4ea';c.fillRect(L,F,W2,960-F);const t=74;for(let r=0;r<(950-F)/52;r++)for(let i=-Math.ceil(HW/t)-1;i<HW/t+1;i++)if((i+r)&1){c.fillStyle='#8d4d5c';c.fillRect(i*t,F+3+r*52,t,52)}c.fillStyle=LINE;c.fillRect(L,F-3,W2,6)}
$('ttl').querySelector('form').addEventListener('submit',e=>{e.preventDefault();TT.play()});
{const old=S.drops>0||S.all>0;$('sit').textContent=old?'Sit back down':'Take a seat';$('tline').textContent=old?`${fmt(S.m)} doobloons waiting`:'A game about poop, with feelings.';$('sit').focus({preventScroll:true})}
window.TT=TT;
