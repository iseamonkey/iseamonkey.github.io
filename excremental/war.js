"use strict";
/* THE BATTLE OF WATERLOO: catapult physics (Matter.js) plus recruiting, barricades and research. */
{
const UN=[
 {id:'log',n:'Conscript',c:0,r:17,d:2.4,hp:34,x:'Free. Dependable. Slightly damp.'},
 {id:'nug',n:'Nugget squad',c:15,r:10,d:1.8,hp:12,x:'Six pellets in a wide spray.'},
 {id:'corn',n:'Kernel grenadier',c:30,r:16,d:2,hp:10,x:'Pops on impact. Buttery shrapnel.'},
 {id:'kale',n:'Field medic',c:40,r:19,d:1.6,hp:150,x:'A tough roadblock that patches up the gate.'},
 {id:'taco',n:'Flamethrower',c:55,r:16,d:2,hp:10,x:'Leaves a burning puddle.'},
 {id:'ghost',n:'Phantom recon',c:70,r:18,d:3.4,hp:1,x:'Flies straight through walls and rats.'},
 {id:'rad',n:'Gas trooper',c:100,r:17,d:2,hp:10,x:'A cloud that slows and sickens.'},
 {id:'gold',n:'The heavy',c:140,r:23,d:7,hp:90,x:'Very dense. Ends conversations.'},
 {id:'void',n:'Singularity',c:220,r:16,d:3,hp:1,x:'Pulls everyone into a group hug.'}];
const TE={pow:{n:'Springier seat',x:'+15% damage',c:120},gate:{n:'Thicker gate',x:'+30 gate health',c:100},rel:{n:'Greased hinge',x:'Reload 12% faster',c:150},tp:{n:'Quartermaster',x:'+20 supplies per battle',c:130}};
// things to build: c supplies, lv the first episode it shows up in
const BL=[
 {id:'roll',n:'Loo roll',c:7,hp:95,lv:0,x:'Stack them up. Rats have to chew through.'},
 {id:'brush',n:'Bog brush',c:12,hp:70,lv:1,x:'Hurts anything that bites it.'},
 {id:'post',n:'Plunger post',c:24,hp:70,lv:2,x:'Fires by itself. Higher means further.'},
 {id:'soap',n:'Soap',c:9,hp:0,lv:3,x:'Sends marchers sliding back. Three uses.'},
 {id:'mist',n:'Air freshener',c:20,hp:60,lv:4,x:'Puffs a cloud that slows everyone down.'}];
const HOW=['Spend supplies on walls first: tap a square to build, tap again to stack. Then drag back and let go to fling troops. Your own troops sail over your walls. You can switch to building mid-battle, and time slows while you do.',
 'New: bog brushes hurt whatever bites them. Lid rats block straight shots, so lob over the top.',
 'New: plunger posts fire by themselves and reach further from the top of a stack. Knock out the fort’s legs to bring it down.',
 'New: soap sends marchers sliding back. Gators chew fast, so give them something thick.',
 'New: air fresheners slow a crowd. Ratsputin teleports, so protect more than one spot.',
 'Everything you’ve got. The Baron will go through a thin wall in seconds.'];
const drawB=(c,k,t=T,n=3)=>{if(k==='roll'){rr(c,-23,-23,46,46,9);fs(c,'#fff',LINE,4);c.strokeStyle='#cfdfe4';c.lineWidth=3;c.beginPath();for(const y of[-10,2,13]){c.moveTo(-20,y);c.lineTo(20,y)}c.stroke();ell(c,0,-20,13,4);fs(c,'#a8622f',LINE,3)}
 if(k==='brush'){rr(c,-20,8,40,15,6);fs(c,'#3cc9bd',LINE,4);for(let i=-2;i<3;i++){c.strokeStyle=LINE;c.lineWidth=9;c.beginPath();c.moveTo(i*8,8);c.lineTo(i*11+Math.sin(t*3+i)*1.5,-21);c.stroke();c.strokeStyle='#dff4ff';c.lineWidth=4;c.stroke()}}
 if(k==='post'){rr(c,-20,-3,40,26,6);fs(c,'#c98a3a',LINE,4);rr(c,-14,-15,30,10,4);fs(c,'#d9a45c',LINE,3);c.beginPath();c.moveTo(14,-20);c.quadraticCurveTo(30,-22,32,2);c.lineTo(28,2);c.quadraticCurveTo(22,-6,14,-3);c.closePath();fs(c,'#d8433a',LINE,3)}
 if(k==='soap'){for(let i=0;i<n;i++){rr(c,-24,14-i*5,48,9,4);fs(c,i%2?'#ffd8e6':'#ffb6cf',LINE,3)}ell(c,-12,10-n*5+5,5,5);fs(c,'#ffffffcc','#8fd6ff',2);ell(c,6,7-n*5+5,7,7);fs(c,'#ffffffcc','#8fd6ff',2)}
 if(k==='mist'){rr(c,-15,-12,30,35,8);fs(c,'#8f6fe0',LINE,4);rr(c,-9,-23,18,12,4);fs(c,'#fff',LINE,3);ell(c,0,5,8,8);fs(c,'#b9f0a0',LINE,3)}};

const has=u=>u.id==='log'||S.logs[u.id]>0,W0=()=>{const w=M('war');w.r=w.r||{nug:3};w.k=w.k||{};return w},tc=k=>Math.round(TE[k].c*2.3**(W0().k[k]||0));
const EN={
 rat:{n:'Rat',hp:26,sp:1.15,w:46,h:34,dm:6,c:'#8d86a0',v:4},
 shield:{n:'Lid rat',hp:58,sp:.85,w:48,h:42,dm:8,c:'#6f7d92',v:8},
 snipe:{n:'Cap flicker',hp:22,sp:0,w:44,h:36,dm:4,c:'#a07a6a',v:7},
 mut:{n:'Mutant',hp:120,sp:.7,w:66,h:58,dm:14,c:'#7fae4a',v:16},
 gator:{n:'Gator',hp:210,sp:.62,w:136,h:48,dm:20,c:'#57a04a',v:28},
 rasp:{n:'Ratsputin',hp:360,sp:.3,w:72,h:92,dm:12,c:'#7d7596',v:120,boss:1},
 baron:{n:'Baron von Chomp',hp:720,sp:.36,w:190,h:92,dm:22,c:'#4a9040',v:300,boss:1}};
// waves: [seconds, kind, count]; fort: stacks of blocks, with rats on top
const L=[
 {n:'Skirmish at the S-bend',w:[[3,'rat',2],[13,'rat',3],[26,'rat',4]],f:[['c',880,0],['c',880,1],['p',880,2]],top:[['snipe',880,3]]},
 {n:'The grease trap',w:[[3,'rat',3],[12,'shield',2],[24,'rat',4],[34,'shield',3]],f:[['c',820,0],['c',900,0],['p',860,1],['b',1010,0],['b',1010,1]],top:[['snipe',860,2],['snipe',1010,2]]},
 {n:'Siege of Septic Ridge',w:[[5,'rat',4],[18,'shield',2],[30,'mut',1],[42,'rat',5],[52,'mut',1]],f:[['s',800,0],['s',920,0],['p',860,1.8],['c',860,2.3],['p',860,3.3],['s',1030,0],['c',1030,1.8],['c',1030,2.8]],top:[['snipe',820,2.3],['snipe',860,3.8],['snipe',1030,3.8]]},
 {n:'Gator aid',w:[[3,'rat',4],[12,'gator',1],[26,'shield',3],[36,'gator',1],[48,'mut',2],[58,'gator',2]],f:[['b',840,0],['c',900,0],['c',960,0],['p',930,1],['c',930,1.5]],top:[['snipe',930,2.5]]},
 {n:'Ratsputin’s ritual',w:[[2,'rasp',1],[10,'rat',3],[24,'shield',3],[38,'mut',2],[54,'rat',5]],f:[['s',860,0],['s',980,0],['p',920,1.8],['c',890,2.3],['c',950,2.3]],top:[['snipe',890,3.3],['snipe',950,3.3]]},
 {n:'The Battle of Waterloo',w:[[3,'shield',4],[14,'gator',1],[24,'mut',2],[34,'baron',1],[46,'rat',6],[60,'gator',2],[74,'mut',3]],f:[['s',820,0],['s',900,0],['s',980,0],['p',860,1.8],['p',950,1.8],['c',860,2.3],['c',950,2.3],['p',905,3.3]],top:[['snipe',860,3.3],['snipe',905,3.8],['snipe',950,3.3]]}];
function rat(c,e,t){const w=e.w,h=e.h,k=e.k,run=Math.sin(t*14+e.s)*4,hit=e.hit>0;c.save();if(hit)c.translate(rnd(-2,2),0);const col=hit?'#fff':e.c;
 if(k==='gator'||k==='baron'){const b=k==='baron',op=(e.at>0?.4:.12)+Math.sin(t*5+e.s)*.06;c.strokeStyle=LINE;c.lineWidth=h*.3;c.beginPath();for(const x of[-.25,.28]){c.moveTo(w*x,h*.2);c.lineTo(w*x+run,h*.46)}c.stroke();c.beginPath();c.moveTo(w*.72,-h*.1+run);c.quadraticCurveTo(w*.4,h*.5,-w*.12,h*.36);c.lineTo(-w*.14,-h*.3);c.quadraticCurveTo(w*.3,-h*.62,w*.72,-h*.1+run);fs(c,col,LINE,5);for(let i=0;i<5;i++){poly(c,w*(-.02+i*.12),-h*(.42-Math.abs(i-1)*.04),w*(.05+i*.12),-h*(.66-i*.05),w*(.1+i*.12),-h*(.4-i*.05));fs(c,'#3f7d3a',LINE,3)}
  for(const s of[1,-1]){c.save();c.translate(-w*.12,s>0?h*.08:-h*.02);c.rotate(s>0?-op*.55:op*.55);rr(c,-w*.42,s>0?-h*.02:-h*.3,w*.46,h*.28,h*.12);fs(c,s>0?'#3f7d3a':col,LINE,5);for(let i=0;i<5;i++){poly(c,-w*.38+i*w*.075,s>0?0:-h*.03,-w*.33+i*w*.075,s>0?0:-h*.03,-w*.355+i*w*.075,(s>0?-1:1)*h*.13);fs(c,'#fff',LINE,2)}c.restore()}ell(c,-w*.12,-h*.4,h*.17,h*.17);fs(c,'#ffe066',LINE,4);ell(c,-w*.14,-h*.4,h*.05,h*.1);fs(c,LINE,null);
  if(b){c.beginPath();c.arc(-w*.08,-h*.5,h*.3,Math.PI,0);c.closePath();fs(c,'#3a3f4d',LINE,5);poly(c,-w*.08-6,-h*.78,-w*.08+6,-h*.78,-w*.08,-h*1.1);fs(c,'#ffdc3d',LINE,3);if(e.hp>e.mx/2){ell(c,-w*.12,-h*.4,h*.21,h*.21);c.strokeStyle='#ffdc3d';c.lineWidth=5;c.stroke()}}}
 else if(k==='rasp'){c.save();c.scale(.44,.44);c.translate(0,-4);CAST.rasp.d(c,e.at>0);c.restore();glow(c,0,-20,80,'#c6ff3d',.2+.1*Math.sin(t*4))}
 else{const m=k==='mut';c.strokeStyle='#ff9fb4';c.lineWidth=5;for(let i=0;i<(m?2:1);i++){c.beginPath();c.moveTo(w*.42,h*.1);c.quadraticCurveTo(w*.75,h*.3-i*h*.6,w*.82,-h*.25-i*h*.2+run);c.stroke()}c.strokeStyle=LINE;c.lineWidth=6;c.beginPath();for(const x of[-.2,.22]){c.moveTo(w*x,h*.25);c.lineTo(w*x+run*(x>0?1:-1),h*.48)}c.stroke();ell(c,w*.06,0,w*.44,h*.42);fs(c,col,LINE,4.5);
  for(let q=0;q<(m?2:1);q++){c.save();c.translate(-w*.3,q?-h*.42:-h*.06);ell(c,h*.18,-h*.28,h*.17,h*.17);fs(c,'#ff9fb4',LINE,3.5);c.beginPath();c.moveTo(-w*.32,h*.08);c.quadraticCurveTo(-w*.02,-h*.42,h*.3,-h*.1);c.quadraticCurveTo(h*.3,h*.26,-w*.05,h*.24);c.closePath();fs(c,col,LINE,4);ell(c,-w*.32,h*.08,4.5,4);fs(c,'#ff7d8a',LINE,2.5);ell(c,-w*.02,-h*.08,5.5,6);fs(c,m?'#ffe066':'#fff',LINE,2.5);ell(c,-w*.04,-h*.08,2.3,3);fs(c,LINE,null);rr(c,-w*.2,h*.16,4,8,1);fs(c,'#ffe9a0',LINE,2);c.restore()}
  if(k==='shield'){c.save();c.translate(-w*.66,-2);c.scale(.36,1);ell(c,0,0,30,30);fs(c,'#b9c4d2',LINE,5);ell(c,0,0,18,18);c.strokeStyle='#8492a6';c.lineWidth=4;c.stroke();c.restore()}
  if(k==='snipe'){rr(c,-w*.38,-h*.74,w*.5,9,4);fs(c,'#c22347',LINE,3)}}
 c.restore();if(e.hp<e.mx&&!EN[k].boss){rr(c,-24,-h*.5-20,48,8,4);fs(c,LINE,null);rr(c,-23,-h*.5-19,46*e.hp/e.mx,6,3);fs(c,'#ff5e5e',null)}}
function sewer(c,w,h,gy,i){const hue=[['#27484a','#16302f'],['#4a4427','#2f2a15'],['#3a3550','#211d33'],['#25503a','#133022'],['#46244f','#2a1231'],['#54312a','#321814']][i%6];c.fillStyle=lg(c,0,0,0,gy,hue[1],hue[0]);c.fillRect(-60,-900,w+120,gy+900);c.strokeStyle='#00000030';c.lineWidth=4;for(let y=gy-44,r=0;y>-900;y-=44,r++)for(let x=-(r%2)*48;x<w;x+=96){rr(c,x+4,y+4,88,36,7);c.fillStyle=(x*7+r*3)%5<1?'#ffffff12':'#ffffff07';c.fill()}
 for(const x of[.36,.78]){const X=w*x,Y=gy-330;ell(c,X,Y,74,74);fs(c,'#5d6b70',LINE,7);ell(c,X,Y,54,54);fs(c,'#0c1414',LINE,5);c.fillStyle='#7fae4a';rr(c,X-24,Y+26,48,60+Math.sin(T*2+x*9)*12,16);c.fill();ell(c,X,Y+88,30+Math.sin(T*3)*3,9);c.fill()}
 for(const x of[.14,.57]){const X=w*x,Y=gy-250;glow(c,X,Y,170+Math.sin(T*9+x*20)*8,'#ffb84a',.4);poly(c,X-9,Y+34,X+9,Y+34,X+5,Y+4,X-5,Y+4);fs(c,'#7a4a22',LINE,4);c.beginPath();c.moveTo(X-11,Y+6);c.quadraticCurveTo(X-15,Y-14,X+Math.sin(T*11)*4,Y-32);c.quadraticCurveTo(X+15,Y-14,X+11,Y+6);c.closePath();fs(c,'#ffb63d',LINE,4)}}
function ground(c,w,gy,b){c.fillStyle='#1c2420';c.fillRect(-60,gy,w+120,80);c.fillStyle='#6f7a72';c.fillRect(-60,gy,w+120,34);c.fillStyle='#8d9a8f';c.fillRect(-60,gy,w+120,9);c.fillStyle=LINE;c.fillRect(-60,gy-3,w+120,5);c.fillRect(-60,gy+34,w+120,5);c.fillStyle='#6b7f2c';c.beginPath();c.moveTo(-60,b);c.lineTo(-60,gy+50);for(let x=-60;x<=w+60;x+=30)c.lineTo(x,gy+50+Math.sin(x*.03+T*2)*5);c.lineTo(w+60,b);c.closePath();c.fill();c.strokeStyle='#a9c04a';c.lineWidth=5;c.beginPath();for(let x=-60;x<=w+60;x+=30)c.lineTo(x,gy+52+Math.sin(x*.03+T*2)*5);c.stroke()}
const ball=(c,k,r,a)=>{const s=SP[SPI[k]];if(s.glow)glow(c,0,0,r*2.4,s.glow,.5);c.save();if(s.a)c.globalAlpha=s.a;c.save();c.rotate(a);ell(c,0,0,r,r*.96);fs(c,s.c,LINE,4);ell(c,-r*.3,-r*.35,r*.42,r*.26,-.5);fs(c,s.l,null);if(k==='corn')for(let i=0;i<4;i++){ell(c,Math.cos(i*1.7)*r*.55,Math.sin(i*1.7)*r*.55,r*.22,r*.17,i);fs(c,'#ffd83d','#a86a0c',1.5)}c.restore();if(r>13){for(const q of[-1,1]){ell(c,q*r*.34,-r*.05,r*.26,r*.29);fs(c,'#fff',LINE,2);ell(c,q*r*.34+r*.08,-r*.03,r*.11,r*.13);fs(c,LINE,null)}c.beginPath();c.arc(0,-r*.32,r*.78,Math.PI*1.04,-.12);c.closePath();fs(c,'#5a6b3a',LINE,3)}c.restore()};
function make(i){const Mt=Matter,{Bodies:Bo,Body,Composite:Co}=Mt,l=L[i],wr=W0(),en=Mt.Engine.create();en.gravity.y=1;const GY=600,WW=MG.w<620?860:1200,SH=WW-1200,SK=WW<1200?.72:1,bits=new Bits(),guard=[],foes=[],blk=[],fire=[],caps=[],rolls=[],late=[];let gmax=100+30*(wr.k.gate||0),gate_=gmax,tm=0,sel='log',cd=0,drag=null,mode='build',bsel='roll',sup=[42,62,84,100,118,150][i]+20*(wr.k.tp||0),pl=[],last_=-1,acc=0,wi=0,fly=[],phase='set',kx0=0,arm=0,won=0,k=1,oy=0,ox=0,aimK={a:-.6,p:.7},got=0,shots=0;
 const pw=1+.15*(wr.k.pow||0),C={g:1,b:2,e:4,p:8,m:16,w:32};
 Co.add(en.world,[Bo.rectangle(WW/2,GY+60,WW*3,120,{isStatic:true,friction:.9,collisionFilter:{category:C.g}}),Bo.rectangle(WW+420,GY-400,40,1400,{isStatic:true,collisionFilter:{category:C.g,mask:C.b|C.p}})]);
 const BT={c:[54,54,40,'#b57a3f'],p:[170,20,34,'#c98a3a'],s:[38,97,90,'#7f8c95'],b:[50,54,30,'#4d7fa8']};
 for(const[t,x,y]of l.f){const q=BT[t],b=Bo.rectangle(x+SH,GY-y*54-q[1]/2,q[0],q[1],{friction:.8,density:t==='s'?.003:.0011,collisionFilter:{category:C.b}});b.g={t:'b',k:t,hp:q[2],mx:q[2],c:q[3],w:q[0],h:q[1]};blk.push(b)}Co.add(en.world,blk);
 const spawn=(kind,x,y,march)=>{const e=EN[kind],b=Bo.rectangle(x,y,e.w,e.h,{inertia:Infinity,friction:march?0:.6,frictionAir:.01,density:.002,collisionFilter:{category:march?C.m:C.e,mask:march?C.g|C.p|C.w:C.g|C.b|C.p}});b.g={t:'e',...e,k:kind,mx:e.hp,s:rnd(9),st:0,at:0,ac:rnd(1),hit:0,march,tp:5,sl:0};foes.push(b);Co.add(en.world,b);return b};
 for(const[kd,x,y]of l.top)spawn(kd,x+SH,GY-y*54-EN[kd].h/2-1,0);
 const hurt=(b,d,q)=>{const g=b.g;if(!g||g.hp<=0||d<.5)return;if(g.t==='e'){if(g.k==='shield'&&q&&q.vx>2&&q.vy<4)d*=.3;g.hp-=d;g.hit=.12;squeak();if(d>8)bits.text(b.position.x+rnd(-10,10),b.position.y-g.h/2-16,Math.round(d),'#fff',19);if(g.hp<=0){Co.remove(en.world,b);foes.splice(foes.indexOf(b),1);got+=g.v;sup+=Math.ceil(g.v*.6);if(mode==='build')hud();S.mg.lumps=(S.mg.lumps||0)+g.v;bits.text(b.position.x,b.position.y-34,'+'+g.v+' lumps','#ffe44a',22);bits.burst(b.position.x,b.position.y,16,{c:g.c,g:500},220);g.boss?(boom(1.2),MG.shake=20):splat(.8);voice(700,.25,1.3,.3,.09)}}
  else{g.hp-=d;if(g.hp<=0&&!g.dead){g.dead=1;Co.remove(en.world,b);const a=g.t==='b'?blk:guard;const n=a.indexOf(b);if(n>=0)a.splice(n,1);bits.burst(b.position.x,b.position.y,g.t==='b'?9:6,{c:g.c||'#8d4d26',g:600,r:7},190)}}};
 const blast=(x,y,R,d,f)=>{for(const b of[...foes,...blk]){const dx=b.position.x-x,dy=b.position.y-y,q=Math.max(0,Math.hypot(dx,dy)-b.g.w*.4);if(q<R){const m=1-q/R;Body.setVelocity(b,{x:b.velocity.x+dx/(q+20)*f*m/(b.g.boss?4:1),y:b.velocity.y-f*.7*m/(b.g.boss?4:1)});b.g.st=.5;hurt(b,d*m*pw+d*.2)}}};
 const land=b=>{const g=b.g;if(g.done)return;g.done=1;const{x,y}=b.position;splat(.7);matSnd(g.k);
  if(g.k==='corn'){boom(.7);blast(x,y,125,34,9);MG.shake=8;bits.burst(x,y,26,{c:'#fff3b8',g:500,r:7},330);g.hp=0}
  if(g.k==='taco'){fire.push({x,y:GY,t:6,r:78,k:'f'});blast(x,y,70,10,3);g.hp=0}
  if(g.k==='rad'){fire.push({x,y:Math.min(y,GY-40),t:8,r:115,k:'g'});g.hp=0;fart(.7,60,.3)}
  if(g.k==='void'){fire.push({x,y:Math.min(y,GY-90),t:3.2,r:240,k:'v'});g.hp=0}
  if(g.k==='kale'){gate_=Math.min(gmax,gate_+22);bits.text(95,GY-170,'+22 gate','#8dff9a',26);coin(8)}
  if(g.k==='gold'){boom(.6);MG.shake=9}
  if(g.hp<=0)late.push(b);else guard.push(b)};
 // building: a row of columns you can stack four high
 const BX=262,BW=50,NC=WW<1200?6:9,cols=Array.from({length:NC},()=>[]),soaps=[],cx_=c=>BX+BW*c+BW/2;
 const lay=c=>cols[c].forEach((b,n)=>Body.setPosition(b,{x:cx_(c),y:GY-23-n*46}));
 const colAt=(x,y)=>{const wx=(x-ox)/k,wy=(y-oy)/k,q=Math.floor((wx-BX)/BW);return q>=0&&q<NC&&wy>GY-260&&wy<GY+70?q:-1};
 const place=q=>{const d=BL.find(b=>b.id===bsel),st=cols[q],sp=soaps.find(s=>s.col===q);
  if(bsel==='x'){if(sp){soaps.splice(soaps.indexOf(sp),1);sup+=4}else if(st.length){const b=st.pop(),f=BL.find(z=>z.id===b.g.k);sup+=Math.floor(f.c*.6*b.g.hp/b.g.mx);rolls.splice(rolls.indexOf(b),1);Co.remove(en.world,b)}else return;click();hud();return}
  if(sup<d.c){nope();return}if(sp||st.length>=4||d.id==='soap'&&st.length||st.length&&st[st.length-1].g.k==='brush'){nope();return}
  if(foes.some(f=>f.g.march&&Math.abs(f.position.x-cx_(q))<f.g.w/2+28)&&!st.length){nope();return}
  sup-=d.c;if(d.id==='soap')soaps.push({col:q,x:cx_(q),n:3});else{const b=Bo.rectangle(cx_(q),GY,46,46,{isStatic:true,friction:.8,collisionFilter:{category:C.w,mask:C.m|C.b}});b.g={t:'r',k:d.id,r:23,w:46,h:46,hp:d.hp,mx:d.hp,c:'#fff',col:q,cd:rnd(1),pop:.2};st.push(b);rolls.push(b);Co.add(en.world,b);lay(q)}
  d.id==='soap'?squeak():plop(.5);bits.burst(cx_(q),GY-23-46*Math.max(0,st.length-1),6,{c:'#ffffffcc',r:5},110);hud()};
 const begin=()=>{phase='go';mode='fling';brass([[0,1],[0,1],[4,1],[7,2]],.1);hud()};
 const defend=dt=>{for(const b of rolls){const g=b.g;g.cd-=dt;g.pop=Math.max(0,(g.pop||0)-dt);g.hit=Math.max(0,(g.hit||0)-dt);const n=cols[g.col].indexOf(b);
   if(g.k==='post'&&g.cd<=0){let t=null,bd=330+n*85;for(const f of foes){const d=Math.hypot(f.position.x-b.position.x,(f.position.y-b.position.y)*1.2);if(d<bd){bd=d;t=f}}if(t){g.cd=1.7;const d=Math.max(.18,bd/620);pl.push({x:b.position.x+20,y:b.position.y-14,vx:(t.position.x-b.position.x-20-(t.g.march&&!t.g.tg?t.g.sp*70*d:0))/d,vy:(t.position.y-b.position.y+14)/d-210*d,t:1.6});whoosh(.1)}}
   if(g.k==='mist'&&g.cd<=0&&foes.some(f=>f.g.march&&f.position.x-b.position.x<300&&f.position.x>b.position.x-60)){g.cd=4.2;fire.push({x:b.position.x+85,y:GY-45,t:2.6,r:105,k:'m'});if(on())noise(AC.currentTime,AC.currentTime+.3).connect(filt('highpass',4500,1,env(AC.currentTime,.01,.1,.25)))}}
  for(const f of foes){const g=f.g;if(g.tg&&g.tg.g&&g.tg.g.k==='brush'){g.pr=(g.pr||0)-dt;if(g.pr<=0){g.pr=.5;hurt(f,9*pw);if(g.hp<=0)break}}}
  for(let j=soaps.length-1;j>=0;j--){const s=soaps[j];for(const f of foes){const g=f.g;if(!g.march||g.slid===s||Math.abs(f.position.x-g.w*.3-s.x)>26||f.position.y<GY-g.h/2-14)continue;g.slid=s;const hv=g.w>100;g.st=hv?.8:1.3;Body.setVelocity(f,{x:hv?5:9,y:-2.5});hurt(f,5);squeak();bits.text(f.position.x,f.position.y-40,pick(['Whoops!','Slippy!','Who put THAT there?']),'#ffd8e6',22);if(--s.n<=0){soaps.splice(j,1);break}}}
  for(let j=pl.length-1;j>=0;j--){const p=pl[j];p.t-=dt;p.vy+=420*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const h=foes.find(f=>Math.abs(f.position.x-p.x)<f.g.w/2+10&&Math.abs(f.position.y-p.y)<f.g.h/2+12);if(h){if(!h.g.boss&&h.g.w<100){Body.setVelocity(h,{x:h.velocity.x+3,y:-1.5});h.g.st=.3}hurt(h,15*pw);boing(200);pl.splice(j,1)}else if(p.t<0||p.y>GY)pl.splice(j,1)}};
 Mt.Events.on(en,'collisionStart',ev=>{for(const p of ev.pairs)for(const[a,b]of[[p.bodyA,p.bodyB],[p.bodyB,p.bodyA]]){const g=a.g,h=b.g;if(!g){continue}const sp=Math.hypot((a.pv?.x||0)-(b.pv?.x||0),(a.pv?.y||0)-(b.pv?.y||0));
  if(g.t==='p'){if(h&&h.t!=='p'&&h.t!=='r'&&sp>2.5)late.push([b,sp*g.d*(h.t==='b'?.9:1)*pw,a.pv]);if(!g.ghost&&!g.done)late.push(['land',a])}
  else if(g.t==='b'&&h&&h.t==='e'&&sp>3.5&&a.pv.y>1)late.push([b,sp*5*Math.sqrt(a.mass)]);
  else if(!h&&sp>8)late.push([a,(sp-6)*4])}});
 const OR={x:176,y:GY-118},vel=(dx,dy)=>{const d=Math.hypot(dx,dy),m=Math.min(1,d/(170/Math.max(.55,k)*k))*21.5;return d<6?null:{x:dx/d*m,y:dy/d*m,m}};
 const lob=v=>{if(cd>0||!v||phase!=='go')return;let u=UN.find(q=>q.id===sel);if(u.c){if(!(wr.r[sel]>0)){sel='log';u=UN[0]}else{wr.r[sel]--}}cd=(u.id==='log'?1.25:1.5)*.88**(wr.k.rel||0);arm=1;shots++;whoosh();fart(.18,150,.2);
  const n=u.id==='nug'?6:1;for(let j=0;j<n;j++){const gh=u.id==='ghost',b=Bo.circle(OR.x,OR.y,u.r,{friction:.7,frictionAir:.0015,restitution:u.id==='nug'?.45:.12,density:u.id==='gold'?.009:.0022,isSensor:gh,collisionFilter:{category:C.p,mask:C.g|C.b|C.e|C.m|C.p}});b.g={t:'p',k:u.id,d:u.d,hp:u.hp,mx:u.hp,r:u.r,ghost:gh,age:0,c:SP[SPI[u.id]].c};Body.setVelocity(b,{x:v.x*(n>1?rnd(.86,1.14):1),y:v.y*(n>1?rnd(.86,1.14):1)});b.pv={...b.velocity};fly.push(b);Co.add(en.world,b)}hud()};
 const hud=()=>{const e=$('mgu');if(mode==='build'){const a=BL.filter(b=>b.lv<=i);e.innerHTML=`<button class="un gob" id="wgo">${phase==='set'?'Start<br>battle':'Back to<br>flinging'}</button>`+a.map(q=>`<button class="un ${bsel===q.id?'sel':''} ${sup<q.c?'no':''}" data-b="${q.id}" title="${q.x}"><canvas width="104" height="76"></canvas>${q.n}<br>${q.c}</button>`).join('')+`<button class="un ${bsel==='x'?'sel':''}" data-b="x"><canvas width="104" height="76"></canvas>Take back</button>`;
   $('wgo').onclick=()=>{if(phase==='set')begin();else{mode='fling';click();hud()}};e.querySelectorAll('[data-b]').forEach(b=>{const q=b.querySelector('canvas').getContext('2d');q.translate(52,38);if(b.dataset.b==='x'){q.strokeStyle='#ff8a8a';q.lineWidth=11;q.lineCap='round';q.beginPath();q.moveTo(-16,-16);q.lineTo(16,16);q.moveTo(16,-16);q.lineTo(-16,16);q.stroke()}else{q.scale(1.25,1.25);drawB(q,b.dataset.b)}b.onclick=()=>{bsel=b.dataset.b;click();hud()}});return}
  e.innerHTML=`<button class="un gob" id="wbd">Build<br>(${sup})</button>`+UN.filter(has).map(q=>`<button class="un ${sel===q.id?'sel':''} ${q.c&&!wr.r[q.id]?'no':''}" data-u="${q.id}"><canvas width="104" height="76"></canvas>${q.n}<br>${q.c?'×'+(wr.r[q.id]||0):'∞'}</button>`).join('');$('wbd').onclick=()=>{mode='build';drag=null;click();hud()};e.querySelectorAll('[data-u]').forEach(b=>{const q=b.querySelector('canvas').getContext('2d');q.translate(52,44);ball(q,b.dataset.u,26,0);b.onclick=()=>{if(b.classList.contains('no')){nope();return}sel=b.dataset.u;click();hud()}})};hud();
 const sim=v=>{const p=[];let x=OR.x,y=OR.y,a=v.x,b=v.y;for(let n=0;n<46;n++){a*=.9985;b=b*.9985+.278;x+=a;y+=b;if(y>GY-10)break;if(n%3===2)p.push([x,y])}return p};
 const keyV=()=>({x:Math.cos(aimK.a)*aimK.p*21.5,y:Math.sin(aimK.a)*aimK.p*21.5});
 const view=(w,h)=>{const bar=$('mgu').offsetHeight||70;k=Math.min(w/WW,(h-bar)/620);ox=(w-WW*k)/2;const ex=Math.max(0,h-bar-620*k),gs=h-bar-Math.max(62*k,34)-ex*.34;oy=gs-GY*k};
 return{step(dt){view(MG.w,MG.h);bits.step(dt);if(mode==='build'&&phase==='go')dt*=.25;if(phase!=='go'){acc=0;return}tm+=dt;cd-=dt;arm*=.9;acc+=dt;if(kx()||ky()){aimK.k=1;aimK.a=clamp(aimK.a+ky()*dt,-1.5,.1);aimK.p=clamp(aimK.p+kx()*dt*.6,.2,1)}
  while(wi<l.w.length&&tm>=l.w[wi][0]){const[,kd,n]=l.w[wi++];for(let j=0;j<n;j++)spawn(kd,WW+60+j*(EN[kd].w+26),GY-EN[kd].h/2-1,1);if(EN[kd].boss){bits.text(WW/2,220,EN[kd].n+'!','#ff8a8a',54);boom(1);brass([[0,2],[-1,2],[-2,4]],.2)}}
  // next wave comes early if the field is clear
  if(wi<l.w.length&&!foes.some(f=>f.g.march)&&l.w[wi][0]-tm>3)tm=l.w[wi][0]-3;
  while(acc>=1/60){acc-=1/60;for(const b of[...fly,...foes,...blk])b.pv={x:b.velocity.x,y:b.velocity.y};Mt.Engine.update(en,1000/60);
   for(const q of late.splice(0)){if(Array.isArray(q)){if(q[0]==='land')land(q[1]);else hurt(...q)}else{Co.remove(en.world,q);const n=fly.indexOf(q);if(n>=0)fly.splice(n,1)}}
   for(const b of foes){const g=b.g;if(!g.march||g.st>0)continue;const F=b.position.x-g.w/2;g.tg=null;if(F<118)g.tg='gate';else for(const p of[...guard,...rolls])if(Math.abs(p.position.y-b.position.y)<g.h/2+34){const d=F-p.position.x-(p.g.r||20);if(d<14&&d>-g.w){g.tg=p;break}}if(b.position.y>GY-g.h/2-8)Body.setVelocity(b,{x:g.tg?0:-g.sp*(g.sl>0?.4:1)*1.25*SK,y:b.velocity.y})}}
  for(let j=fly.length-1;j>=0;j--){const b=fly[j],g=b.g;g.age+=dt;if(g.age>(g.k==='kale'?30:17)||b.position.y>GY+50||b.position.x>WW+380||b.position.x<-80||g.dead){Co.remove(en.world,b);fly.splice(j,1);const n=guard.indexOf(b);if(n>=0)guard.splice(n,1);continue}if(g.ghost&&b.position.y>GY-20){bits.burst(b.position.x,GY-10,8,{c:'#dfeffa'});g.dead=1}}
  while(guard.length>14){guard[0].g.dead=1;guard.shift()}
  for(let j=rolls.length-1;j>=0;j--)if(rolls[j].g.hp<=0){bits.burst(rolls[j].position.x,rolls[j].position.y,12,{c:'#fff',g:300,r:7});Co.remove(en.world,rolls[j]);const g=rolls[j].g;rolls.splice(j,1);cols[g.col]=cols[g.col].filter(b=>b.g!==g);lay(g.col)}
  defend(dt);
  for(const f of fire){f.t-=dt;for(const b of[...foes]){const d=Math.hypot(b.position.x-f.x,b.position.y-f.y);if(d<f.r+b.g.w*.3){if(f.k==='f')hurt(b,0);if(f.k!=='v'){if(f.k!=='m')b.g.hp-=(f.k==='f'?17:9)*pw*dt;if(f.k!=='f')b.g.sl=.3;if(b.g.hp<=0){b.g.hp=.01;hurt(b,1)}}else if(!b.g.boss){Body.setVelocity(b,{x:(f.x-b.position.x)*.05,y:(f.y-b.position.y)*.05});b.g.st=.4}}}if(f.k==='v'){for(const b of blk){const dx=f.x-b.position.x,dy=f.y-b.position.y;if(Math.hypot(dx,dy)<f.r)Body.setVelocity(b,{x:dx*.04,y:dy*.04})}if(f.t<=0){boom(1);MG.shake=16;blast(f.x,f.y,200,60,14);bits.burst(f.x,f.y,30,{c:'#8a5cff',star:1},380)}}else if(Math.random()<.35)bits.add(f.x+rnd(-f.r,f.r)*.8,f.k==='f'?GY-4:f.y+rnd(-50,40),{vy:f.k==='f'?-90:-14,c:f.k==='f'?pick(['#ff7b2e','#ffdc3d']):f.k==='m'?pick(['#e6d8ff','#c9f2ff']):'#a8ff2e',r:f.k==='f'?8:20,t:.7,al:f.k==='f'?.9:.3})}
  for(let j=fire.length-1;j>=0;j--)if(fire[j].t<=0)fire.splice(j,1);
  for(const b of[...foes]){const g=b.g;g.st-=dt;g.hit-=dt;g.at-=dt;g.sl-=dt;g.ac-=dt;if(g.tg&&g.ac<=0&&g.st<=0){g.ac=1;g.at=.35;if(g.tg==='gate'){gate_-=g.dm;MG.shake=5;splat(.6);bits.burst(100,GY-50,6,{c:'#c98a3a',g:500})}else{hurt(g.tg,g.dm*1.6);if(!gate('bi',120))splat(.3)}}
   if(g.k==='snipe'&&g.ac<=0){g.ac=rnd(3.2,4.6);g.at=.4;caps.push({x:b.position.x-20,y:b.position.y-10,vx:-(b.position.x-100)/1.5,vy:-300,a:0})}
   if(g.k==='rasp'){g.tp-=dt;if(g.tp<0){g.tp=7;bits.burst(b.position.x,b.position.y,18,{c:'#c6ff3d',star:1},220);Body.setPosition(b,{x:rnd(WW*.6,WW*.92),y:GY-60});g.st=.8;for(let n=0;n<(i===4?1:2);n++)spawn('rat',b.position.x+60+n*50,GY-20,1);voice(150,.6,1.5,.7,.12);bits.text(b.position.x,b.position.y-80,pick(['Still here!','Can’t flush this!','Boo.']),'#c6ff3d',24)}}
   if(b.position.y>GY+200||b.position.x<-100){Co.remove(en.world,b);foes.splice(foes.indexOf(b),1)}}
  for(let j=caps.length-1;j>=0;j--){const p=caps[j];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=430*dt;p.a+=dt*15;const w=rolls.find(r=>Math.abs(r.position.x-p.x)<28&&Math.abs(r.position.y-p.y)<28);if(w){w.g.hp-=5;w.g.hit=.1;coin(1);caps.splice(j,1);continue}if(p.y>GY-8||p.x<104){if(p.x<150){gate_-=4;MG.shake=3;coin(1)}caps.splice(j,1)}}
  if(gate_<=0){MG.finish(0,0,'The gate gave way. Somewhere above, a bath mat is ruined. You kept '+got+' lumps to recruit with.');save()}
  else if(wi>=l.w.length&&!foes.length&&!won){won=1;const f=gate_/gmax;MG.finish(1,f>.7?3:f>.35?2:1,`Gate held at ${Math.round(f*100)}%. ${got} lumps salvaged with ${shots} launches.`);save()}},
 draw(c,w,h){view(w,h);c.save();c.translate(ox,oy);c.scale(k,k);const X0=-ox/k-20;c.save();c.translate(X0,0);sewer(c,WW-2*X0,h/k,GY,i);c.restore();
  for(const f of fire)if(f.k==='v'){glow(c,f.x,f.y,f.r,'#7a4dff',.8);for(let j=0;j<4;j++){c.strokeStyle='#c9b0ff';c.lineWidth=4;c.beginPath();c.ellipse(f.x,f.y,60+j*34,20+j*12,T*.6,T*(7-j)+j,T*(7-j)+j+3);c.stroke()}ell(c,f.x,f.y,34,34);fs(c,'#0b0418','#c9b0ff',5)}else if(f.k==='g')glow(c,f.x,f.y,f.r*1.5,'#a8ff2e',.35);
  for(const b of blk){const g=b.g;c.save();c.translate(b.position.x,b.position.y);c.rotate(b.angle);rr(c,-g.w/2,-g.h/2,g.w,g.h,g.k==='b'?10:4);fs(c,g.c,LINE,4);c.strokeStyle='#00000040';c.lineWidth=4;c.beginPath();if(g.k==='c'){c.moveTo(-g.w/2+7,-g.h/2+7);c.lineTo(g.w/2-7,g.h/2-7);c.moveTo(g.w/2-7,-g.h/2+7);c.lineTo(-g.w/2+7,g.h/2-7)}else if(g.k==='b'){for(const y of[-13,13]){c.moveTo(-g.w/2,y);c.lineTo(g.w/2,y)}}c.stroke();if(g.hp<g.mx*.6){c.strokeStyle=LINE;c.lineWidth=2.5;c.beginPath();c.moveTo(-10,-g.h*.4);c.lineTo(2,-3);c.lineTo(-6,6);c.lineTo(7,g.h*.4);c.stroke()}c.restore()}
  // gate and catapult
  const gx=62;rr(c,X0-30,GY-300,gx-X0+8,300,0);fs(c,'#7f8c95',LINE,6);rr(c,gx-14,GY-196,56,196,10);fs(c,'#c98a3a',LINE,6);c.strokeStyle='#8a5a22';c.lineWidth=5;for(const y of[150,100,50]){c.beginPath();c.moveTo(gx-8,GY-y);c.lineTo(gx+36,GY-y);c.stroke()}say2(c,'2',gx+14,GY-124,44,'#fff','Modak',400);
  c.save();c.translate(76,GY-238);c.scale(.42,.42);CAST.gen.d(c,Math.sin(T*.9)>.6);c.restore();
  c.strokeStyle=LINE;c.lineWidth=15;c.beginPath();c.moveTo(150,GY);c.lineTo(176,GY-62);c.lineTo(204,GY);c.stroke();c.strokeStyle='#a8622f';c.lineWidth=8;c.stroke();
  let v=null;if(drag&&phase==='go'){v=vel(drag[0]-drag[2],drag[1]-drag[3])}else if(aimK.k&&phase==='go')v=keyV();const pull=v?v.m/21.5:0,ra=-.9-pull*.5+arm*1.7;c.save();c.translate(176,GY-62);c.rotate(ra);rr(c,-8,-66,16,92,7);fs(c,'#d9a45c',LINE,5);ell(c,0,-72,32,14);fs(c,'#3cc9bd',LINE,5);ell(c,0,-73,18,6);fs(c,'#1b7f78',LINE,3);if(cd<=0||phase==='set'){c.translate(0,-88);c.rotate(-ra);ball(c,sel,UN.find(q=>q.id===sel).r,0)}c.restore();
  if(v){sim(v).forEach((p,n)=>{ell(c,p[0],p[1],7-n*.3,7-n*.3);fs(c,cd>0?'#ffffff55':'#fff',LINE,2)})}
  if(mode==='build'){for(let q=0;q<NC;q++){const n=cols[q].length,sp=soaps.some(s=>s.col===q);for(let r=0;r<4;r++){if(r<n)continue;const nx=r===n&&!sp;c.globalAlpha=nx?.55+.3*Math.sin(T*5):.16;c.setLineDash([9,7]);c.strokeStyle=nx?'#ffdc3d':'#fff';c.lineWidth=nx?4:2.5;rr(c,BX+BW*q+4,GY-46*(r+1)+3,BW-8,40,7);c.stroke()}}c.setLineDash([]);c.globalAlpha=1}
  for(const s of soaps){c.save();c.translate(s.x,GY-22);drawB(c,'soap',T,s.n);c.restore()}
  for(const r of rolls){const g=r.g;c.save();c.translate(r.position.x+(g.hit>0?rnd(-2,2):0),r.position.y);const z=1+(g.pop||0)*1.2;c.scale(z,z);drawB(c,g.k);if(g.hp<g.mx){rr(c,-20,-34,40*Math.max(0,g.hp/g.mx),6,3);fs(c,g.hp<g.mx*.4?'#ff8a8a':'#8dff9a',LINE,2)}c.restore()}
  for(const p of pl){c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(p.vy,p.vx));rr(c,-24,-3,24,6,2);fs(c,'#d9a45c',LINE,2.5);c.beginPath();c.moveTo(0,-4);c.quadraticCurveTo(14,-12,15,-12);c.lineTo(15,12);c.quadraticCurveTo(14,12,0,4);c.closePath();fs(c,'#d8433a',LINE,3);c.restore()}
  for(const b of foes){c.save();c.translate(b.position.x,b.position.y);rat(c,b.g,T);c.restore()}
  for(const b of fly){c.save();c.translate(b.position.x,b.position.y);if(b.g.age>14&&b.g.k!=='kale')c.globalAlpha=Math.sin(T*20)>0?1:.4;ball(c,b.g.k,b.g.r,b.angle);c.restore()}
  for(const p of caps){c.save();c.translate(p.x,p.y);c.rotate(p.a);c.scale(1,.5);ell(c,0,0,11,11);fs(c,'#e94f6f',LINE,3);c.restore()}
  c.save();c.translate(X0,0);ground(c,WW-2*X0,GY,(h-oy)/k+20);c.restore();bits.draw(c);
  c.restore();
  const mw=Math.min(300,w*.42);meter(c,14,16,mw,gate_/gmax,gate_<gmax*.35?'#ff5e5e':'#4fd17a','Gate '+Math.max(0,Math.ceil(gate_)));out(c,`Wave ${Math.min(wi,l.w.length)} of ${l.w.length}`,16,60,20,'#fff','left');out(c,`Supplies ${sup}`,16,86,20,'#ffe44a','left');const bs=foes.find(f=>f.g.boss);if(bs)meter(c,14,104,mw,bs.g.hp/bs.g.mx,'#c6ff3d',bs.g.n);
  if(mode==='build'&&phase==='go')out(c,'Building. Time is slowed.',w/2,h*.2,Math.min(24,w/18),'#ffe44a');if(phase==='set')out(c,'Tap the squares to build',w/2,h*.24,Math.min(27,w/17));if(phase==='go'&&mode==='fling'&&!shots)out(c,'Drag back anywhere to aim, then let go',w/2,h*.3,Math.min(27,w/17))},
 down(x,y){if(mode==='build'){const q=colAt(x,y);if(q>=0){last_=q;place(q)}return}drag=[x,y,x,y]},
 move(x,y){if(mode==='build'){if(last_>=0){const q=colAt(x,y);if(q>=0&&q!==last_){last_=q;place(q)}}return}if(drag){drag[2]=x;drag[3]=y;aimK.k=0}},up(){last_=-1;if(drag){const v=vel(drag[0]-drag[2],drag[1]-drag[3]);drag=null;if(v&&v.m>3)lob(v)}},
 key(q){if(q===' '){if(phase==='set')begin();else if(mode==='build'){mode='fling';hud()}else{aimK.k=1;lob(keyV())}}if(q==='b'&&phase==='go'){mode=mode==='build'?'fling':'build';hud()}const n=+q;if(n&&mode==='build'){const a=BL.filter(b=>b.lv<=i);if(a[n-1]){bsel=a[n-1].id;hud()}}else if(n){const a=UN.filter(has);if(a[n-1]&&(!a[n-1].c||wr.r[a[n-1].id])){sel=a[n-1].id;hud()}}},
 foes,sim,k0:()=>WW,st:()=>({gate_,wi,tm,foes:foes.length,blk:blk.length,fly:fly.length,phase}),go(){begin()},build(k,c){bsel=k;place(c)},sup:()=>sup,lob,setSel(s){sel=s}}}
const SPRroll=(c,r)=>{ell(c,0,0,r,r);fs(c,'#fff',LINE,4);c.strokeStyle='#cfdfe4';c.lineWidth=2.5;ell(c,0,0,r*.72,r*.72);c.stroke();ell(c,0,0,r*.36,r*.36);fs(c,'#a8622f',LINE,3)};
const shop=()=>{const w=W0(),n=S.mg.lumps||0;return`<div id="wr"><p><b>War room</b>: <span style="color:var(--lem);font-weight:800">${fmt(n)} lumps</span> to spend. Lumps come from flushing and from beaten rats.</p><div class="rec">${UN.slice(1).map(q=>{const h=has(q);return`<button data-r="${q.id}" ${h&&n>=q.c&&(w.r[q.id]||0)<20?'':'disabled'}><canvas width="120" height="84"></canvas><b>${h?q.n:'???'}</b>${h?q.x:'Discover '+(q.id==='gem'?'':'this poop')+' first'}<em>${h?q.c+' lumps · have '+(w.r[q.id]||0):''}</em></button>`}).join('')}${Object.keys(TE).map(t=>{const v=w.k[t]||0,m=v>=5;return`<button data-t="${t}" ${!m&&n>=tc(t)?'':'disabled'}><b>${TE[t].n}</b>${TE[t].x}<em>${m?'Maxed':tc(t)+' lumps'} · level ${v}</em></button>`}).join('')}</div></div>`};
const init=()=>{const e=$('wr'),w=W0();e.querySelectorAll('[data-r]').forEach(b=>{const q=b.querySelector('canvas').getContext('2d');q.translate(60,48);if(has(UN.find(z=>z.id===b.dataset.r)))ball(q,b.dataset.r,28,0);else say2(q,'?',0,0,50,'#3a1711','Modak',400);b.onclick=()=>{const z=UN.find(y=>y.id===b.dataset.r);S.mg.lumps-=z.c;w.r[z.id]=(w.r[z.id]||0)+1;plop(.6);re()}});e.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const t=b.dataset.t;S.mg.lumps-=tc(t);w.k[t]=(w.k[t]||0)+1;brass([[0,1],[7,1]],.07);re()});const re=()=>{save();e.outerHTML=shop();init()}};
MGD.push({id:'war',title:'The Battle of Waterloo',lead:'gen',tag:'General Patturd rallies the flushed to defend the sewer.',lock:()=>S.logs.kale?'Keep pushing. Somebody important is on his way.':'Discover Kale Phase at the Questionable Buffet.',how:'Drag back and let go to fling troops from the toilet-seat catapult. Topple forts, block the path, and recruit new units with the lumps you flush.',unlock:()=>S.logs.kale>0,shop,shopInit:init,
 tune:{bpm:116,k:-3,w:'sawtooth',bass:seq('0 . 0 7 . 7 0 . -4 . -4 3 . 3 -4 . -2 . -2 5 . 5 -2 . 0 . 0 7 7 7 7 .'),mel:seq('0 . 0 0 7 . . . 8 . 7 5 3 . . . 5 . 3 2 5 . 2 . 3 . 0 . 7 . 12 .'),drum:['k','.','s','s','k','k','s','.']},
 bg(c,w,h,i){const g=h*.78;sewer(c,w,h,g,i);ground(c,w,g,h)},levels:SCRIPT.war.map((e,i)=>({...e,how:HOW[i]})),make});
}
