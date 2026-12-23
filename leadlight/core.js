// LEADLIGHT core: rules and physics, no DOM. Time only passes while something is moving.
const Core=(()=>{
const pl=typeof planck!=='undefined'?planck:require('planck');
const V=(x,y)=>new pl.Vec2(x,y),DT=1/120,VMAX=27,PI=Math.PI,hyp=Math.hypot,TAU=PI*2,BASE=8;
const COL=['ruby','gold','cobalt'];
const TINT=['Plain','Ruby','Gold','Amber','Cobalt','Violet','Verdant','White'];
const TDESC=['','Hits set glass burning','Hits arc to the two nearest foes','Hits explode','Hits chill: the foe misses its next move','Hits drag every nearby foe inward','Walls cost no speed, and hits add speed','Passes through everything for double damage'];
const rngOf=s=>()=>{s.r=(s.r+0x6D2B79F5)|0;let t=Math.imul(s.r^s.r>>>15,1|s.r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

const FOES={
 moth:{n:'Moth',r:.42,hp:6,atk:3,d:1.2,cost:1,v:15,c:1,txt:'Flies at wherever you come to rest.'},
 wasp:{n:'Wasp',r:.34,hp:4,atk:2,d:1,cost:.7,v:20,c:1,txt:'Small, fast, and never alone.'},
 boar:{n:'Boar',r:.7,hp:16,atk:7,d:2,cost:2,v:25,c:0,fix:1,txt:'Commits to its charge at the start of your turn. Move, or move it.'},
 heron:{n:'Heron',r:.52,hp:10,atk:5,d:1.3,cost:2,c:2,fix:1,txt:'Commits to a line and spits glass down it. The glass hits foes too.'},
 thistle:{n:'Thistle',r:.56,hp:12,atk:3,d:1.5,cost:1.5,v:8,c:0,txt:'Bristles every other turn. Touch it then and you bleed.'},
 wick:{n:'Wick',r:.5,hp:8,atk:9,d:1,cost:1.5,c:0,txt:'Burns down, then explodes. Break it early for a smaller blast.'},
 toad:{n:'Toad',r:.76,hp:20,atk:5,d:2.2,cost:2.5,c:2,txt:'Stamps. Everything in its ring is hurt and thrown.'},
 snail:{n:'Snail',r:.66,hp:17,atk:4,d:2.2,cost:2,v:11,c:2,txt:'Its shell faces you and turns most blows. Come off a wall and hit it from behind.'},
 gemini:{n:'Gemini',r:.68,hp:13,atk:4,d:1.5,cost:2,v:14,c:1,txt:'Breaks into two.'},
 twin:{n:'Twin',r:.42,hp:5,atk:3,d:1.2,cost:9,v:15,c:1,txt:'Half of a Gemini.'},
 mender:{n:'Mender',r:.5,hp:9,atk:0,d:1.2,cost:1.5,c:2,txt:'Repairs the most cracked foe each turn.'},
 lode:{n:'Lodestar',r:.6,hp:16,atk:4,d:3,cost:2,c:0,txt:'Drags everything toward itself, then cuts what is close.'},
 stag:{n:'The Stag',r:1.05,hp:135,atk:9,d:2.6,v:29,c:0,boss:1,fix:1,txt:'Charges twice and cannot steer. If it hits stone at speed it is stunned and cracks.'},
 wyrm:{n:'The Leviathan',r:.8,hp:215,atk:7,d:2.2,v:24,c:2,boss:1,txt:'The head takes full damage. Break a segment and everything behind it falls away.'},
 seg:{n:'Coil',r:.5,hp:24,atk:4,d:1,cost:9,c:2,txt:'Part of the Leviathan.'},
 wheel:{n:'The Rose',r:1,hp:340,atk:11,d:40,c:1,boss:1,txt:'Petals shield the heart and turn only while you move. They grow back.'},
 petal:{n:'Petal',r:.5,hp:16,atk:3,d:1,cost:9,c:1,txt:'Guards the Rose.'},
 glazier:{n:'The Glazier',r:.38,hp:260,atk:6,d:6,v:27,c:2,boss:1,txt:'Plays the same game you do, two or three strokes at a time. Its ring shows the light on its next blow: ruby hits harder, gold throws glass, cobalt numbs you by a stroke.'}};

const R=(id,n,q,d)=>({id,n,q,d});
const RELICS=[
R('keystone','Keystone',0,'Foes slammed into walls take double damage.'),
R('sand','Wet sand',0,'The first foe you hit each stroke takes 4 more.'),
R('tallow','Tallow',0,'Burning starts 2 stacks higher.'),
R('votive','Votive coin',0,'Every room pays 8 more coins.'),
R('heart','Heavy heart',0,'Your slug is 35% heavier. Foes fly further.'),
R('quill','Goose quill',0,'Top speed up 15%.'),
R('felt','Felt lining',0,'End a turn with no foe nearby to gain 4 guard.'),
R('rope','Bell rope',0,'Striking a bell deals 4 to every foe within its ring.'),
R('cushion','Pew cushion',0,'Start every fight with 6 guard.'),
R('wax','Beeswax',0,'You roll 30% further.'),
R('splinter','Splinters',0,'Shattered foes throw 5 extra shards.'),
R('hone','Honed edge',0,'Shards deal 2 more damage.'),
R('glass','Spyglass',0,'The aiming line follows 2 more bounces.'),
R('bread','Bread',0,'Heal 4 after every fight.'),
R('nail',"Martyr's nail",0,'Below half health, deal 40% more.'),
R('gravel','Gravel',0,'End a turn resting near a wall to gain 4 guard.'),
R('kindle','Kindling',0,'Explosions are a third wider and deal 3 more.'),
R('wire','Copper wire',0,'Arcs reach further and hit 2 more foes.'),
R('psalm','Ricochet psalm',1,'Each wall you bounce off adds 15% damage for the stroke.'),
R('iron','Cold iron',1,'Chilled foes take 60% more.'),
R('undertow','Undertow',1,'When you stop, nearby foes are dragged toward you.'),
R('briar','Briar',1,'When you are hurt, every foe within reach takes 7.'),
R('ledger','Ledger',1,'Deal 1 more for every 20 coins you hold.'),
R('groze','Grozing iron',1,'Every hit cracks. Each crack adds 1 to later hits.'),
R('last','Last light',1,'The last stroke of a turn deals 45% more.'),
R('buttress','Buttress',1,'Guard no longer fades between turns.'),
R('ember','Ember eater',1,'Heal 1 whenever your slug shatters a foe.'),
R('echo','Echo',1,'One more use of your art each turn.'),
R('carillon','Carillon',1,'Every fourth hit in a stroke rings out for 5 to all nearby.'),
R('chip','Lodestone chip',1,'Your slug curves gently toward foes.'),
R('compass','Compass',1,'After three wall bounces, your next hit is doubled.'),
R('stained','Stained hands',1,'Your light carries over between strokes in a turn.'),
R('prism','Prism',2,'Every stroke begins already tinted.'),
R('third','Third hand',2,'One more stroke each turn.'),
R('twin','Twin bead',2,'Your first stroke each turn flings a smaller bead beside you.'),
R('white','White lead',2,'The first time you turn white each turn, regain a stroke.'),
R('clause','Final clause',2,'Shattering a foe at full health refunds the stroke, once a turn.'),
R('hollow','Hollow core',2,'Deal 50% more. Lose 12 maximum health.'),
R('stub','Candle stub',2,'Once, when you would die, live on with 15 health.'),
R('requiem','Requiem',2,'When a foe shatters, its neighbours take a quarter of its full health.')];
const RB=Object.fromEntries(RELICS.map(r=>[r.id,r]));
const ARTS={
 swerve:{n:'Swerve',d:'Tap a point mid-roll: turn toward it without losing speed.'},
 surge:{n:'Surge',d:'Tap mid-roll: return to full speed.'},
 halt:{n:'Halt',d:'Tap mid-roll: stop dead and shove everything nearby away.'},
 burst:{n:'Burst',d:'Tap mid-roll: explode where you are.'},
 split:{n:'Split',d:'Tap mid-roll: throw off two beads.'},
 anchor:{n:'Anchor',d:'Tap mid-roll: become four times heavier for the rest of the stroke.'},
 phase:{n:'Phase',d:'Tap mid-roll: pass through foes, damaging each, until you stop.'}};
const SLUGS={
 plumb:{n:'Plumb',d:'The honest weight. Two strokes, and it can turn in mid-roll.',hp:46,st:2,dens:6,vm:1,dm:1,art:'swerve',r:.36},
 quill:{n:'Quill',d:'Light and quick. Three strokes, softer blows.',hp:40,st:3,dens:3.6,vm:1.12,dm:.72,art:'surge',r:.31,lock:'Shatter the Stag'},
 bead:{n:'Bead',d:'Clear glass. Every stroke starts in a colour.',hp:38,st:2,dens:4.6,vm:1,dm:.82,art:'split',r:.36,rel:'prism',lock:'Turn white in a fight'},
 anvil:{n:'Anvil',d:'Slow, vast, unstoppable. Foes do not slow it much.',hp:58,st:2,dens:11,vm:.84,dm:1.05,art:'anchor',r:.45,lock:'Land 8 hits in one stroke'}};
const TRAITS={belfry:'Bells',frost:'Frost',glass:'Glass screens',thorn:'Thorns',lamp:'Oil lamps',censer:'Swinging censers',well:'Sunken well',mirror:'Mirrors',rubble:'Loose stone',bare:'Bare floor'};
const TRTXT={belfry:'Bells throw anything that strikes them back faster.',frost:'Nothing slows down on the frost.',glass:'Coloured screens break, and tint you as they do.',thorn:'Thorns hurt whoever is thrown on them, you included.',lamp:'Lamps explode when struck hard.',censer:'Censers swing while you move and hit hard.',well:'The well bends every path that crosses it.',mirror:'Go in one mirror, come out of the other.',rubble:'Loose blocks can be shoved into foes.',bare:'Pillars and light, nothing else.'};

const arch=(w,h,k)=>{const p=[[-w,h],[w,h]],y0=-h+k;for(let i=0;i<=9;i++){const a=i/9;p.push([w*Math.cos(a*PI/2)**1.15,y0-k*Math.sin(a*PI/2)**.9])}for(let i=8;i>=0;i--){const a=i/9;p.push([-w*Math.cos(a*PI/2)**1.15,y0-k*Math.sin(a*PI/2)**.9])}return p};
const SHAPES={
 lancet:()=>arch(4.5,6.6,4.2),
 chapter:()=>{const p=[];for(let i=0;i<8;i++){const a=PI/8+i*PI/4;p.push([4.9*Math.cos(a)/Math.cos(PI/8)*.98,6.1*Math.sin(a)/Math.cos(PI/8)])}return p},
 cross:()=>[[-2.9,-6.6],[2.9,-6.6],[2.9,-3],[4.7,-3],[4.7,2.6],[2.9,2.6],[2.9,6.6],[-2.9,6.6],[-2.9,2.6],[-4.7,2.6],[-4.7,-3],[-2.9,-3]],
 vault:()=>[[-4.6,-5.2],[-3.2,-6.6],[3.2,-6.6],[4.6,-5.2],[4.6,-1.2],[3.7,0],[4.6,1.2],[4.6,5.2],[3.2,6.6],[-3.2,6.6],[-4.6,5.2],[-4.6,1.2],[-3.7,0],[-4.6,-1.2]],
 rose:()=>{const p=[];for(let i=0;i<48;i++){const a=i/48*TAU,r=1-.085*Math.abs(Math.cos(a*3))**.7;p.push([5.15*r*Math.cos(a)*.98,6.7*r*Math.sin(a)])}return p}};

function segD(x,y,a,b){const ex=b[0]-a[0],ey=b[1]-a[1];let u=((x-a[0])*ex+(y-a[1])*ey)/(ex*ex+ey*ey);u=u<0?0:u>1?1:u;const dx=x-a[0]-ex*u,dy=y-a[1]-ey*u,d=hyp(dx,dy)||1e-6;return[d,dx/d,dy/d]}
function boxD(x,y,o){const a=o.b?o.b.getAngle():o.a,p=o.b?o.b.getPosition():o,c=Math.cos(a),s=Math.sin(a),rx=(x-p.x)*c+(y-p.y)*s,ry=-(x-p.x)*s+(y-p.y)*c;
 const qx=Math.abs(rx)-o.w,qy=Math.abs(ry)-o.h;let nx,ny,d;if(qx>0&&qy>0){d=hyp(qx,qy);nx=qx/d*Math.sign(rx);ny=qy/d*Math.sign(ry)}else if(qx>qy){d=qx;nx=Math.sign(rx)||1;ny=0}else{d=qy;nx=0;ny=Math.sign(ry)||1}return[d,nx*c-ny*s,nx*s+ny*c]}
const inside=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if(a[1]>y!==b[1]>y&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};

class Fight{
 constructor(run,room,seed){
  this.run=run;this.room=room;this.s={r:seed|0};this.rnd=rngOf(this.s);this.ev=[];this.t=0;this.turn=0;this.foes=[];this.st=[];this.mov=[];this.zones=[];this.shards=[];this.bolts=[];this.later=[];this.queue=[];this.beads=[];
  this.sl=SLUGS[run.slug];this.guard=this.n('cushion')?6:0;this.phase='aim';this.tint=0;this.coins=0;this.best=0;this.sun=0;this.flags={};
  const w=this.w=new pl.World({gravity:V(0,0)});
  w.on('begin-contact',c=>this.begin(c));w.on('pre-solve',c=>this.pre(c));
  this.poly=SHAPES[room.shape]();
  const wall=w.createBody();wall.createFixture(new pl.Chain(this.poly.map(p=>V(p[0],p[1])),true),{restitution:.78,friction:.05});wall.o={k:'wall'};
  this.ball=this.mk({k:'ball',r:this.sl.r},0,5.1,this.sl.dens*(this.n('heart')?1.35:1),{bullet:true,e:.55,g:-1});
  this.build();this.startTurn();
 }
 n(id){return this.run.relics.includes(id)}
 get strokesMax(){return Math.max(1,this.sl.st+(this.n('third')?1:0)-(this.flags.numb||0))}
 get vmax(){return VMAX*this.sl.vm*(this.n('quill')?1.15:1)}
 mk(o,x,y,dens,{bullet,e=.6,g=0,type='dynamic',box}={}){
  const b=this.w.createBody({type,position:V(x,y),bullet:!!bullet,linearDamping:.12,angularDamping:2.5});
  b.createFixture(box?new pl.Box(o.w,o.h):new pl.Circle(o.r),{density:dens,restitution:e,friction:.12,filterGroupIndex:g});
  b.o=o;o.b=b;return o}
 // ---------- layout
 build(){const{rnd,room}=this,act=room.act;const taken=[[0,5.1,1.5]];
  const free=(x,y,r)=>{if(!inside(this.poly,x,y))return false;for(let i=0;i<this.poly.length;i++)if(segD(x,y,this.poly[i],this.poly[(i+1)%this.poly.length])[0]<r+.25)return false;return taken.every(t=>hyp(x-t[0],y-t[1])>r+t[2]+.2)};
  const spot=(r,y0,y1,x0=-4.5,x1=4.5)=>{for(let i=0;i<160;i++){const x=x0+rnd()*(x1-x0),y=y0+rnd()*(y1-y0);if(free(x,y,r)){taken.push([x,y,r]);return[x,y]}}return null};
  const pair=(r,y0,y1,f)=>{for(let i=0;i<160;i++){const x=1.1+rnd()*3.4,y=y0+rnd()*(y1-y0);if(x>r+.3&&free(x,y,r)&&free(-x,y,r)){taken.push([x,y,r],[-x,y,r]);f(x,y,1);f(-x,y,-1);return}}};
  const boss=room.kind==='boss';
  const fixed=(k,x,y,o)=>{const q={k,x,y,a:0,...o};const b=this.w.createBody({type:'static',position:V(x,y),angle:q.a});b.createFixture(q.w?new pl.Box(q.w,q.h):new pl.Circle(q.r),{restitution:k==='bell'?.9:.72,friction:.05});b.o=q;q.sb=b;this.st.push(q);return q};
  const bossSpot=boss?taken.push([0,-2.2,room.boss==='wheel'?3.3:1.9]):0;
  const T={
   belfry:()=>{pair(.5,-4.5,3,(x,y)=>fixed('bell',x,y,{r:.46}));if(!boss){const p=spot(.5,-4,2,-.1,.1);p&&fixed('bell',p[0],p[1],{r:.46})}},
   frost:()=>{pair(1.2,-4,3,(x,y)=>this.zones.push({k:'ice',x,y,r:1.75}))},
   glass:()=>{pair(1,-3.5,3,(x,y,s)=>fixed('pane',x,y,{w:1,h:.11,a:s*(rnd()<.5?.7:-.5),c:rnd()*3|0}));if(!boss){const p=spot(.9,-1,2.5,-.1,.1);p&&fixed('pane',p[0],p[1],{w:1.1,h:.11,c:rnd()*3|0})}},
   thorn:()=>{pair(.8,-5,3.5,(x,y,s)=>fixed('thorn',x,y,{w:.8,h:.17,a:s*PI/4*(1+(rnd()*3|0))}))},
   lamp:()=>{for(let i=0;i<2;i++)pair(.4,-5,3,(x,y)=>this.mov.push(this.mk({k:'lamp',r:.34,hp:1},x,y,1.5)))},
   censer:()=>{const c={k:'censer',cx:0,cy:boss?3:rnd()*2-1,R:2.3,r:.42,ph:rnd()*6};this.mk(c,c.cx+c.R*Math.cos(c.ph),c.cy+c.R*Math.sin(c.ph),8,{type:'kinematic',e:.9});this.mov.push(c);taken.push([c.cx+c.R*Math.cos(c.ph),c.cy+c.R*Math.sin(c.ph),.6])},
   well:()=>{const p=spot(.9,-2,2.5,-1.5,1.5)||[0,1];this.zones.push({k:'well',x:p[0],y:p[1],r:2.5})},
   mirror:()=>{let prev=null;pair(.55,-4.5,3.5,(x,y)=>{const m={k:'mirror',x,y:prev?-prev.y*.6:y,r:.52};if(prev&&!free(x,m.y,.1))m.y=y;m.p=prev;if(prev)prev.p=m;prev=m;this.zones.push(m)})},
   rubble:()=>{for(let i=0;i<2;i++)pair(.75,-4.5,3,(x,y)=>this.mov.push(this.mk({k:'block',w:.52,h:.52},x,y,3,{box:1,e:.3})))},
   bare:()=>{}};
  if(room.trait==='bare'||rnd()<.6)pair(.65,-4,2.5,(x,y)=>fixed('pillar',x,y,{r:.5+rnd()*.15}));
  for(const t of [room.trait,room.trait2])t&&T[t]();
  for(let c=0;c<3;c++){const a=rnd()*TAU;let p=null;for(let i=0;i<90&&!p;i++){const x=rnd()*8-4,y=rnd()*9-5.2;if(inside(this.poly,x,y)&&this.wallD(x,y)[0]>.85&&this.zones.every(z=>hyp(x-z.x,y-z.y)>(z.k==='light'?2.1:1.6)))p=[x,y]}if(p)this.zones.push({k:'light',c,x:p[0],y:p[1],r:.95})}
  if(boss)this.spawnBoss(room.boss);
  else for(const f of room.foes){const d=FOES[f.k],p=spot(d.r,-5.6,.8)||spot(d.r*.7,-5.6,2.8);if(p)this.spawn(f.k,p[0],p[1],f)}
 }
 spawn(k,x,y,o={}){const d=FOES[k],a=this.room.act,vg=this.run.vigil;
  const hm=(d.boss?1:k==='seg'||k==='petal'?1:[1.4,2.5,4.1][a])*(1+.12*Math.min(vg,1)+.06*Math.max(0,vg-4))*(o.fx==='gilded'?1.5:1),am=(d.boss?1:k==='seg'||k==='petal'?1:[1,1.4,1.9][a]);
  const f=this.mk({k:'foe',t:k,d,r:d.r,c:o.c??(rngOf(this.s)()<.55?d.c:(this.rnd()*3|0)),burn:0,chill:0,crack:0,fx:o.fx,face:PI/2,born:this.t,ph:this.rnd()*6,fuse:k==='wick'?3:0,br:this.rnd()<.5,n:0},x,y,d.d*(o.fx==='leaded'?2:1));
  f.max=f.hp=Math.round(d.hp*hm);f.atk=Math.round(d.atk*am)+(vg>=2&&d.atk?1:0);this.foes.push(f);return f}
 spawnBoss(k){const f=this.boss=this.spawn(k,0,-2.6,{c:FOES[k].c});
  if(k==='wyrm'){f.segs=[];let p=f;for(let i=0;i<6;i++){const s=this.spawn('seg',(i%2?.35:-.35),-3.6-i*.1,{c:2});s.b.setPosition(V(Math.sin(i*1.1)*2.1,-3.5-(i<3?i:5-i)*.55));s.head=f;s.i=i;f.segs.push(s)}
   f.segs.forEach((s,i)=>{s.b.setPosition(V([1.2,2.2,2.5,1.6,.5,-.6][i],[-3.2,-3.6,-4.5,-5,-5.2,-5.2][i]));const q=i?f.segs[i-1]:f;this.w.createJoint(new pl.DistanceJoint({frequencyHz:7,dampingRatio:.6,length:q.r+s.r+.06},q.b,s.b,q.b.getPosition(),s.b.getPosition()))})}
  if(k==='wheel'){f.b.setPosition(V(0,-2));f.b.setType('static');f.spin=0;f.pet=[];for(let i=0;i<8;i++)this.petal(f,i);for(let i=0;i<2;i++)f.pet[i*4+2].dead=1,this.drop(f.pet[i*4+2])}
 }
 petal(f,i){const p=f.b.getPosition(),a=f.spin+i*TAU/8,s=this.spawn('petal',p.x+2.1*Math.cos(a),p.y+2.1*Math.sin(a),{c:i%3});s.b.setType('kinematic');s.i=i;s.head=f;f.pet[i]=s}
 drop(f){if(f.b){this.w.destroyBody(f.b);f.px=f.b.getPosition().x;f.py=f.b.getPosition().y;f.b=null}this.foes=this.foes.filter(q=>q!==f)}
 emit(t,o){this.ev.push({t,...o})}
 pos(o){return o.b.getPosition()}
 get bp(){return this.ball.b.getPosition()}
 // ---------- turns
 startTurn(){this.turn++;this.strokes=this.strokesMax;this.flags={numb:0,first:1};this.arts=1+(this.n('echo')?1:0);if(this.turn>1&&!this.n('buttress'))this.guard=0;this.tint=0;
  for(const f of this.foes)f.br=!f.br;
  this.plan(true);this.phase='aim';this.emit('turn',{n:this.turn})}
 plan(fresh){const b=this.bp;for(const f of this.foes){const p=this.pos(f),dx=b.x-p.x,dy=b.y-p.y,l=hyp(dx,dy)||1,d=f.d;if(f.t==='snail'||!d.fix)f.face=Math.atan2(dy,dx);
   if(d.fix&&!fresh&&f.it)continue;
   const u=[dx/l,dy/l];let it=null;
   if(f.stun>0)it={t:'stun'};
   else switch(f.t){
    case'moth':case'wasp':case'boar':case'snail':case'gemini':case'twin':it={t:'lunge',u,v:d.v};break;
    case'heron':it={t:'bolt',us:[u]};break;
    case'thistle':it=f.br?{t:'spike'}:{t:'lunge',u,v:d.v};break;
    case'wick':it={t:'fuse',n:f.fuse,r:2.9};break;
    case'toad':it={t:'slam',r:2.9};break;
    case'mender':it={t:'mend'};break;
    case'lode':it={t:'pull',r:5.5};break;
    case'stag':{const m=(f.n)%3;it=m===2?{t:'slam',r:3.6,sum:1}:{t:'lunge',u,v:d.v,again:1};break}
    case'wyrm':it=f.n%2?{t:'bolt',us:[-.32,0,.32].map(a=>[u[0]*Math.cos(a)-u[1]*Math.sin(a),u[0]*Math.sin(a)+u[1]*Math.cos(a)])}:{t:'lunge',u,v:d.v};break;
    case'wheel':{const a0=Math.atan2(dy,dx),k=f.hp<f.max/2?7:5;it={t:'bolt',us:[...Array(k)].map((_,i)=>[Math.cos(a0+i*TAU/k),Math.sin(a0+i*TAU/k)])};break}
    case'glazier':{it={t:'play',u,v:d.v,c:f.n%3,k:f.hp<f.max/2?3:2};break}}
   if(it&&(it.t==='lunge'||it.t==='bolt'))f.face=Math.atan2((it.u||it.us[0])[1],(it.u||it.us[0])[0]);
   f.it=it}}
 shoot(dx,dy,pw){if(this.phase!=='aim'||this.strokes<1)return false;const l=hyp(dx,dy)||1,v=this.vmax*Math.max(.12,Math.min(1,pw));dx/=l;dy/=l;
  this.strokes--;this.phase='roll';this.roll=0;this.hits=0;this.walls=0;this.kills=0;if(!this.n('stained'))this.tint=0;this.mode=null;this.carill=0;this.pull=0;this.lastSt=this.strokes===0;this.usedC=0;
  this.ball.b.setLinearVelocity(V(dx*v,dy*v));this.emit('shoot',{x:this.bp.x,y:this.bp.y,pw});
  if(this.n('prism'))this.addTint([1,2,4][this.rnd()*3|0]);
  if(this.n('twin')&&this.flags.first)this.bead(dx*Math.cos(.13)-dy*Math.sin(.13),dx*Math.sin(.13)+dy*Math.cos(.13),v);
  this.flags.first=0;return true}
 bead(ux,uy,v){const p=this.bp;this.beads.push(this.mk({k:'bead',r:.22},p.x+ux*.1,p.y+uy*.1,5,{bullet:true,e:.7,g:-1}));this.beads[this.beads.length-1].b.setLinearVelocity(V(ux*v,uy*v))}
 art(x,y){if(this.phase!=='roll'||this.arts<1)return false;const b=this.ball.b,v=b.getLinearVelocity(),s=v.length(),p=this.bp,a=this.run.art;if(s<.6&&a!=='surge')return false;this.arts--;
  if(a==='swerve'||a==='surge'){let ux=v.x/(s||1),uy=v.y/(s||1);if(a==='swerve'){const l=hyp(x-p.x,y-p.y)||1;ux=(x-p.x)/l;uy=(y-p.y)/l}const nv=a==='surge'?this.vmax:Math.max(s,9);b.setLinearVelocity(V(ux*nv,uy*nv))}
  if(a==='halt'){b.setLinearVelocity(V(0,0));this.shove(p.x,p.y,3.2,15);for(const f of this.near(p.x,p.y,2.2))this.hurt(f,4,{src:'art'})}
  if(a==='burst')this.blast(p.x,p.y,2.5,8,1);
  if(a==='split')for(const g of[-.45,.45]){const ux=v.x/s,uy=v.y/s;this.bead(ux*Math.cos(g)-uy*Math.sin(g),ux*Math.sin(g)+uy*Math.cos(g),Math.max(s,12))}
  if(a==='anchor'||a==='phase'){this.mode=a;if(a==='anchor'){const f=b.getFixtureList();f.setDensity(f.getDensity()*4);b.resetMassData()}}
  this.emit('art',{a,x:p.x,y:p.y});return true}
 endTurn(){if(this.phase!=='aim')return;const g=this.strokes*4;if(g)this.gain(g);this.foesAct()}
 gain(n){this.guard+=n;this.emit('guard',{n,x:this.bp.x,y:this.bp.y})}
 near(x,y,r){return this.foes.filter(f=>!f.dead&&hyp(this.pos(f).x-x,this.pos(f).y-y)<r+f.r*.6)}
 foesAct(){const b=this.bp;
  if(this.n('felt')&&!this.near(b.x,b.y,2.6).length)this.gain(4);
  if(this.n('gravel')&&this.wallD(b.x,b.y)[0]<1)this.gain(4);
  for(const f of[...this.foes])if(f.burn>0){this.hurt(f,f.burn,{src:'burn'});f.burn--}
  this.flush();if(this.checkEnd())return;
  this.phase='foes';this.roll=0;this.wait=.35;this.queue=[];
  const ord=this.foes.filter(f=>!f.head).sort((a,b)=>(a.d.boss?1:0)-(b.d.boss?1:0));
  for(const f of ord){if(f.chill>0){f.chill=0;this.emit('thaw',{x:this.pos(f).x,y:this.pos(f).y});f.n++;continue}
   this.queue.push({f,it:f.it});if(f.fx==='swift')this.queue.push({f,it:null})}
  this.emit('foes',{})}
 act(q){const f=q.f;if(f.dead||!f.b)return 0;const p=this.pos(f),b=this.bp;let it=q.it;
  if(!it){f.it=null;this.plan(false);it=f.it}
  if(!it)return 0;if(!q.sub)f.n++;
  const aim=()=>{const l=hyp(b.x-p.x,b.y-p.y)||1;return[(b.x-p.x)/l,(b.y-p.y)/l]};
  switch(it.t){
   case'stun':f.stun=0;f.it=null;return .2;
   case'lunge':f.lunge=it.v;f.hitP=0;f.b.setLinearVelocity(V(it.u[0]*it.v,it.u[1]*it.v));this.emit('lunge',{x:p.x,y:p.y,f});if(it.again&&!q.sub)this.queue.unshift({f,it:null,sub:1,re:1});return it.again?1.35:.3;
   case'bolt':for(const u of it.us)this.bolts.push({x:p.x+u[0]*(f.r+.15),y:p.y+u[1]*(f.r+.15),vx:u[0]*21,vy:u[1]*21,atk:f.atk,f,c:f.c});this.emit('bolt',{x:p.x,y:p.y});
    if(f.t==='wheel'){let m=f.hp<f.max/2?2:1;for(let i=0;i<8&&m;i++)if(!f.pet[i]||f.pet[i].dead){const a=f.spin+i*TAU/8,x=p.x+2.1*Math.cos(a),y=p.y+2.1*Math.sin(a);if(hyp(x-b.x,y-b.y)>1&&this.foes.every(o=>o===f||hyp(this.pos(o).x-x,this.pos(o).y-y)>.9)){this.petal(f,i);m--}}}return .4;
   case'slam':{this.emit('slam',{x:p.x,y:p.y,r:it.r});this.shove(p.x,p.y,it.r,13,f);if(hyp(b.x-p.x,b.y-p.y)<it.r+.2)this.wound(f.atk,f);for(const o of this.near(p.x,p.y,it.r))if(o!==f&&!o.head)this.hurt(o,f.atk,{src:'foe'});
    if(it.sum&&this.foes.length<5)for(const s of[-1,1]){const x=s*3,y=-3.5;if(inside(this.poly,x,y)&&this.foes.every(o=>hyp(this.pos(o).x-x,this.pos(o).y-y)>1.5))this.spawn('moth',x,y)}return .5}
   case'fuse':if(--f.fuse<=0){this.hurt(f,999,{src:'fuse',big:1});return .5}return .05;
   case'mend':{const o=this.foes.filter(o=>o!==f&&o.hp<o.max).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];if(o){const h=Math.round(6*(1+.4*this.room.act));o.hp=Math.min(o.max,o.hp+h);this.emit('mend',{x:p.x,y:p.y,x2:this.pos(o).x,y2:this.pos(o).y,n:h})}return .35}
   case'pull':{this.emit('pull',{x:p.x,y:p.y,r:it.r});this.shove(p.x,p.y,it.r,-12,f);this.later.push({t:this.t+.55,f:()=>{if(!f.dead&&f.b){const q=this.pos(f);this.emit('slam',{x:q.x,y:q.y,r:1.5});if(hyp(this.bp.x-q.x,this.bp.y-q.y)<1.9)this.wound(f.atk,f)}}});return .8}
   case'play':{const u=q.sub?aim():it.u;f.lunge=it.v;f.hitP=0;f.pc=it.c;f.b.setLinearVelocity(V(u[0]*it.v,u[1]*it.v));this.emit('lunge',{x:p.x,y:p.y,f});if(it.c===1)for(let i=0;i<4;i++){const a=i*PI/2+.4+f.n;this.bolts.push({x:p.x+Math.cos(a)*.6,y:p.y+Math.sin(a)*.6,vx:Math.cos(a)*18,vy:Math.sin(a)*18,atk:4,f,c:1})}
    const left=(q.left??it.k)-1;if(left>0)this.queue.unshift({f,it:{...it,c:(it.c+1)%3},sub:1,left});return 1.6}
   case'spike':return .1}
  return 0}
 // ---------- damage
 wound(n,f){if(this.phase==='won'||this.phase==='lost'||this.run.hp<=0)return;const g=Math.min(this.guard,n);this.guard-=g;n-=g;const p=this.bp;if(!n){this.emit('block',{x:p.x,y:p.y,n:g});return}
  this.run.hp-=n;this.hurtN=(this.hurtN||0)+n;this.emit('wound',{x:p.x,y:p.y,n});
  if(this.n('briar'))for(const o of this.near(p.x,p.y,3.6))this.hurt(o,7,{src:'relic'});
  if(this.run.hp<=0){if(this.n('stub')){this.run.relics=this.run.relics.filter(r=>r!=='stub');this.run.hp=15;this.emit('stub',{x:p.x,y:p.y})}else{this.run.hp=0;this.run.killer=f&&f.d?f.d.n:'the floor';this.phase='lost';this.emit('lost',{x:p.x,y:p.y})}}}
 power(v,vn,o){let m=this.sl.dm*(1+this.run.temper*.12);const r=this.run;
  m*=1+.06*(r.petals.filter(p=>p.c===0).reduce((a,p)=>a+p.w,0));
  if(this.n('hollow'))m*=1.5;if(this.n('nail')&&r.hp<r.max/2)m*=1.4;if(this.n('psalm'))m*=1+.15*this.walls;if(this.n('last')&&this.lastSt)m*=1.45;if(this.mode==='anchor')m*=1.35;
  m*=1+.08*Math.max(0,this.hits-1);if(this.tint===7)m*=2;if(this.tint&1&&this.tint!==7)m*=1.15;
  let d=BASE*(.3*v+.7*vn)/VMAX*m;if(o==='bead')d*=.55;
  if(this.n('ledger'))d+=Math.floor((r.coin+this.coins)/20);return d}
 hurt(f,n,o={}){if(f.dead||f.hp<=0||!f.b)return 0;const p=this.pos(f);
  if(f.fx==='leaded'&&o.src!=='burn'&&o.src!=='fuse')n-=2;if(f.stun>0&&o.src!=='fuse')n*=1.5;if(f.chill>0&&this.n('iron'))n*=1.6;if(o.src!=='burn')n+=f.crack;
  if(f.t==='seg'&&o.src!=='cut'){n=Math.max(1,Math.round(n));}
  n=Math.max(1,Math.round(n));const was=f.hp;f.hp-=n;this.emit('hurt',{x:p.x,y:p.y,n,f,src:o.src,big:n>=12});
  if(f.t==='seg'&&f.head&&!f.head.dead)this.headHurt(f.head,Math.ceil(Math.min(n,was)*.5));
  if(f.hp<=0){f.dead=1;f.how=o;f.over=-f.hp;if(f.d.boss)f.killB=1}return n}
 headHurt(h,n){h.hp-=n;if(h.hp<=0&&!h.dead){h.dead=1;h.how={}}}
 flush(){let any=1,guard=0;while(any&&guard++<30){any=0;for(const f of[...this.foes])if(f.dead&&f.b){any=1;this.shatter(f)}
  for(const m of[...this.mov])if(m.boom){m.boom=0;this.mov=this.mov.filter(q=>q!==m);const p=this.pos(m),x=p.x,y=p.y;this.w.destroyBody(m.b);this.blast(x,y,2.4,8,0,4);any=1}
  for(const s of[...this.st])if(s.broke){this.st=this.st.filter(q=>q!==s);this.w.destroyBody(s.sb);this.emit('pane',{x:s.x,y:s.y,a:s.a,w:s.w,c:s.c,v:s.bv});for(let i=0;i<7;i++){const g=this.rnd()*2-1;this.shard(s.x+Math.cos(s.a)*s.w*g,s.y+Math.sin(s.a)*s.w*g,Math.atan2(s.bv[1],s.bv[0])+(this.rnd()-.5)*1.4,9+this.rnd()*9,s.c)}}
 }}
 shatter(f){const p=this.pos(f),x=p.x,y=p.y,v=f.b.getLinearVelocity(),vx=v.x,vy=v.y;this.drop(f);this.kills++;
  this.emit('shatter',{x,y,f,vx,vy});this.coins+=f.t==='seg'||f.t==='petal'||f.t==='twin'?0:(f.d.boss?25:2+(f.d.cost|0))*(f.fx==='gilded'?4:1);
  const n=(f.r>.6?8:6)+(this.n('splinter')?5:0);for(let i=0;i<n;i++){const a=i/n*TAU+this.rnd()*.4;this.shard(x,y,a,8+this.rnd()*8,f.c,vx*.5,vy*.5)}
  if(this.n('requiem')&&f.t!=='seg')for(const o of this.near(x,y,2.6))this.hurt(o,f.max/4,{src:'relic'});
  if(f.t==='wick')this.blast(x,y,f.how.big?2.9:2.1,f.how.big?f.atk:6,0,f.how.big?f.atk:0);
  if(f.fx==='volatile')this.blast(x,y,2.3,7,0,4);
  if(f.t==='gemini')for(const s of[-1,1])this.later.push({t:this.t+.12,f:()=>{const q=this.spawn('twin',x+s*.35,y,{c:(f.c+(s>0?1:2))%3});if(!inside(this.poly,x+s*.35,y))q.b.setPosition(V(x,y));q.b.setLinearVelocity(V(s*7,-3));this.plan(false)}});
  if(f.t==='seg'&&f.head&&!f.head.dead)for(const s of[...f.head.segs])if(s.i>f.i&&!s.dead&&s.b){s.dead=1;s.how={};s.head&&this.headHurt(f.head,2)}
  if(f.how.src==='ball'){this.addTint(1<<f.c);if(this.n('ember'))this.heal(1);if(this.n('clause')&&f.how.full&&!this.flags.clause){this.flags.clause=1;this.strokes++;this.emit('say',{x,y,s:'Stroke back'})}}
  if(f.d.boss)for(const o of[...this.foes])if(!o.dead){o.dead=1;o.how={}}}
 heal(n){const r=this.run,a=Math.min(n,r.max-r.hp);if(a>0){r.hp+=a;this.emit('heal',{n:a,x:this.bp.x,y:this.bp.y})}}
 shard(x,y,a,v,c,vx=0,vy=0){if(this.shards.length<90)this.shards.push({x,y,vx:Math.cos(a)*v+vx,vy:Math.sin(a)*v+vy,c,l:.75,age:0,a,w:(this.rnd()-.5)*20,s:.1+this.rnd()*.13})}
 blast(x,y,r,n,safe,me=0){if(this.n('kindle')){r*=1.33;n+=3}this.emit('blast',{x,y,r});this.shove(x,y,r+.4,15,null,safe||!me);for(const f of this.near(x,y,r))this.hurt(f,n,{src:'blast'});for(const m of this.mov)if(m.k==='lamp'&&!m.boom&&hyp(this.pos(m).x-x,this.pos(m).y-y)<r)this.later.push({t:this.t+.12,f:()=>{m.boom=1}});if(me&&hyp(this.bp.x-x,this.bp.y-y)<r+.2)this.wound(me,null)}
 shove(x,y,r,v,ex,noB){for(const o of[...this.foes,...this.mov,...(noB?[]:[this.ball])]){if(o===ex||!o.b||!o.b.isDynamic())continue;const p=this.pos(o),dx=p.x-x,dy=p.y-y,l=hyp(dx,dy)||.01;if(l>r+(o.r||.5))continue;const k=v*(v<0?Math.min(1,l/2.2):1-.45*l/(r+.5))/Math.max(1,Math.sqrt(o.b.getMass()/1.6)),u=o.b.getLinearVelocity();o.b.setLinearVelocity(V(u.x+dx/l*k,u.y+dy/l*k))}}
 addTint(c){const t=this.tint|c;if(t===this.tint)return;this.tint=t;this.emit('tint',{c:t,x:this.bp.x,y:this.bp.y});if(t===7){this.white=1;if(this.n('white')&&!this.flags.white){this.flags.white=1;this.strokes++;this.emit('say',{x:this.bp.x,y:this.bp.y,s:'Stroke back'})}}}
 // ---------- contacts
 begin(c){const A=c.getFixtureA().getBody(),B=c.getFixtureB().getBody(),a=A.o,b=B.o;if(!a||!b||a.dead||b.dead)return;const m=c.getWorldManifold(null);if(!m)return;
  const va=A.getLinearVelocity(),vb=B.getLinearVelocity(),n=m.normal;let vn=(va.x-vb.x)*n.x+(va.y-vb.y)*n.y;const v=hyp(va.x-vb.x,va.y-vb.y);if(vn<0)vn=0;const q=m.points[0]||A.getPosition(),x=q.x,y=q.y;
  const is=k=>a.k===k?a:b.k===k?b:null,oth=o=>o===a?b:a;
  const pb=is('ball')||is('bead');const f=is('foe');
  if(pb){const o=oth(pb),main=pb.k==='ball';
   if(o.k==='foe'){if(this.phase==='foes'&&main){this.foeHit(o,x,y,vn);return}if(this.phase==='roll')this.ballHit(pb,o,v,vn,x,y,c,n);return}
   if(o.k==='wall'||o.k==='pillar'||o.k==='block'){if(vn>1.5){if(main&&this.phase==='roll'){this.walls++;if(this.tint===6)this.later.push({t:0,f:()=>this.boost(1.22)})}this.emit('wall',{x,y,v:vn,s:o.k})}}
   if(o.k==='bell'&&vn>.8){this.ring(o);this.later.push({t:0,f:()=>this.boost(1.2,11,pb)})}
   if(o.k==='thorn'&&main&&vn>.8)this.wound(2+this.room.act,null);
   if(o.k==='pane'){if(vn>3.5&&!o.broke){o.broke=1;o.bv=pb===a?[va.x,va.y]:[vb.x,vb.y];c.setEnabled(false);c.skip=1;if(main)this.later.push({t:0,f:()=>this.addTint(1<<o.c)})}}
   if(o.k==='lamp'&&vn>4&&!o.boom)o.boom=1;
   if(o.k==='censer'&&vn>1)this.emit('wall',{x,y,v:vn,s:'bell'});
   return}
  if(f){const o=oth(f);
   if(o.k==='foe'){if(f.head===o||o.head===f||(f.head&&f.head===o.head))return;if(vn>4){const d=.5*BASE*vn/VMAX,L=this.phase==='foes'&&(f.lunge?f:o.lunge?o:null);for(const g of[f,o]){const u=L&&g!==L?Math.max(d,L.atk):d;this.hurt(g,u,{src:'crash'})}this.emit('clash',{x,y,v:vn})}return}
   if(o.k==='thorn'&&vn>1.5){this.hurt(f,5+3*this.room.act+vn*.15,{src:'thorn'});return}
   if(o.k==='bell'&&vn>.8){this.ring(o);return}
   if(o.k==='pane'&&vn>3.5&&!o.broke){o.broke=1;const w=f.b.getLinearVelocity();o.bv=[w.x,w.y];c.setEnabled(false);c.skip=1;return}
   if(o.k==='lamp'&&vn>4){o.boom=1;return}
   if(o.k==='censer'&&vn>1.5){this.hurt(f,5+2*this.room.act,{src:'censer'});return}
   if((o.k==='wall'||o.k==='pillar'||o.k==='block')&&vn>5){if(f.lunge&&f.t==='stag'&&vn>13){f.stun=1;f.lunge=0;this.hurt(f,5,{src:'slam'});this.emit('say',{x,y,s:'Stunned'});this.queue=this.queue.filter(q=>q.f!==f);return}
    if(f.lunge){this.emit('wall',{x,y,v:vn,s:'stone'});return}
    this.hurt(f,.6*BASE*vn/VMAX*(this.n('keystone')?2:1)+(o.k==='block'?2:0),{src:'slam'})}
   return}
  const lm=is('lamp');if(lm&&vn>5.5)lm.boom=1}
 ring(o){o.rung=this.t;this.emit('bell',{x:o.x,y:o.y});if(this.n('rope'))for(const f of this.near(o.x,o.y,3.4))this.hurt(f,4,{src:'bell'})}
 boost(k,min=0,pb=this.ball){if(!pb.b)return;const v=pb.b.getLinearVelocity(),s=v.length();if(s<.3)return;const t=Math.min(this.vmax*1.1,Math.max(s*k,min));pb.b.setLinearVelocity(V(v.x/s*t,v.y/s*t))}
 foeHit(f,x,y,vn){if(f.lunge&&!f.hitP){f.hitP=1;let n=f.atk;if(f.t==='glazier'){if(f.pc===0)n+=3;if(f.pc===2)this.flags2=1}this.wound(n,f)}else if(f.t==='thistle'&&f.br&&vn>2)this.wound(f.atk,f);else if(f.head&&f.head.lunge&&!f.hitP&&vn>3){f.hitP=1;this.wound(f.atk,f)}}
 ballHit(pb,f,v,vn,x,y,c,n){const main=pb.k==='ball';if(vn<.7&&v<3)return;if(this.usedC>60)return;this.usedC++;this.hits++;this.best=Math.max(this.best,this.hits);
  let d=this.power(v,vn,pb.k);if(this.hits===1&&this.n('sand'))d+=4;if(this.n('compass')&&this.walls>=3&&!this.flags.cmp){d*=2;this.walls=0}
  let sh=0;if(f.t==='snail'&&this.tint!==7){const p=this.pos(f),a=Math.atan2(y-p.y,x-p.x);let g=Math.abs(a-f.face)%TAU;if(g>PI)g=TAU-g;if(g<1.25){d*=.25;sh=1}}
  if(f.t==='wheel'||f.t==='wyrm'||f.d.boss)d*=1;
  if(f.t==='thistle'&&f.br&&main&&this.tint!==7&&this.mode!=='phase')this.wound(f.atk,f);
  const full=f.hp===f.max;d=this.hurt(f,d,{src:'ball',full});this.emit('hit',{x,y,v:vn,f,n:this.hits,tint:this.tint,sh});
  if(this.n('groze'))f.crack++;
  const T=this.tint,p=this.pos(f),fx=p.x,fy=p.y;
  if(T===1||T===7)f.burn=Math.max(f.burn,0)+2+(this.n('tallow')?2:0)+this.room.act;
  if(T===2||T===7){const k=this.n('wire')?4:2;const o=this.foes.filter(o=>o!==f&&!o.dead).map(o=>[hyp(this.pos(o).x-fx,this.pos(o).y-fy),o]).filter(q=>q[0]<(k>2?7:4.6)).sort((a,b)=>a[0]-b[0]).slice(0,k);for(const[,q]of o){this.emit('arc',{x:fx,y:fy,x2:this.pos(q).x,y2:this.pos(q).y});this.hurt(q,3+this.room.act*1.5+d*.15,{src:'arc'})}}
  if(T===4||T===7)if(!f.d.boss||!f.wasC){f.chill=1;f.wasC=1}
  if(T===3&&this.t-(this.lb||-1)>.12){this.lb=this.t;this.later.push({t:0,f:()=>this.blast(x,y,2.1,5+this.room.act*2,1)})}
  if(T===5)this.later.push({t:this.t+.05,f:()=>{this.emit('pull',{x:fx,y:fy,r:4.5});for(const o of this.near(fx,fy,4.5)){o.crack++}this.shove(fx,fy,4.5,-11,null,1)}});
  if(T===6)this.later.push({t:0,f:()=>this.boost(1.3)});
  if(this.n('carillon')&&this.hits%4===0){this.emit('bell',{x,y});for(const o of this.near(fx,fy,4))this.hurt(o,5,{src:'bell'})}
  if(f.dead&&T!==7){c.skip=1;c.setEnabled(false);this.later.push({t:0,f:()=>this.boost(.86,0,pb)})}
 }
 pre(c){const a=c.getFixtureA().getBody().o,b=c.getFixtureB().getBody().o;if(!a||!b)return;if(a.dead||b.dead||a.broke||b.broke){c.setEnabled(false);return}
  const pb=a.k==='ball'?a:b.k==='ball'?b:null;if(pb&&this.phase==='roll'&&(this.tint===7||this.mode==='phase')&&(a.k==='foe'||b.k==='foe')&&!(a.d||b.d).boss)c.setEnabled(false)}
 // ---------- stepping
 step(){const P=this.phase;if(P!=='roll'&&P!=='foes'&&P!=='winding')return false;this.t+=DT;this.roll+=DT;const b=this.ball.b;
  const slow=this.roll>6.5?Math.min(8,1+(this.roll-6.5)*4):1;
  const drag=(o,mu)=>{const v=o.b.getLinearVelocity(),s=v.length();if(s<.001)return 0;const p=this.pos(o);let m=mu*slow;for(const z of this.zones){if(z.k==='ice'&&hyp(p.x-z.x,p.y-z.y)<z.r)m*=.08;else if(z.k==='well'){const d=hyp(p.x-z.x,p.y-z.y);if(d<z.r&&d>.25&&s>1.5){const g=26*(1-d/z.r*.6)*DT/slow;v.x-=(p.x-z.x)/d*g;v.y-=(p.y-z.y)/d*g}}}
   const ns=v.length(),t=Math.max(0,ns-m*DT);if(t<.12){o.b.setLinearVelocity(V(0,0));return 0}o.b.setLinearVelocity(V(v.x/ns*t,v.y/ns*t));return t};
  const bmu=8.2*(this.n('wax')?.72:1);
  let mv=0;
  if(this.n('chip')&&P==='roll'){const p=this.bp,v=b.getLinearVelocity(),s=v.length();if(s>4){let best=null,bd=3.4;for(const f of this.foes){const q=this.pos(f),d=hyp(q.x-p.x,q.y-p.y);if(d<bd&&((q.x-p.x)*v.x+(q.y-p.y)*v.y)>0){bd=d;best=q}}if(best){const k=34*DT;let nx=v.x+(best.x-p.x)/bd*k,ny=v.y+(best.y-p.y)/bd*k,l=hyp(nx,ny);b.setLinearVelocity(V(nx/l*s,ny/l*s))}}}
  mv=Math.max(mv,drag(this.ball,bmu));for(const o of this.beads)mv=Math.max(mv,drag(o,bmu));
  for(const f of this.foes)if(f.b.isDynamic()){const s=drag(f,f.lunge?9:f.chill?7:13);if(f.lunge&&s<2)f.lunge=0;mv=Math.max(mv,s)}
  for(const o of this.mov)if(o.b.isDynamic())mv=Math.max(mv,drag(o,12));
  const run=mv>.3&&slow<3;
  for(const o of this.mov)if(o.k==='censer'){const w=run?1.9:0;o.ph+=w*DT;const p=this.pos(o),tx=o.cx+o.R*Math.cos(o.ph),ty=o.cy+o.R*Math.sin(o.ph);o.b.setLinearVelocity(V((tx-p.x)/DT,(ty-p.y)/DT))}
  const wh=this.boss&&this.boss.t==='wheel'&&!this.boss.dead?this.boss:null;if(wh){wh.spin+=run?(wh.hp<wh.max/2?-1.15:.75)*DT:0;const c=this.pos(wh);for(const q of wh.pet)if(q&&q.b&&!q.dead){const a=wh.spin+q.i*TAU/8,p=this.pos(q);q.b.setLinearVelocity(V((c.x+2.1*Math.cos(a)-p.x)/DT,(c.y+2.1*Math.sin(a)-p.y)/DT))}}
  this.w.step(DT,8,4);
  this.parts();
  const L=this.later;this.later=[];for(const l of L)if(l.t<=this.t)l.f();else this.later.push(l);
  for(const z of this.zones){const p=this.bp,d=hyp(p.x-z.x,p.y-z.y);if(z.k==='light'&&P==='roll'&&d<z.r)this.addTint(1<<z.c);if(z.k==='mirror'&&z.p){for(const o of[this.ball,...this.foes,...this.beads]){if(!o.b||!o.b.isDynamic()||o.r>.75||o.head)continue;const q=this.pos(o),e=hyp(q.x-z.x,q.y-z.y);if(o.mir&&this.t-o.mir<.35)continue;if(e<z.r*.8&&o.b.getLinearVelocity().length()>1.2){o.mir=this.t;o.b.setPosition(V(z.p.x+(z.x-q.x)*-.2,z.p.y+(q.y-z.y)*.2));this.emit('warp',{x:z.x,y:z.y,x2:z.p.x,y2:z.p.y})}}}}
  this.flush();
  // safety: nothing may leave the room
  for(const o of[this.ball,...this.foes,...this.beads])if(o.b&&!inside(this.poly,this.pos(o).x,this.pos(o).y)){const p=this.pos(o),l=hyp(p.x,p.y);let k=1;while(k>0&&!(inside(this.poly,p.x*k,p.y*k)&&this.wallD(p.x*k,p.y*k)[0]>o.r))k-=.04;o.b.setPosition(V(p.x*k,p.y*k));o.b.setLinearVelocity(V(0,0))}
  if(this.phase==='lost')return true;
  const still=mv<.02&&!this.bolts.length&&!this.shards.some(s=>s.age<.35)&&!this.later.length;
  if(P==='roll'&&(still||this.roll>9)){for(const o of this.beads)this.w.destroyBody(o.b);this.beads=[];
   if(this.n('undertow')&&!this.pull){this.pull=1;const p=this.bp;if(this.near(p.x,p.y,4).length){this.emit('pull',{x:p.x,y:p.y,r:4});this.shove(p.x,p.y,4,-9,this.ball,1);return true}}
   if(this.mode==='anchor'){const f=b.getFixtureList();f.setDensity(f.getDensity()/4);b.resetMassData()}this.mode=null;
   this.emit('rest',{hits:this.hits,kills:this.kills});if(this.checkEnd())return true;
   if(this.strokes>0){this.phase='aim';if(!this.n('stained'))this.tint=0;this.plan(false)}else{this.plan(false);this.foesAct()}}
  if(this.phase==='foes'&&P==='foes'){this.wait-=DT;if(this.wait<=0){if(this.queue.length){this.wait=this.act(this.queue.shift())||.12;this.roll=0}else if(still||this.roll>5){for(const f of this.foes){f.lunge=0;f.it=null;f.hitP=0}if(this.checkEnd())return true;this.sunMove();const nb=this.flags2;this.flags2=0;this.startTurn();if(nb&&this.strokes>1){this.strokes--;this.emit('say',{x:this.bp.x,y:this.bp.y,s:'Numbed'})}}}}
  return true}
 sunMove(){for(const z of this.zones)if(z.k==='light'){const c=Math.cos(.42),s=Math.sin(.42),x=(z.x*c-z.y*.75*s),y=(z.x*s/.75+z.y*c);let k=1;while(k>.2&&this.wallD(x*k,y*k)[0]<.85||!inside(this.poly,x*k,y*k))k-=.06;z.x=x*k;z.y=y*k}}
 checkEnd(){if(this.foes.length||this.later.length)return false;if(this.phase==='lost')return true;this.phase='won';this.emit('won',{});return true}
 parts(){for(const s of this.shards){s.age+=DT;s.x+=s.vx*DT;s.y+=s.vy*DT;s.a+=s.w*DT;const k=1-1.4*DT;s.vx*=k;s.vy*=k;if(s.age>s.l){s.x2=1;continue}if(this.wallD(s.x,s.y)[0]<.08||!inside(this.poly,s.x,s.y)){s.x2=1;continue}
   if(s.age>.06)for(const f of this.foes){const p=this.pos(f);if(!f.dead&&hyp(p.x-s.x,p.y-s.y)<f.r+.08){this.hurt(f,1+(this.n('hone')?2:0)+(this.room.act*.7|0),{src:'shard'});s.x2=1;break}}}
  this.shards=this.shards.filter(s=>!s.x2);
  for(const s of this.bolts){s.age=(s.age||0)+DT;s.x+=s.vx*DT;s.y+=s.vy*DT;const d=this.solidD(s.x,s.y);if(d[0]<.1||!inside(this.poly,s.x,s.y)||s.age>3){s.x2=1;if(d[2]){if(d[2].k==='lamp')d[2].boom=1;if(d[2].k==='pane'){d[2].broke=1;d[2].bv=[s.vx,s.vy]}}this.emit('fizz',{x:s.x,y:s.y,c:s.c});continue}
   const b=this.bp;if(hyp(b.x-s.x,b.y-s.y)<this.ball.r+.14){s.x2=1;this.wound(s.atk,s.f);continue}
   for(const f of this.foes){if(f===s.f||f.head===s.f||f.dead)continue;const p=this.pos(f);if(hyp(p.x-s.x,p.y-s.y)<f.r+.1){this.hurt(f,s.atk,{src:'bolt'});s.x2=1;break}}}
  this.bolts=this.bolts.filter(s=>!s.x2)}
 wallD(x,y){let b=[9,0,0];const P=this.poly;for(let i=0;i<P.length;i++){const d=segD(x,y,P[i],P[(i+1)%P.length]);if(d[0]<b[0])b=d}return b}
 solidD(x,y){const w=this.wallD(x,y);let d=w[0],o=null;for(const s of this.st){const e=s.w?boxD(x,y,s)[0]:hyp(x-s.x,y-s.y)-s.r;if(e<d){d=e;o=s}}for(const s of this.mov){const p=this.pos(s),e=s.w?boxD(x,y,s)[0]:hyp(x-p.x,y-p.y)-s.r;if(e<d){d=e;o=s}}return[d,0,o]}
 // aiming line: sphere-traces the slug through the room
 trace(dx,dy,pw,max=1+(this.n('glass')?2:0)){const l=hyp(dx,dy)||1;dx/=l;dy/=l;let{x,y}=this.bp,r=this.ball.r,v=this.vmax*Math.max(.12,pw),left=v*v/(2*8.2*(this.n('wax')?.72:1))*.9,pts=[[x,y]],tint=0,hit=null,b=0,ig=null,it=0;
  while(left>0&&it++<400){let d=1e9,n=null,o=null;const t=(e,nx,ny,q)=>{if(e<d){d=e;n=[nx,ny];o=q}};
   const w=this.wallD(x,y);t(w[0]-r,w[1],w[2],'wall');
   for(const s of this.st){if(s===ig)continue;if(s.w){const e=boxD(x,y,s);t(e[0]-r,e[1],e[2],s)}else{const q=hyp(x-s.x,y-s.y);t(q-s.r-r,(x-s.x)/q,(y-s.y)/q,s)}}
   for(const s of[...this.mov,...this.foes]){const p=this.pos(s);if(s.w){const e=boxD(x,y,s);t(e[0]-r,e[1],e[2],s)}else{const q=hyp(x-p.x,y-p.y);t(q-s.r-r,(x-p.x)/q,(y-p.y)/q,s)}}
   for(const z of this.zones)if(z.k==='light'&&hyp(x-z.x,y-z.y)<z.r)tint|=1<<z.c;
   if(d<.012&&dx*n[0]+dy*n[1]<0){pts.push([x,y]);if(o.k==='pane'){ig=o;tint|=1<<o.c;continue}
    if(o!=='wall'&&(o.k==='foe'||o.k==='lamp'||o.k==='block'||o.k==='censer')){hit={o,nx:-n[0],ny:-n[1],x,y,left};break}
    if(b++>=max)break;const k=dx*n[0]+dy*n[1];dx-=2*k*n[0];dy-=2*k*n[1];left*=.66;x+=n[0]*.02;y+=n[1]*.02;continue}
   const s=Math.min(left,Math.max(.01,Math.min(d,.5)));x+=dx*s;y+=dy*s;left-=s}
  pts.push([x,y]);return{pts,hit,tint,b}}
}

// ---------- the run
const shuffle=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const newRun=(slug,vigil=0,seed=(Math.random()*2**31)|0)=>{const s=SLUGS[slug];const hp=s.hp-(vigil>=5?10:0);const r={v:1,slug,vigil,seed,r:seed,hp,max:hp,coin:15,relics:s.rel?[s.rel]:[],art:s.art,temper:0,petals:[],act:0,room:0,stats:{kills:0,best:0,rooms:0},seen:[],phase:'draft'};return r};
const BOSS=['stag','wyrm','wheel'];
const roomNames={fight:['Side chapel','Nave bay','Cloister walk','Choir aisle','Lady chapel','Undercroft','Triforium','Ambulatory','South porch','Ringing chamber'],hard:['Martyrs’ chapel','The locked choir','Wolves’ porch','The drowned crypt'],forge:['Plumbers’ yard','The kiln'],market:['Pardoner’s stall','Chandler’s cart'],event:['Confessional','Reliquary','Anchorite’s cell','Scriptorium']};
const pick=(a,r)=>a[r()*a.length|0];
function genFoes(run,hard,r){const a=run.act,i=run.room;let b=[3.6,6.4,8.6][a]+i*.8+(hard?1.4:0)+(run.vigil>=4?1:0);const pool=[['moth','moth','wasp','boar','heron','thistle',...(i>0?['wick']:[])],['moth','boar','heron','thistle','wick','toad','snail','gemini','mender','wasp'],['boar','heron','toad','snail','gemini','mender','lode','wick','wasp','thistle']][a];const out=[];
 while(b>.6&&out.length<9){let k=pick(pool,r),c=FOES[k].cost;if(k==='wasp')c=2;if(c>b+.5){k='moth';c=1}if(k==='mender'&&out.some(o=>o.k==='mender'))continue;if(k==='heron'&&out.filter(o=>o.k==='heron').length>1)continue;b-=c;const m=k==='wasp'?3:1;for(let j=0;j<m;j++)out.push({k})}
 if(out.length<2)out.push({k:'moth'});
 if(hard){const o=out.filter(f=>f.k!=='wasp');for(let j=0;j<1+(a>1?1:0);j++){const f=pick(o.length?o:out,r);f.fx=pick(['gilded','leaded','volatile','swift'],r)}}return out}
function draft(run){const r=rngOf(run);const i=run.room;if(i>=4)return null;const cs=shuffle([0,1,2],r);
 let kinds=['fight','fight','fight'];if(i===1)kinds=['fight',pick(['hard','event'],r),pick(['market','forge','fight'],r)];if(i===2)kinds=['fight','hard',pick(['event','market'],r)];if(i===3)kinds=['forge',pick(['hard','fight'],r),pick(['market','event'],r)];
 kinds=shuffle(kinds,r);const ts=shuffle(Object.keys(TRAITS),r);
 run.cards=kinds.map((k,j)=>{const f=k==='fight'||k==='hard';const c={kind:k,c:cs[j],name:pick(roomNames[k],r),act:run.act};if(f){c.trait=ts[j];if(run.act>0&&(k==='hard'||r()<.35))c.trait2=ts[j+4];if(c.trait2===c.trait||c.trait2==='bare')delete c.trait2;c.shape=pick(Object.keys(SHAPES),r);c.foes=genFoes(run,k==='hard',r);c.seed=r()*2**31|0}return c});
 while(new Set(run.cards.map(c=>c.name)).size<3)run.cards.forEach((c,j)=>{if(run.cards.findIndex(q=>q.name===c.name)<j)c.name=pick(roomNames[c.kind],r)+(r()<.5?'':', north')});
 return run.cards}
const bossRoom=(run,secret)=>{const r=rngOf(run);return{kind:'boss',boss:secret?'glazier':BOSS[run.act],act:run.act,name:secret?'The workshop':['The west door','The flooded nave','The great rose'][run.act],shape:secret?'rose':['chapter','vault','lancet'][run.act],trait:secret?'glass':[pick(['lamp','rubble','belfry'],r),pick(['thorn','lamp','belfry'],r),pick(['bare','lamp','mirror'],r)][run.act],c:1,seed:r()*2**31|0}};
function addPetal(run,c){const p=run.petals,prev=p[p.length-1];const o={c,w:1};if(prev&&prev.c===c){o.w=2}p.push(o);if(c===2){run.max+=3*o.w;run.hp+=3*o.w}if(c===1)run.coin+=10*o.w;return o}
const trueRose=run=>run.petals.length===12&&run.petals.every((p,i)=>p.c!==run.petals[(i+1)%12].c);
function rewards(run,kind){const r=rngOf(run);const pool=RELICS.filter(x=>!run.relics.includes(x.id)&&!(x.id==='prism'&&run.slug==='bead'));const out=[];const want=()=>{const u=r();return kind==='boss'?(u<.75?2:1):kind==='hard'?(u<.3?2:u<.9?1:0):(u<.08?2:u<.4?1:0)};
 while(out.length<3){let q=want(),c=pool.filter(x=>x.q===q&&!out.some(o=>o.id===x.id));if(!c.length)c=pool.filter(x=>!out.some(o=>o.id===x.id));if(!c.length)break;out.push({k:'relic',id:pick(c,r).id})}
 if(kind!=='boss'&&r()<.28&&out.length>2)out[2]={k:'art',id:pick(Object.keys(ARTS).filter(a=>a!==run.art),r)};return out}
function gain(run,o){if(o.k==='art')run.art=o.id;else if(!run.relics.includes(o.id)){run.relics.push(o.id);if(o.id==='hollow'){run.max-=12;run.hp=Math.min(run.hp,run.max)}}}
const price=q=>[28,45,70][q];
function shop(run){const r=rngOf(run);const rs=rewards(run,'fight').filter(x=>x.k==='relic');const it=rs.map(x=>({...x,p:price(RB[x.id].q)}));const rr=rewards(run,'hard').find(x=>x.k==='relic'&&!it.some(y=>y.id===x.id));if(rr)it.push({...rr,p:price(RB[rr.id].q)});it.push({k:'art',id:pick(Object.keys(ARTS).filter(a=>a!==run.art),r),p:25},{k:'heal',n:Math.round(run.max*.35),p:20});return it}
const EVENTS=[
 {id:'confess',n:'Confessional',t:'A grille, and a voice behind it. “Tell me what you broke, and I will tell you what it was worth.”',o:[{l:'Confess everything',d:'Gain 35 coins. Lose 6 health.',f:r=>{r.coin+=35;r.hp=Math.max(1,r.hp-6)}},{l:'Say nothing',d:'Gain 4 maximum health.',f:r=>{r.max+=4;r.hp+=4}}]},
 {id:'saint',n:'A cracked saint',t:'The saint’s window has lost its face. The lead still holds the outline. At its foot: “He set no pane beside its own kind, and the light came through whole.”',o:[{l:'Take the lead',d:'Deal 12% more from now on. Lose 5 maximum health.',f:r=>{r.temper++;r.max-=5;r.hp=Math.min(r.hp,r.max)}},{l:'Mend the window',d:'Pay 25 coins for a rare relic.',c:25,rar:'hard'}]},
 {id:'bell',n:'The dumb bell',t:'A bell without a clapper. You are about the right size.',o:[{l:'Ring it once',d:'Lose 8 health. Gain a relic.',f:r=>{r.hp=Math.max(1,r.hp-8)},rar:'fight'},{l:'Leave it silent',d:'Heal 10.',f:r=>{r.hp=Math.min(r.max,r.hp+10)}}]},
 {id:'ledger',n:'The glazier’s ledger',t:'Twelve lines for twelve panes, each line a colour. On no line does a colour follow itself, and the last line has been checked against the first. The thirteenth line is blank, but the paper is warm.',o:[{l:'Tear out a page',d:'Gain 20 coins.',f:r=>{r.coin+=20}},{l:'Read until dark',d:'Change your art for another.',art:1}]},
 {id:'candle',n:'A hundred candles',t:'Somebody lights these every night. Nobody has seen them do it.',o:[{l:'Light one more',d:'Pay 10 coins. Heal 16.',c:10,f:r=>{r.hp=Math.min(r.max,r.hp+16)}},{l:'Take the wax',d:'Gain Beeswax, or 25 coins if you have it.',f:r=>{if(r.relics.includes('wax'))r.coin+=25;else r.relics.push('wax')}}]},
 {id:'kiln',n:'The cold kiln',t:'One relic goes in. Something else comes out.',o:[{l:'Feed the kiln',d:'Lose your oldest relic. Gain a rarer one.',need:r=>r.relics.length>0,f:r=>{r.relics.shift()},rar:'boss1'},{l:'Warm your hands',d:'Heal 8.',f:r=>{r.hp=Math.min(r.max,r.hp+8)}}]}];
const event=run=>{const r=rngOf(run);let e=EVENTS.filter(e=>!run.seen.includes(e.id));if(!e.length)e=EVENTS;const x=pick(e,r);run.seen.push(x.id);return x.id};
const advance=run=>{run.room++;if(run.room>4){run.room=0;run.act++}run.cards=null;run.reward=null;run.cur=null};
return{Fight,FOES,RELICS,RB,ARTS,SLUGS,TRAITS,TRTXT,TINT,TDESC,COL,SHAPES,EVENTS,newRun,draft,bossRoom,addPetal,trueRose,rewards,gain,shop,event,advance,rngOf,inside,price,DT,VMAX}})();
if(typeof module!=='undefined')module.exports=Core;
