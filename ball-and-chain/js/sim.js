/* Ball & Chain: the whole game world, with no drawing in it. Talks to the outside through G.ev(name,data). */
if(typeof require!=='undefined'&&typeof CAST==='undefined')Object.assign(globalThis,require('./data.js'));
const G=(()=>{
const TAU=Math.PI*2,hyp=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const angd=(a,b)=>{let d=(a-b)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
const N=15;                       // chain nodes between the two
const G={ev(){},run:null,R:null,S:null,H:[],chain:[],t:0,N,TAU,cl,hyp,rnd,pick,angd,portrait:false,state:'idle',tl:0};
let R,S,H,run;
const ev=(n,d)=>G.ev(n,d||{});
const free=()=>H[1-G.pi],planted=()=>H[G.pi];

/* ---------- run ---------- */
G.stats=()=>{const s=BASE();for(const id in run.items)for(let i=0;i<run.items[id];i++)ITEM[id].ap(s);
 const d=run.dig;s.hp+=(d.heart||0);s.slackMax+=.2*(d.loose||0);s.all+=.05*(d.dmg||0);s.price*=1-.15*(d.shop||0);if(run.year>=4)s.hp-=1;s.hp-=run.lost||0;s.hp+=run.bonus||0;
 const D=run.duo;s.duo=D;if(D==='brunan'){s.bombR+=.4;s.bomb+=.3}if(D==='brujel')s.fling+=.3;if(D==='finjel')s.slackGain*=2;if(D==='wikjel')s.f.longfire=1;
 s.hp=Math.max(1,s.hp);s.speed=Math.max(.5,s.speed);s.len=Math.max(.5,s.len);
 S=G.S=s;const old=run.max;run.max=s.hp;if(old!==undefined&&s.hp>old)run.hp+=s.hp-old;run.hp=Math.min(run.hp,run.max);G.L=5*s.len;return s};
G.start=(a,b,o={})=>{run=G.run={pair:[a,b],duo:key2(a,b),wing:0,room:0,items:{},cash:0,hp:0,dig:o.dig||{},year:o.year||0,kills:0,pits:0,hits:0,time:0,best:0,style:0,rank:0,maxrank:0,spoons:0,lost:0,bonus:0,encore:0,photo:0,absorb:0,shopped:-1,nexts:'item',freed:[],seen:o.seen||{},feats:{}};
 run.cash=25*(run.dig.cash||0);run.rolls=run.dig.roll||0;G.stats();run.hp=run.max;
 if(run.dig.start)G.take(pick(ITEMS.filter(i=>i.r<2)).id,1);G.enter('item');return run};
G.load=r=>{run=G.run=r;G.stats();G.enter(r.kind||'item')};
G.take=(id,quiet)=>{run.items[id]=(run.items[id]||0)+1;if(id==='debt')G.cash(90);G.stats();if(Object.values(run.items).reduce((a,b)=>a+b,0)>=14)feat('full');if(!quiet)ev('take',{id})};
G.cash=n=>{run.cash=Math.max(0,run.cash+Math.round(n));if(run.cash>=200)feat('rich')};
G.heal=n=>{const b=run.hp;run.hp=Math.min(run.max,run.hp+n);if(run.hp>b)ev('heal',{n:run.hp-b})};
function feat(id){if(!run.feats[id]){run.feats[id]=1;ev('feat',{id})}}
G.feat=feat;
G.offer=(kind,n=3,min=0)=>{ // a draft of n cards
 if(kind==='trick'){const t=TRICKS.filter(i=>run.pair.includes(i.who)&&!run.items[i.id]);const a=[];while(a.length<n&&t.length)a.push(t.splice(Math.random()*t.length|0,1)[0]);while(a.length<n){const x=roll(min,a);if(!x)break;a.push(x)}return a}
 const a=[];for(let i=0;i<n;i++){const x=kind==='dirty'?pick(ITEMS.filter(i=>i.r===3&&!run.items[i.id]&&!a.includes(i))):roll(min,a);if(x)a.push(x)}return a};
function roll(min,ex){const luck=(run.dig.luck||0)*.04+run.wing*.03;let r=Math.random(),q=r<.07+luck?2:r<.36+luck*2?1:r<.94?0:3;if(q<min&&q!==3)q=min;if(q===3&&min>1)q=min;
 for(let k=0;k<4;k++){const p=ITEMS.filter(i=>i.r===q&&!ex.includes(i)&&(run.items[i.id]||0)<i.max);if(p.length){ // lean a little toward what you're building
   const tags={};for(const id in run.items)tags[ITEM[id].tag]=(tags[ITEM[id].tag]||0)+1;const w=p.map(i=>1+Math.min(2,(tags[i.tag]||0)*.6));let t=rnd(w.reduce((a,b)=>a+b));for(let i=0;i<p.length;i++)if((t-=w[i])<=0)return p[i];return p[0]}q=(q+1)%3}return null}
G.copyable=()=>Object.keys(run.items).map(i=>ITEM[i]).filter(i=>!i.trick&&run.items[i.id]<i.max);

/* ---------- rooms ---------- */
G.enter=kind=>{run.kind=kind;const boss=run.room===4,W=WINGS[run.wing],el=kind==='elite',calm=kind==='shop'||kind==='deal';
 const big=boss?1.12:rnd(.94,1.1),a=19*big,b=14.5*big,w=G.portrait?b:a,h=G.portrait?a:b;
 R=G.R={w,h,kind,boss,calm,wing:run.wing,pillars:[],pits:[],pools:[],burners:[],fences:[],en:[],shots:[],bombs:[],fires:[],picks:[],doors:[],marks:[],fx:[],lights:[],t:0,waves:[],clear:false,bowls:0,pit:0,hitless:true,gift:null,combo:0,cage:null};
 H=G.H=run.pair.map((id,i)=>{const c=CAST[id];return{id,i,c,x:i?1.6:-1.6,y:h/2-3,vx:0,vy:0,m:c.m,r:c.r,hop:0,charge:0,bounce:0,bombT:.8,trail:0,hitT:0,face:-Math.PI/2,stat:0,fall:0}});
 G.pi=0;G.loose=false;G.slack=S.slackMax;G.inv=1;G.turn=0;G.turns=0;G.lastA=0;G.metro=0;G.lastSwap=-9;G.shine=0;G.foot=0;G.cosy=0;G.plantT=0;G.rebound=0;G.taut=false;G.snapT=0;G.hold=0;G.pend=[];G.flingT=0;
 G.chain=[];for(let i=0;i<N;i++){const f=(i+1)/(N+1);G.chain.push({x:H[0].x+(H[1].x-H[0].x)*f,y:H[0].y+Math.sin(f*Math.PI)*.8,ox:0,oy:0,c:0});const c=G.chain[i];c.ox=c.x;c.oy=c.y}
 if(!calm)layout(W,boss);
 if(boss){const f=spawn(W.boss,0,-h*.2);f.st='intro';f.tm=1.6;R.bossE=f}
 else if(!calm){let bud=(10+run.room*3.4+run.wing*6.5)*(el?1.35:1)*(run.year>=2?1.22:1),n=run.wing?4:run.room?3:2;if(run.room>2)n=run.wing?5:4;for(let i=0;i<n;i++)R.waves.push(makeWave(W,bud/n*(1+.15*i),el&&i===n-1));}
 R.waveT=1;
 const lk=G.locked?G.locked():[];if(!calm&&!boss&&!el&&run.wing===0&&run.room===2&&lk.length&&!run.freed.length){R.cage={x:(w/2-2)*(rnd()<.5?1:-1),y:-h/2+2,who:lk[0],hp:3}}
 G.state='play';G.tl=0;ev('enter',{kind,boss});
 if(calm)ev('calm',{kind})};
function okSpot(x,y,r){if(hyp(x,y-(R.h/2-3))<3.6+r)return 0;if(R.boss&&hyp(x,y+R.h*.2)<3+r)return 0;for(const p of R.pillars)if(hyp(x-p.x,y-p.y)<p.r+r+2.6)return 0;for(const p of R.pits)if(Math.abs(x-p.x)<p.w/2+r+.9&&Math.abs(y-p.y)<p.h/2+r+.9)return 0;for(const p of R.burners)if(hyp(x-p.x,y-p.y)<p.r+r+.4)return 0;return 1}
function place(n,r,fn){for(let i=0;i<n;i++)for(let k=0;k<40;k++){const x=rnd(-R.w/2+r+1.4,R.w/2-r-1.4),y=rnd(-R.h/2+r+1.8,R.h/2-r-1.4);if(okSpot(x,y,r)){fn(x,y);break}}}
function layout(W,boss){const w=run.wing;
 place(boss?(w===3?2:3):2+(rnd()*2|0),.65,(x,y)=>R.pillars.push({x,y,r:w===1&&rnd()<.6&&!boss?.95:.62,bump:0}));
 for(const p of R.pillars)if(p.r>.9)p.bump=1;
 if(!boss)place(w===0?1:w===1?1:w===2?1:2,1.2,(x,y)=>R.pits.push({x,y,w:rnd(2,3.2),h:rnd(2,2.8)}));
 if(w===1)place(boss?2:3,1.6,(x,y)=>R.pools.push({x,y,r:rnd(1.3,2)}));
 if(w===2)place(boss?0:3,1.2,(x,y)=>R.burners.push({x,y,r:1.25,t:rnd(4)}));
 if(w===3&&!boss){R.lights.push({x:0,y:0,a:rnd(TAU),r:1.7,t:0});if(run.room>1)R.lights.push({x:0,y:0,a:rnd(TAU),r:1.7,t:0})}
 if(!boss)place(3,.6,(x,y)=>{const f=spawn('crate',x,y);f.st='walk'});
 if(w!==1)place(boss?2:2,.6,(x,y)=>{const f=spawn('drum',x,y);f.st='walk'})}
function makeWave(W,bud,el){const p=[...W.pool];if(run.room>=1)p.push(...W.late);if(run.year>=5)p.push(...W.late);const out=[];let g=40;while(bud>.6&&g--){let t=rnd(p.reduce((a,b)=>a+b[1],0)),k;for(const q of p)if((t-=q[1])<=0){k=q[0];break}k=k||p[0][0];if(FOES[k].c>bud+1)continue;if(k==='nurse'&&out.includes('nurse'))continue;out.push(k);bud-=FOES[k].c}if(el)out.push('!'+pick(['screw','riot','hound','brute'].slice(0,2+run.wing)));return out}
function spawn(k,x,y,el){const d=FOES[k],sc=d.prop?1:([1.1,2.1,3.7,6][run.wing]*(1+run.room*.08))*(run.year>=1?1.15:1);let hp=d.boss?d.hp*(run.year>=6?1.3:1)*(run.year>=1?1.15:1):d.hp*sc;if(el)hp*=3.2;
 const e={k,d,x,y,vx:0,vy:0,h:0,vh:0,r:d.r*(el?1.3:1),m:d.m*(el?1.8:1),hp,mhp:hp,st:'walk',tm:0,face:Math.PI/2,cd:rnd(.6,1.6),hc:0,cc:0,burn:0,bt:0,ned:0,held:0,holdBy:null,el:el||0,seed:rnd(99),spin:0,air:0,dom:0,bt2:0,flash:0,stun:0,who:''};
 R.en.push(e);return e}
G.spawn=spawn;
function mark(k){const el=k[0]==='!';if(el)k=k.slice(1);let x,y,g=30;do{x=rnd(-R.w/2+1.3,R.w/2-1.3);y=rnd(-R.h/2+1.5,R.h/2-1.5)}while(g--&&(H.some(h=>hyp(h.x-x,h.y-y)<4)||inPit(x,y,.4)||R.pillars.some(p=>hyp(p.x-x,p.y-y)<p.r+.8)));R.marks.push({k,x,y,t:.9+rnd(.5),el})}
G.mark=mark;
const inPit=(x,y,m=0)=>{for(const p of R.pits)if(Math.abs(x-p.x)<p.w/2+m&&Math.abs(y-p.y)<p.h/2+m)return p;return null};
const inPool=(x,y)=>R.pools.some(p=>hyp(x-p.x,y-p.y)<p.r);

/* ---------- damage ---------- */
function mult(src){let m=S.all;if(S[src]!==undefined&&typeof S[src]==='number')m*=S[src];if(src==='slam'&&run.encore)m*=1+run.encore*.02;if(G.shine>0)m*=1.6;if(S.f.bribe)m*=1+Math.min(.6,(run.cash/10|0)*.03);if(S.f.whirl)m*=1+.12*Math.min(5,G.turns);if(S.f.metro)m*=1+.08*G.metro;return m}
function style(n,label,x,y){const b=run.rank;run.style=Math.min(230,run.style+n);let r=0;RANKS.forEach((q,i)=>{if(run.style>=q[1])r=i});run.rank=r;if(r>b){ev('rank',{r});if(r===5)feat('rank')}run.maxrank=Math.max(run.maxrank,r);if(label)ev('label',{t:label,x,y})}
const alive=e=>!e.dead&&e.st!=='gone';
function hurt(e,dmg,src,nx=0,ny=0,kb=0,o={}){
 if(!alive(e)||e.st==='intro')return 0;
 if(e.d.prop&&src==='fire'&&!e.d.boom)return 0;
 let crit=false,block=false;dmg*=mult(src);
 if(src==='swing'||src==='slam'){if(rnd()<S.crit){dmg*=2;crit=true}}
 if(e.d.shield&&(src==='swing'||src==='shot')&&e.st!=='fly'&&!e.stun&&!e.held){const a=Math.atan2(-ny,-nx);if(Math.abs(angd(a,e.face))<1.15){dmg*=.15;block=true;ev('clang',{x:e.x,y:e.y});style(1)}}
 if(e.k==='bulk'&&!e.stun&&(src==='swing'||src==='chain'||src==='shot')){const a=Math.atan2(-ny,-nx);if(Math.abs(angd(a,e.face))<1){dmg*=.35;block=true;ev('clang',{x:e.x,y:e.y})}}
 if(e.stun&&e.d.boss)dmg*=1.7;
 if(S.f.shiv&&(e.stun||e.held||e.st==='fly'))dmg*=1.7;
 if(e.held)dmg*=1.3;
 if(e.ned&&src!=='needle'&&src!=='fire')dmg+=e.ned*1.4*mult('needle');
 dmg*=e.el?.95:1;e.hp-=dmg;e.flash=.12;
 if(S.f.exec&&!e.d.boss&&e.hp<e.mhp*.2)e.hp=0;
 if(!o.quiet)ev('hit',{e,x:e.x,y:e.y,d:dmg,src,crit,block,nx,ny});
 if(kb&&!e.d.boss){const k=kb*S.knock*(block?.5:1)/Math.sqrt(e.m);e.vx+=nx*k;e.vy+=ny*k;if(k>6.5){launch(e,k)}else if(k>2&&e.st==='wind')e.st='walk',e.cd=.4;}
 else if(kb&&e.st!=='charge'&&!e.d.boss===false&&e.d.sp){e.vx+=nx*kb*.06;e.vy+=ny*kb*.06}
 if(e.k==='mangle'&&e.st==='suck'){e.bt2+=dmg;if(e.bt2>e.mhp*.09){e.bt2=0;stunBoss(e,2.4,'Jammed')}}
 if(e.hp<=0)die(e,src,o);
 return dmg}
G.hurt=hurt;
function launch(e,k){if(e.d.boss)return;e.st='fly';e.air=0;e.held=0;e.vh=Math.min(7,2+k*.22);e.spin=rnd(6,14)*(rnd()<.5?-1:1);e.dom=0}
function stunBoss(e,t,label){e.stun=t;e.st='stun';e.tm=t;e.vx=e.vy=0;ev('bosstun',{e});if(label)style(14,label,e.x,e.y)}
function die(e,src,o){
 if(e.dead)return;e.dead=true;e.hp=0;e.tm=e.st==='fly'||hyp(e.vx,e.vy)>6?.55:.1;e.src=src;
 if(e.d.prop){ev('break',{x:e.x,y:e.y,k:e.k});if(e.d.boom){e.tm=0;boom(e.x,e.y,2.4,40,'bomb')}else if(rnd()<.45)coin(e.x,e.y,1+(rnd()*2|0));return}
 run.kills++;feat('first');const by={swing:'Battery',slam:'Flattened',chain:'Clotheslined',bowl:'Strike',wall:'Wall job',fire:'Arson',shock:'Shocking',bomb:'Kaboom',needle:'Acupuncture',shot:'Return to sender',pit:'Solitary',trap:'Tragic accident'}[src];
 style(e.el?16:e.d.boss?60:{bowl:9,wall:8,pit:11,shot:11,bomb:7,trap:9}[src]||5,by,e.x,e.y);
 if(src==='bowl'){if(++R.bowls>=5)feat('bowl5');if(S.f.react)G.pend.push({t:.08,f:()=>boom(e.x,e.y,2,26,'bomb')})}
 if(src==='wall'&&S.f.powder)G.pend.push({t:.05,f:()=>boom(e.x,e.y,2,26,'bomb')});
 if(src==='pit'){if(++run.pits>=10)feat('pit10')}if(src==='shot')feat('bat');
 if(src==='swing'&&++G.swingKills>=5)feat('kill5');
 if(src==='slam'&&S.f.encore)run.encore++;
 if(e.burn>0&&S.f.flash)G.pend.push({t:.1,f:()=>boom(e.x,e.y,1.9,22,'bomb')});
 if(e.ned&&S.f.photo&&++run.photo%14===0)G.heal(1);
 if(S.killBomb&&rnd()<S.killBomb)bomb(e.x,e.y,.9);
 if(e.k==='sock'&&!e.mini){for(const s of[-1,1]){const c=spawn('sock',e.x+s*.4,e.y);c.mini=1;c.r=.36;c.m=.5;c.hp=c.mhp=e.mhp*.35;c.vx=s*5+e.vx*.3;c.vy=e.vy*.3;c.st='walk';c.cd=.8}}
 const n=e.d.boss?30:e.el?9:rnd()<.5?1+(rnd()*(1+run.rank*.4)|0):0;coin(e.x,e.y,n);
 if(!e.d.boss&&!S.f.rust&&rnd()<.012)R.picks.push({k:'heart',x:e.x,y:e.y,vx:rnd(-2,2),vy:rnd(-2,2),t:0});
 ev('die',{e,src});
 if(e.d.boss)bossDown(e)}
function coin(x,y,n){n=Math.round(n*S.butt);for(let i=0;i<n;i++){const a=rnd(TAU),v=rnd(2,6);R.picks.push({k:'coin',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0})}}
G.coin=coin;
function bossDown(e){for(const o of R.en)if(o!==e&&alive(o)&&!o.d.prop){o.dead=true;o.tm=.2;ev('die',{e:o,src:'slam'})}R.shots=R.shots.filter(s=>s.fr);R.marks=[];R.waves=[];if(R.hitless)feat('nohit');feat(['boss1','boss2','boss3','win'][run.wing]);ev('bossdie',{e})}
function zapTo(x,y,e,dmg){let d=dmg;if(S.duo==='wikzap'&&e.burn>0)d*=2;if(S.duo==='zapcac'&&e.ned)d*=2;ev('bolt',{x,y,x2:e.x,y2:e.y});if(S.f.ground&&!e.d.boss)e.stun=Math.max(e.stun,1);hurt(e,d,'shock',0,0,0)}
function zapNear(x,y,n,dmg,range=5.5,ex){const t=R.en.filter(e=>alive(e)&&!e.d.prop&&e!==ex&&hyp(e.x-x,e.y-y)<range).sort((a,b)=>hyp(a.x-x,a.y-y)-hyp(b.x-x,b.y-y)).slice(0,n);for(const e of t)zapTo(x,y,e,dmg);return t.length}
function boom(x,y,r,dmg,src){r*=S.bombR;ev('boom',{x,y,r});for(const e of R.en)if(alive(e)){const d=hyp(e.x-x,e.y-y);if(d<r+e.r){const nx=(e.x-x)/(d||1),ny=(e.y-y)/(d||1);hurt(e,dmg*(1-.4*d/(r+e.r)),'bomb',nx,ny,13)}}
 for(const s of R.shots)if(!s.fr&&hyp(s.x-x,s.y-y)<r)s.dead=1;for(const b of R.bombs)if(hyp(b.x-x,b.y-y)<r&&b.t>.12)b.t=.12}
function bomb(x,y,t=2.3){if(R.bombs.length>14)return;R.bombs.push({x,y,vx:0,vy:0,t:S.duo==='wiknan'?t*.6:t,s:rnd(9)})}
function blast(b){boom(b.x,b.y,2.1,27,'bomb');if(S.duo==='wiknan')fire(b.x,b.y,1.2,2.6);if(S.duo==='zapnan')zapNear(b.x,b.y,2,12);if(S.duo==='cacnan')needles(b.x,b.y,7)}
function fire(x,y,r,t){if(S.f.longfire)t*=2;if(R.fires.length>90)R.fires.shift();R.fires.push({x,y,r,t,m:t,k:0})}
function needles(x,y,n,off=rnd(TAU)){for(let i=0;i<n;i++){const a=off+i/n*TAU;R.shots.push({x,y,vx:Math.cos(a)*17,vy:Math.sin(a)*17,r:.16,fr:1,k:'needle',t:.55,d:7,hitl:[]})}}
function stick(e,n){if(e.d.prop)return;e.ned=Math.min(14,e.ned+n);if(S.duo==='wikcac')ignite(e)}
function ignite(e){if(e.d.prop)return;if(e.burn<=0)ev('ignite',{e});e.burn=Math.max(e.burn,2.6*S.burnT)}
function wave(x,y,r,dmg,kb,src,cb){ev('wave',{x,y,r,src});let n=0;for(const e of R.en)if(alive(e)&&e.st!=='intro'){const d=hyp(e.x-x,e.y-y);if(d<r+e.r){const nx=(e.x-x)/(d||1),ny=(e.y-y)/(d||1);hurt(e,dmg,src,nx,ny,kb);if(cb)cb(e);n++}}return n}

/* ---------- planting, swapping, letting loose ---------- */
function slam(h,v,o={}){let p=.45+v/17;if(S.f.cooker&&o.held)p*=1+Math.min(2,o.held/2);if(o.dive)p*=3;
 const b=h.id==='bru';let r=(1.75+v*.045)*S.slamR*(b?1.4:1)*(p>2?1.25:1),d=11*p*(b?1.5:1);
 const duo=S.duo;wave(h.x,h.y,r,d,(h.id==='jel'?17:9)+v*.25,'slam',e=>{if(duo==='brufin'&&!e.d.prop&&rnd()<.45)coin(e.x,e.y,1);if(duo==='brucac')stick(e,3)});
 ev('slam',{h,r,v,p});
 if(S.f.highc&&b)for(const s of R.shots)if(!s.fr&&hyp(s.x-h.x,s.y-h.y)<r+1.5)s.dead=1;
 if(duo==='bruwik')for(let i=0;i<8;i++)fire(h.x+Math.cos(i/8*TAU)*r*.8,h.y+Math.sin(i/8*TAU)*r*.8,.6,2.2);
 if(duo==='bruzap')zapNear(h.x,h.y,2,12);
 if(h.id==='wik')for(let i=0;i<10;i++)fire(h.x+Math.cos(i/10*TAU)*1.7,h.y+Math.sin(i/10*TAU)*1.7,.7,2.4);
 if(h.id==='zap'&&h.charge>12){zapNear(h.x,h.y,S.bolts+(h.charge/34|0),10+h.charge*.13,6.5);h.charge=0}
 if(h.id==='cac')needles(h.x,h.y,S.f.thorn?20:10);
 if(h.id==='nan')for(const q of R.bombs)q.t=Math.min(q.t,.05+rnd(.15));
 if(h.id==='fin'){let n=S.hold;for(const e of R.en.filter(e=>alive(e)&&!e.d.boss&&!e.d.prop&&hyp(e.x-h.x,e.y-h.y)<3.3+e.r).sort((a,b)=>hyp(a.x-h.x,a.y-h.y)-hyp(b.x-h.x,b.y-h.y))){if(n--<=0)break;e.held=S.holdT*(e.el?.5:1);e.holdBy=h;e.st='walk';e.vx=e.vy=0;e.h=0;if(duo==='finnan'&&rnd()<.5)bomb(e.x,e.y,S.holdT*.8)}}
 if(S.f.after&&!o.again)G.pend.push({t:.5,f:()=>slam({...h},v*.6,{again:1})});
 h.bounce=0}
function land(h){ // planting over a hole costs you
 const p=inPit(h.x,h.y,-.15);if(!p)return true;return false}
G.swap=()=>{if(G.state!=='play'||G.loose)return;const f=free(),p=planted(),v=hyp(f.vx,f.vy);
 if(!land(f)){ev('teeter',{h:f});return}
 const held=G.t-G.plantT,I=G.in;let dx=I.x,dy=I.y,m=hyp(dx,dy);
 let vx=f.vx,vy=f.vy,n=v||1;if(m>.25){dx/=m;dy/=m;vx=vx/n*.45+dx;vy=vy/n*.45+dy}else if(v<2){vx=f.x-p.x;vy=f.y-p.y}else{vx/=n;vy/=n}
 n=hyp(vx,vy)||1;const sp=Math.max(13.5,Math.min(27,v*Math.pow(f.m/p.m,.25)))*S.fling*(p.id==='bru'?.95:1);
 G.metro=G.t-G.lastSwap<1.2?Math.min(5,G.metro+1):0;G.lastSwap=G.t;G.turns=0;G.turn=0;G.swingKills=0;
 f.vx=f.vy=0;G.pi=f.i;G.plantT=G.t;p.vx=vx/n*sp;p.vy=vy/n*sp;p.hop=.28;p.bounce=0;G.flingT=.35;
 slam(f,v,{held:S.f.cooker?G.t-p.freeT||0:0});f.freeT=G.t;p.freeT=G.t;p.plantedFor=held;
 if(S.f.cooker)f._=0;
 if(S.f.foot&&G.foot<=0){G.inv=Math.max(G.inv,.45);G.foot=3;ev('foot',{h:f})}
 ev('swap',{f:p,p:f,v:sp})};
G.letLoose=()=>{if(G.loose||G.slack<.25||G.state!=='play')return;const f=free(),p=planted();G.loose=true;const v=Math.max(15,hyp(f.vx,f.vy)),I=G.in,m=hyp(I.x,I.y);let dx=m>.25?I.x/m:f.vx/(hyp(f.vx,f.vy)||1),dy=m>.25?I.y/m:f.vy/(hyp(f.vx,f.vy)||1);
 // throw the pair so it spins like a bola: both travel, with opposite sideways kicks
 const ax=f.x-p.x,ay=f.y-p.y,d=hyp(ax,ay)||1,s=(ax*f.vy-ay*f.vx)>=0?1:-1,tx=-ay/d*s*9,ty=ax/d*s*9;
 p.vx=dx*v-tx;p.vy=dy*v-ty;f.vx=dx*v+tx;f.vy=dy*v+ty;p.hop=f.hop=.25;G.inv=Math.max(G.inv,.3);ev('loose',{})};
G.endLoose=()=>{if(!G.loose)return;G.loose=false;const a=H[0],b=H[1],vx=a.vx+b.vx,vy=a.vy+b.vy;let back=(a.x*vx+a.y*vy)<(b.x*vx+b.y*vy)?a:b;if(!land(back))back=H[1-back.i];if(!land(back)){fallIn(back);return}
 const v=hyp(back.vx,back.vy);G.pi=back.i;G.plantT=G.t;back.vx=back.vy=0;slam(back,v,{dive:S.f.dive&&back.id==='bru'});ev('swap',{f:free(),p:back,v});free().freeT=G.t};
function fallIn(h){hit(1,h.x,h.y,h,true);const q=H[1-h.i];let t=inPit(q.x,q.y)?null:q;let x=t?q.x:0,y=t?q.y:R.h/2-2;G.pi=q.i;q.x=x;q.y=y;q.vx=q.vy=0;h.x=x+.9;h.y=y;h.vx=h.vy=0;resetChain();G.plantT=G.t;ev('fell',{h})}
function resetChain(){for(let i=0;i<N;i++){const f=(i+1)/(N+1),c=G.chain[i];c.x=c.ox=H[0].x+(H[1].x-H[0].x)*f;c.y=c.oy=H[0].y+(H[1].y-H[0].y)*f}}

function hit(n,x,y,h,sure){ // the pair gets hurt
 if(G.state!=='play')return;if(G.inv>0&&!sure)return;if(R.clear&&!sure)return;
 if(S.f.cosy&&G.cosy<=0&&run.pair.includes('nan')){G.cosy=10;G.inv=.8;ev('cosy',{h});return}
 if(rnd()<S.dodge){G.inv=.6;ev('dodge',{h});return}
 if(run.year>=8&&run.wing===3)n*=2;
 run.hp-=n;R.hitless=false;run.hits++;G.inv=1.35;run.style=Math.max(0,run.style-35);style(0);if(S.f.shine)G.shine=7;ev('ouch',{h,n});
 for(const e of R.en)if(alive(e)&&!e.d.boss&&!e.d.prop){const d=hyp(e.x-h.x,e.y-h.y);if(d<2.6){e.vx+=(e.x-h.x)/(d||1)*9/e.m;e.vy+=(e.y-h.y)/(d||1)*9/e.m;e.cd=Math.max(e.cd,.9);if(e.st==='wind')e.st='walk'}}
 if(run.hp<=0){if(S.f.card&&!run.carded){run.carded=1;run.hp=Math.min(3,run.max);G.inv=2.5;wave(h.x,h.y,6,60,20,'slam');ev('card',{h});return}run.hp=0;G.state='dead';G.tl=0;ev('dead',{by:G.killer||''})}}

/* ---------- step ---------- */
G.in={x:0,y:0,press:false,down:false};
G.step=dt=>{if(!R)return;G.t+=dt;R.t+=dt;G.tl+=dt;if(G.state==='dead'||G.state==='won')return world(dt*.35);
 run.time+=dt;const I=G.in;
 if(I.press){I.press=false;if(!G.loose)G.swap();G.hold=0;G.heldDown=true}
 if(I.down&&G.heldDown){G.hold+=dt;if(G.hold>.19&&!G.loose&&G.slack>.3){G.letLoose();G.heldDown='l'}}
 if(!I.down&&G.heldDown){if(G.loose)G.endLoose();G.heldDown=false}
 if(S.f.jitter&&!G.loose&&G.t-G.plantT>2.5&&!R.clear&&hyp(I.x,I.y)>.2)G.swap();
 if(G.loose){G.slack-=dt/1.15;if(G.slack<=0){G.slack=0;G.endLoose();G.heldDown=false}}else G.slack=Math.min(S.slackMax,G.slack+dt*.13*S.slackGain);
 for(const k of['inv','shine','foot','cosy','snapT','flingT'])if(G[k]>0)G[k]-=dt;
 run.style=Math.max(0,run.style-dt*(R.clear?0:3.2+run.rank*1.1));let r=0;RANKS.forEach((q,i)=>{if(run.style>=q[1])r=i});if(r<run.rank&&run.style<RANKS[run.rank][1]-6)run.rank=r;
 for(const p of G.pend)p.t-=dt;const due=G.pend.filter(p=>p.t<=0);if(due.length){G.pend=G.pend.filter(p=>p.t>0);due.forEach(p=>p.f())}
 world(dt)};
function world(dt){heroes(dt);foes(dt);stuff(dt);if(G.state==='play')director(dt)}

function heroes(dt){const I=G.in,m=Math.min(1,hyp(I.x,I.y)),L=G.L;
 // how fast the player is circling: a steady circle always means 'keep whirling that way', however fast the thumb goes
 if(m>.3){const a=Math.atan2(I.y,I.x);if(G.la!==undefined){G.sa=(G.sa||0)+angd(a,G.la);}G.la=a}else{G.la=undefined;G.sa=0}
 {const k=Math.min(1,dt*9);G.spin=(G.spin||0)+((G.sa||0)/dt-(G.spin||0))*k;G.sa=0}
 const movers=G.loose?H:[free()],pl=planted();
 for(const h of movers){
  const slip=inPool(h.x,h.y);
  if(G.loose){h.vx+=I.x*38*dt;h.vy+=I.y*38*dt}
  else if(m>.12){const a=Math.atan2(I.y,I.x),tx=pl.x+Math.cos(a)*L*1.08,ty=pl.y+Math.sin(a)*L*1.08;let dx=tx-h.x,dy=ty-h.y,d=hyp(dx,dy)||1;
   const ca=h.c.acc*82*S.speed*(.45+.55*m)*(G.flingT>0?.45:1);
   // help the swing along the arc when the chain is tight
   const rx=h.x-pl.x,ry=h.y-pl.y,rl=hyp(rx,ry)||1,W=G.spin||0;if(Math.abs(W)>2.6){const s=Math.sign(W),o=rl<L*.96?.6:.12;dx=-ry/rl*s+rx/rl*o;dy=rx/rl*s+ry/rl*o;d=1}else if(rl>L*.8){const g=angd(a,Math.atan2(ry,rx)),s=cl(g*2.2,-1,1);dx=dx/d*.45+(-ry/rl)*s*.8;dy=dy/d*.45+(rx/rl)*s*.8;d=1;if(Math.abs(g)<.35){const vt=(-ry*h.vx+rx*h.vy)/rl,k=Math.min(1,dt*5*(1-Math.abs(g)/.35));h.vx-=-ry/rl*vt*k;h.vy-=rx/rl*vt*k}}
   else{const k=Math.min(1,d/1.2);dx=dx/d*k;dy=dy/d*k;d=1}
   h.vx+=dx*ca*dt;h.vy+=dy*ca*dt}
  const dr=G.loose?.25:m>.12?.75:slip?.35:1.5;h.vx-=h.vx*dr*dt;h.vy-=h.vy*dr*dt;
  const mx=25*S.speed*(G.loose?1.15:1),v=hyp(h.vx,h.vy);if(v>mx){const q=1-Math.min(1,dt*7)*(1-mx/v);h.vx*=q;h.vy*=q}
  h.x+=h.vx*dt;h.y+=h.vy*dt;if(h.hop>0)h.hop-=dt;
  edge(h,dt)}
 chain(dt);
 const f=free();
 // snagged on a pillar while pulling elsewhere: let the chain slip free
 if(G.ghost>0)G.ghost-=dt;if(!G.loose&&m>.3&&Math.abs(angd(Math.atan2(I.y,I.x),Math.atan2(f.y-pl.y,f.x-pl.x)))>.6){if(!G.trap||hyp(f.x-G.trap.x,f.y-G.trap.y)>1.5||G.trap.i!==f.i)G.trap={x:f.x,y:f.y,i:f.i,t:0};else if((G.trap.t+=dt)>1){G.ghost=.5;G.trap=null}}else G.trap=null;
 if(!G.loose){const a=Math.atan2(f.y-pl.y,f.x-pl.x),d=angd(a,G.lastA);G.lastA=a;if(hyp(f.vx,f.vy)>7&&!R.clear){if(G.turn*d<0)G.turn*=.9;G.turn+=d;if(Math.abs(G.turn)>=TAU){G.turn=0;G.turns++;ev('turn',{n:G.turns,p:pl});style(2);if(S.f.storm){ev('storm',{x:pl.x,y:pl.y});for(const e of R.en)if(alive(e)&&!e.d.boss){const q=hyp(e.x-pl.x,e.y-pl.y);if(q<9&&q>2){e.vx-=(e.x-pl.x)/q*9/e.m;e.vy-=(e.y-pl.y)/q*9/e.m}}}}}}
 for(const h of movers){const v=hyp(h.vx,h.vy);if(v>1.5)h.face=Math.atan2(h.vy,h.vx);swinging(h,v,dt)}
 if(G.turns&&!G.loose&&hyp(f.vx,f.vy)<4)G.turns=0}
function edge(h){const w=R.w/2-h.r,q=R.h/2-h.r,j=h.id==='jel';let b=0,nx=0,ny=0;
 const e=j?1.02:S.f.rebound?.9:.42;
 if(h.x>w){h.x=w;if(h.vx>0){b=h.vx;h.vx*=-e;nx=-1}}if(h.x<-w){h.x=-w;if(h.vx<0){b=-h.vx;h.vx*=-e;nx=1}}
 if(h.y>q){h.y=q;if(h.vy>0){b=h.vy;h.vy*=-e;ny=-1}}if(h.y<-q){for(const d of R.doors)if(Math.abs(h.x-d.x)<1.15&&G.state==='play'&&G.tl>.1){G.state='leave';G.tl=0;ev('door',{d,h});return}h.y=-q;if(h.vy<0){b=-h.vy;h.vy*=-e;ny=1}}
 if(!(G.ghost>0))for(const p of R.pillars){const dx=h.x-p.x,dy=h.y-p.y,d=hyp(dx,dy),r=p.r+h.r;if(d<r&&d>0){const ux=dx/d,uy=dy/d;h.x=p.x+ux*r;h.y=p.y+uy*r;const vn=h.vx*ux+h.vy*uy;if(vn<0){const c=p.bump?1.25:e;h.vx-=(1+c)*vn*ux;h.vy-=(1+c)*vn*uy;b=-vn;nx=ux;ny=uy;if(p.bump){const o=h.vx*ux+h.vy*uy;if(o<7){h.vx+=ux*(7-o);h.vy+=uy*(7-o)}p.hit=.25;ev('bump',{x:p.x,y:p.y})}}}}
 if(R.cage&&hyp(h.x-R.cage.x,h.y-R.cage.y)<1+h.r&&hyp(h.vx,h.vy)>7&&h.hitT<=0){h.hitT=.3;R.cage.hp--;ev('cage',{c:R.cage});const dx=h.x-R.cage.x,dy=h.y-R.cage.y,d=hyp(dx,dy)||1;h.vx=dx/d*9;h.vy=dy/d*9;if(R.cage.hp<=0){run.freed.push(R.cage.who);ev('freed',{who:R.cage.who,x:R.cage.x,y:R.cage.y});R.cage=null}}
 if(b>6.5){ev('wallb',{x:h.x,y:h.y,v:b,h});if(S.f.rebound)G.rebound=1;
  if(S.f.rebound||j){const k=Math.min(1.12,26/Math.max(1,hyp(h.vx,h.vy)));if(k>1){h.vx*=k;h.vy*=k}}
  const J=run.pair.includes('jel');if(j){h.bounce=Math.min(5,h.bounce+1);if(S.f.split&&R.shots.filter(s=>s.k==='jelly').length<8)R.shots.push({x:h.x+nx*.4,y:h.y+ny*.4,vx:nx*9+rnd(-6,6),vy:ny*9+rnd(-6,6),r:.28,fr:1,k:'jelly',t:3,d:9,bn:1,hitl:[]})}
  if(J&&h.wallT!==(G.t*6|0)){h.wallT=G.t*6|0;if(S.duo==='zapjel')zapNear(h.x,h.y,2,13,6.5);if(S.duo==='cacjel')needles(h.x,h.y,6);if(S.duo==='nanjel')bomb(h.x+nx*.5,h.y+ny*.5,1.4)}}}
function chain(dt){const a=H[0],b=H[1],c=G.chain,L=G.L,seg=L/(N+1);
 for(const n of c){const vx=(n.x-n.ox)*.985,vy=(n.y-n.oy)*.985;n.ox=n.x;n.oy=n.y;n.x+=cl(vx,-.3,.3);n.y+=cl(vy,-.3,.3);n.c=0}
 for(let it=0;it<9;it++){let px=a;for(let i=0;i<=N;i++){const q=i<N?c[i]:b,dx=q.x-px.x,dy=q.y-px.y,d=hyp(dx,dy);if(d>seg){const k=(d-seg)/d,wa=i===0?0:1,wb=i===N?0:1,s=wa+wb;if(s){px.x+=dx*k*wa/s;px.y+=dy*k*wa/s;if(wb){q.x-=dx*k*wb/s;q.y-=dy*k*wb/s}}}px=q}
  if(it%3===2&&!(G.ghost>0))for(const n of c)for(const p of R.pillars){const dx=n.x-p.x,dy=n.y-p.y,d=hyp(dx,dy);if(d<p.r+.08&&d>0){n.x=p.x+dx/d*(p.r+.08);n.y=p.y+dy/d*(p.r+.08);n.c=p}}}
 // limits for whoever is moving, measured from the nearest pillar the chain is bent round
 const was=G.taut;G.taut=false;
 if(G.loose){const dx=b.x-a.x,dy=b.y-a.y,d=hyp(dx,dy);if(d>L){const ux=dx/d,uy=dy/d,w=a.m+b.m,k=d-L;a.x+=ux*k*b.m/w;a.y+=uy*k*b.m/w;b.x-=ux*k*a.m/w;b.y-=uy*k*a.m/w;const rv=(b.vx-a.vx)*ux+(b.vy-a.vy)*uy;if(rv>0){a.vx+=ux*rv*b.m/w;a.vy+=uy*rv*b.m/w;b.vx-=ux*rv*a.m/w;b.vy-=uy*rv*a.m/w}G.taut=true}}
 else{const f=free(),p=planted();let ax=p.x,ay=p.y,lim=L;const from=f===b;for(let k=0;k<N;k++){const i=from?N-1-k:k;if(c[i].c){const direct=hyp(f.x-p.x,f.y-p.y),u=c[i].c;
    // only counts as wrapped if the pillar really sits between them
    const t=cl(((u.x-p.x)*(f.x-p.x)+(u.y-p.y)*(f.y-p.y))/(direct*direct||1),0,1),dd=hyp(p.x+(f.x-p.x)*t-u.x,p.y+(f.y-p.y)*t-u.y);if(dd<u.r+.05&&t>0&&t<1){ax=c[i].x;ay=c[i].y;lim=Math.max(1.1,(k+1)*seg)}break}}
  const dx=f.x-ax,dy=f.y-ay,d=hyp(dx,dy);if(d>lim){const ux=dx/d,uy=dy/d,k=d-lim;f.x-=ux*Math.min(k,.5);f.y-=uy*Math.min(k,.5);const vn=f.vx*ux+f.vy*uy;if(vn>0){f.vx-=ux*vn;f.vy-=uy*vn;G.taut=true;if(!was&&vn>9&&G.snapT<=0){G.snapT=.5;ev('snap',{v:vn,x:f.x,y:f.y});if(S.f.fork&&vn>11){wave(f.x,f.y,2.6,16,10,'chain');wave(p.x,p.y,2.6,16,10,'chain')}}}}}
 // the chain against people
 const pts=[a,...c,b];let squeeze=G.taut;
 for(const e of R.en)if(alive(e)&&e.st!=='intro'&&e.st!=='hole'){if(e.cc>0)e.cc-=dt;let bd=9,bi=0,bt=0,bx=0,by=0;for(let i=0;i<pts.length-1;i++){const p=pts[i],q=pts[i+1],dx=q.x-p.x,dy=q.y-p.y,l=dx*dx+dy*dy||1e-6,t=cl(((e.x-p.x)*dx+(e.y-p.y)*dy)/l,0,1),x=p.x+dx*t,y=p.y+dy*t,d=hyp(e.x-x,e.y-y);if(d<bd){bd=d;bi=i;bt=t;bx=x;by=y}}
  if(e.st==='fly'&&e.h>.9)continue;
  if(bd<e.r+.1){const i=cl(bi-1+(bt>.5?1:0),0,N-1),n=c[i],nvx=(n.x-n.ox)/dt,nvy=(n.y-n.oy)/dt;let ux=(e.x-bx)/(bd||1),uy=(e.y-by)/(bd||1);const v=nvx*ux+nvy*uy,pen=e.r+.1-bd;
   if(e.k==='bulk'&&e.st==='charge'){e.vx=e.vy=0;feat('trip');hurt(e,70,'chain',0,0,0);if(alive(e)){stunBoss(e,3.4,'Tripped');ev('trip',{e})}continue}
   const heavy=e.d.boss?0:.6;e.x+=ux*pen*heavy;e.y+=uy*pen*heavy;n.x-=ux*pen*(1-heavy)*.8;n.y-=uy*pen*(1-heavy)*.8;
   if(v>5.5&&e.cc<=0){e.cc=.3;const tw=G.loose&&S.f.twin?3:1,sp=cl(v,0,24);hurt(e,9*(sp/14)*tw,'chain',ux,uy,4+sp*.42);if(S.chainShock){zapTo(bx,by,e,7*S.chainShock)}style(1)}
   else if(S.f.slip&&!e.d.prop){e.slow=.25;if(squeeze&&e.cc<=0){e.cc=.35;hurt(e,9,'chain',0,0,0)}}}}
 if(S.f.third){const n=c[N>>1],vx=(n.x-n.ox)/dt,vy=(n.y-n.oy)/dt,v=hyp(vx,vy);for(const e of R.en)if(alive(e)&&!(e.tw>G.t)&&hyp(e.x-n.x,e.y-n.y)<e.r+.5&&v>3.5){e.tw=G.t+.35;const d=hyp(e.x-n.x,e.y-n.y)||1;hurt(e,13+v*.9,'chain',(e.x-n.x)/d,(e.y-n.y)/d,11)}}}
function swinging(h,v,dt){const id=h.id;if(h.hitT>0)h.hitT-=dt;
 if(v>6&&!R.clear){
  if(id==='wik'||S.f.both&&run.pair.includes('wik')){h.trail-=v*dt;if(h.trail<=0){h.trail=.75;fire(h.x,h.y,id==='wik'?.62:.45,1.9)}}
  if(id==='zap'){h.charge=Math.min(100,h.charge+v*dt*2.1*S.charge)}
  if(id==='nan'){h.bombT-=dt;if(h.bombT<=0&&!inPit(h.x,h.y)){h.bombT=1.25;bomb(h.x,h.y);if(S.f.knit)bomb(h.x+rnd(-1,1),h.y+rnd(-1,1))}}}
 if(v>6)for(const e of R.en){if(!alive(e)||e.st==='intro'||e.hc>G.t||e.h>1.4)continue;const dx=e.x-h.x,dy=e.y-h.y,d=hyp(dx,dy);if(d<e.r+h.r+.08){const nx=dx/(d||1),ny=dy/(d||1),vn=h.vx*nx+h.vy*ny;if(vn<2.5)continue;
   e.hc=G.t+.28;let dm=20*Math.pow(v/17,1.25)*(id==='bru'?1.2:1);if(h.bounce)dm*=1+h.bounce*(S.f.wob?.4:.2);if(G.rebound){dm*=1.5;G.rebound=0}if(G.loose)dm*=1.25;
   const hv=h.vx/v,hy=h.vy/v;hurt(e,dm,'swing',nx*.6+hv*.4,ny*.6+hy*.4,8+v*.55*Math.sqrt(h.m));G.slack=Math.min(S.slackMax,G.slack+.07*S.slackGain);
   if(S.f.absorb&&id==='jel'&&!e.d.prop&&++run.absorb%45===0)G.heal(1);
   if(id==='fin'&&!e.d.prop&&rnd()<(S.f.sleight?.5:.25))coin(e.x,e.y,1);
   if(id==='cac')stick(e,2);if(S.hitNeedle)stick(e,S.hitNeedle);
   if(S.ignite&&rnd()<S.ignite||S.f.over&&v>21)ignite(e);
   if(id==='zap'&&h.charge>25){zapNear(h.x,h.y,1,9,4,e)}
   const keep=cl((id==='bru'?.97:.8)+S.plough*.5-(e.m>2?.2:0)-(e.d.boss?.35:0),.2,1);const j=(1-keep)*vn;h.vx-=nx*j*1.4;h.vy-=ny*j*1.4;
   if(e.d.boss&&alive(e)){h.vx-=nx*vn*.9;h.vy-=ny*vn*.9;h.x=e.x-nx*(e.r+h.r+.1);h.y=e.y-ny*(e.r+h.r+.1)}}}
 if(v>6.5)for(const s of R.shots)if(!s.fr&&!s.dead&&!s.lob&&hyp(s.x-h.x,s.y-h.y)<h.r+s.r+.25){bat(s,h,v)}
 if(R.gift&&hyp(R.gift.x-h.x,R.gift.y-h.y)<1+h.r&&R.gift.t>.5){const g=R.gift;R.gift=null;ev('gift',{g})}}
function bat(s,h,v){s.fr=1;s.hitl=[];let t=null,bd=14;for(const e of R.en)if(alive(e)&&!e.d.prop){const d=hyp(e.x-s.x,e.y-s.y),a=Math.abs(angd(Math.atan2(e.y-s.y,e.x-s.x),Math.atan2(h.vy,h.vx)));const q=d+a*4;if(q<bd){bd=q;t=e}}
 const a=t?Math.atan2(t.y-s.y,t.x-s.x):Math.atan2(h.vy,h.vx),sp=24;s.vx=Math.cos(a)*sp;s.vy=Math.sin(a)*sp;s.t=1.6;s.d=(s.big?60:26)*(S.f.ret?3:1);s.pier=S.f.ret;s.home=null;ev('bat',{x:s.x,y:s.y});style(5)}

/* ---------- guards ---------- */
function near(e){let a=H[0],b=H[1],da=hyp(a.x-e.x,a.y-e.y),db=hyp(b.x-e.x,b.y-e.y);if(!G.loose){if(G.pi===0)da-=1.2;else db-=1.2}return da<db?a:b}
function foes(dt){const sp=(run.year>=3?1.12:1)*(1+run.wing*.07);
 for(const e of R.en){if(e.st==='gone')continue;if(e.flash>0)e.flash-=dt;
  if(e.dead){e.tm-=dt;if(e.tm<=0){e.st='gone';ev('poof',{e});continue}}
  if(e.burn>0&&!e.dead){e.burn-=dt;e.bt-=dt;if(e.bt<=0){e.bt=.4;hurt(e,3.6*(e.d.boss?2:1),'fire',0,0,0,{quiet:0});if(!alive(e))continue}}
  if(e.st==='fly'||e.dead){fly(e,dt);continue}
  if(e.st==='hole'){e.tm-=dt;if(e.tm<=0)e.st='gone';continue}
  if(e.stun>0){e.stun-=dt;if(e.stun<=0&&e.d.boss)e.st='walk',e.cd=.7}
  if(e.slow>0)e.slow-=dt;
  if(e.held>0){e.held-=dt;e.vx=e.vy=0;e.hk=(e.hk||0)-dt;if(e.hk<=0){e.hk=.4;if(S.f.squeeze)hurt(e,7,'slam',0,0,0);if(S.duo==='finzap'){const b=e.holdBy||e;zapTo(b.x,b.y,e,6)}if(S.duo==='fincac')stick(e,1),hurt(e,3,'needle',0,0,0)}continue}
  const vk=hyp(e.vx,e.vy);
  if(e.d.prop){const fr=3;e.vx-=e.vx*fr*dt;e.vy-=e.vy*fr*dt;e.x+=e.vx*dt;e.y+=e.vy*dt;walls(e);continue}
  if(e.d.boss)BOSS[e.d.ai](e,dt*sp);else if(!e.stun)think(e,dt*sp);else{e.vx*=1-4*dt;e.vy*=1-4*dt}
  if(!alive(e))continue;
  const k=e.slow>0?.5:1;e.x+=e.vx*dt*k;e.y+=e.vy*dt*k;walls(e);
  // stand apart from each other and from the pair
  for(const o of R.en)if(o!==e&&alive(o)&&o.st!=='fly'&&o.st!=='hole'){const dx=e.x-o.x,dy=e.y-o.y,d=hyp(dx,dy),q=e.r+o.r;if(d<q&&d>0){const p=(q-d)/d*.5*(o.m/(e.m+o.m))*2;e.x+=dx*p*.5;e.y+=dy*p*.5}}
  for(const h of H){const dx=e.x-h.x,dy=e.y-h.y,d=hyp(dx,dy),q=e.r+h.r;if(d<q&&d>0&&hyp(h.vx,h.vy)<6&&!e.d.boss){const p=(q-d)/d;e.x+=dx*p;e.y+=dy*p}}
 }
 R.en=R.en.filter(e=>e.st!=='gone')}
function walls(e){const w=R.w/2-e.r,q=R.h/2-e.r;e.x=cl(e.x,-w,w);e.y=cl(e.y,-q,q);for(const p of R.pillars){const dx=e.x-p.x,dy=e.y-p.y,d=hyp(dx,dy),r=p.r+e.r;if(d<r&&d>0){e.x=p.x+dx/d*r;e.y=p.y+dy/d*r}}
 if(!e.d.boss){const p=inPit(e.x,e.y,.1);if(p){if(inPit(e.x,e.y,-.35)&&(e.d.prop||hyp(e.vx,e.vy)>e.d.sp*1.6)){drop(e);return}const dx=p.w/2+.1-Math.abs(e.x-p.x),dy=p.h/2+.1-Math.abs(e.y-p.y);if(dx<dy)e.x+=Math.sign(e.x-p.x||1)*dx;else e.y+=Math.sign(e.y-p.y||1)*dy}}}
function drop(e){if(e.d.prop){e.dead=true;e.st='gone';ev('fall',{e});return}if(!e.dead)die(e,'pit');e.dead=false;e.st='hole';e.tm=.5;ev('fall',{e})}
function fly(e,dt){e.air+=dt;e.vh-=24*dt;e.h+=e.vh*dt;if(e.h<0){e.h=0;if(e.vh<-3){e.vh*=-.4}else e.vh=0}
 const fr=inPool(e.x,e.y)?.6:e.h>.1?1:2.8;e.vx-=e.vx*fr*dt;e.vy-=e.vy*fr*dt;e.x+=e.vx*dt;e.y+=e.vy*dt;const v=hyp(e.vx,e.vy);
 const w=R.w/2-e.r,q=R.h/2-e.r;let vn=0,nx=0,ny=0;if(e.x>w){e.x=w;vn=e.vx;nx=-1;e.vx*=-.5}else if(e.x<-w){e.x=-w;vn=-e.vx;nx=1;e.vx*=-.5}if(e.y>q){e.y=q;if(e.vy>vn)vn=e.vy,ny=-1,nx=0;e.vy*=-.5}else if(e.y<-q){e.y=-q;if(-e.vy>vn)vn=-e.vy,ny=1,nx=0;e.vy*=-.5}
 for(const p of R.pillars){const dx=e.x-p.x,dy=e.y-p.y,d=hyp(dx,dy),r=p.r+e.r;if(d<r&&d>0){const ux=dx/d,uy=dy/d,n=-(e.vx*ux+e.vy*uy);e.x=p.x+ux*r;e.y=p.y+uy*r;if(n>0){e.vx+=ux*n*(p.bump?2.3:1.5);e.vy+=uy*n*(p.bump?2.3:1.5);if(n>vn)vn=n,nx=ux,ny=uy;if(p.bump)p.hit=.25}}}
 if(vn>6.5){ev('thud',{e,x:e.x-nx*e.r,y:e.y-ny*e.r,v:vn,nx,ny});if(!e.dead){hurt(e,13*Math.pow(vn/12,1.2),'wall',nx,ny,0);if(alive(e))style(2)}}
 if(v>6)for(const o of R.en)if(o!==e&&alive(o)&&o.st!=='hole'&&o.st!=='intro'&&!(o.bw>G.t)){const dx=o.x-e.x,dy=o.y-e.y,d=hyp(dx,dy);if(d<o.r+e.r&&Math.abs(o.h-e.h)<1.3){o.bw=G.t+.35;const ux=dx/(d||1),uy=dy/(d||1),n=Math.max(4,e.vx*ux+e.vy*uy),dm=13*Math.pow(v/13,1.1)*Math.sqrt(e.m)*(S.f.domino?1+.3*Math.min(6,e.dom):1);hurt(o,dm,'bowl',ux,uy,5+n*.6*Math.sqrt(e.m));o.dom=e.dom+1;ev('bowl',{x:e.x+ux*e.r,y:e.y+uy*e.r});if(!e.dead)hurt(e,dm*.5,'bowl',0,0,0);const kp=S.f.domino?1:.65;e.vx*=kp;e.vy*=kp}}
 if(e.h<.25&&inPit(e.x,e.y,-.2)){if(e.dead){e.st='gone'}else drop(e);return}
 if(!e.dead&&v<3.4&&e.h<=0.01){e.st='walk';e.stun=Math.max(e.stun,.5);e.cd=Math.max(e.cd,.7)}}
function shot(e,a,v,o={}){R.shots.push({x:e.x+Math.cos(a)*(e.r+.2),y:e.y+Math.sin(a)*(e.r+.2),vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:.24,k:'note',t:5,fr:0,by:e.d.n,...o})}
function go(e,tx,ty,v,dt){const dx=tx-e.x,dy=ty-e.y,d=hyp(dx,dy)||1;let ux=dx/d,uy=dy/d;for(const p of R.pits){const px=e.x+ux*1.3,py=e.y+uy*1.3;if(Math.abs(px-p.x)<p.w/2+.5&&Math.abs(py-p.y)<p.h/2+.5){const s=((e.x-p.x)*uy-(e.y-p.y)*ux)>0?1:-1;[ux,uy]=[uy*s,-ux*s];break}}
 for(const p of R.pillars){const px=p.x-e.x,py=p.y-e.y,q=hyp(px,py);if(q<p.r+e.r+.8&&px*ux+py*uy>0){const s=(px*uy-py*ux)>0?1:-1;ux+=-py/q*s*-1.1;uy+=px/q*s*-1.1}}
 const k=Math.min(1,dt*7);e.vx+=(ux*v-e.vx)*k;e.vy+=(uy*v-e.vy)*k;turnTo(e,Math.atan2(dy,dx),dt*5)}
function turnTo(e,a,k){e.face+=angd(a,e.face)*Math.min(1,k)}
const still=(e,dt)=>{const k=Math.min(1,dt*9);e.vx-=e.vx*k;e.vy-=e.vy*k};
function think(e,dt){const d=e.d,h=near(e),dx=h.x-e.x,dy=h.y-e.y,ds=hyp(dx,dy)||1,a=Math.atan2(dy,dx);e.tm-=dt;e.cd-=dt;
 const los=1;
 if(e.st==='walk'){
  if(d.ai==='nurse'){const pal=R.en.filter(o=>o!==e&&alive(o)&&!o.d.prop&&o.k!=='nurse').sort((p,q)=>p.hp/p.mhp-q.hp/q.mhp)[0];if(pal){e.pal=pal;if(hyp(pal.x-e.x,pal.y-e.y)>3)go(e,pal.x,pal.y,d.sp,dt);else go(e,e.x-dx,e.y-dy,d.sp*.7,dt);if(e.cd<=0){e.cd=.5;pal.hp=Math.min(pal.mhp,pal.hp+pal.mhp*.05);ev('healy',{a:e,b:pal})}}else{e.pal=null;go(e,e.x-dx,e.y-dy,d.sp,dt);if(ds<1.8&&e.cd<=0){e.st='wind';e.tm=.6;e.atk='lunge'}}return}
  if(d.ai==='ranged'){const want=d.rng*.72;if(ds>want+1)go(e,h.x,h.y,d.sp,dt);else if(ds<want-1.4)go(e,e.x-dx,e.y-dy,d.sp,dt),e.face=a;else{go(e,e.x-dy*(e.seed>50?1:-1),e.y+dx*(e.seed>50?1:-1),d.sp*.5,dt);e.face=a}if(e.cd<=0&&ds<d.rng+2){e.st='wind';e.tm=d.wind;e.aim=a;e.tx=h.x;e.ty=h.y}return}
  if(d.ai==='hound'){const o=e.seed+G.t*.9;if(ds>d.rng)go(e,h.x,h.y,d.sp*1.1,dt);else go(e,h.x+Math.cos(o)*4,h.y+Math.sin(o)*4,d.sp,dt);if(e.cd<=0&&ds<d.rng+1){e.st='wind';e.tm=d.wind;e.aim=a}return}
  // melee: spread around the target rather than queueing
  const o=e.seed,wx=h.x+Math.cos(o)*Math.min(1.5,ds*.25),wy=h.y+Math.sin(o)*Math.min(1.5,ds*.25);if(ds>d.rng*e.r/d.r*.9)go(e,wx,wy,d.sp*(e.el?1.1:1),dt);else still(e,dt),turnTo(e,a,dt*6);
  if(ds<d.rng+h.r+(e.el?.4:0)&&e.cd<=0){e.st='wind';e.tm=d.wind;e.aim=a}
  return}
 if(e.st==='wind'){still(e,dt);const k=d.atk==='snipe'?2.2:2.6;if(e.tm>.22)turnTo(e,a,dt*k*2);e.aim=e.face;if(d.atk==='snipe'){e.beam=1}
  if(e.tm<=0){G.killer=d.n;const A=e.atk||d.atk;e.beam=0;
   if(A==='lunge'){e.st='lunge';e.tm=.2;e.vx=Math.cos(e.aim)*10;e.vy=Math.sin(e.aim)*10;e.did=0;ev('swipe',{e})}
   else if(A==='dash'){e.st='lunge';e.tm=.42;e.vx=Math.cos(e.aim)*15;e.vy=Math.sin(e.aim)*15;e.did=0;ev('bark',{e})}
   else if(A==='shot'){for(const o of e.el?[-.25,0,.25]:[0])shot(e,e.aim+o,7.5);ev('toot',{e});done(e,2.2)}
   else if(A==='pan'){shot(e,e.aim,12,{k:'pan',back:e,r:.36,t:2.6,bt:.62});ev('toot',{e,pan:1});done(e,2.9)}
   else if(A==='lob'){lob(e.x,e.y,h.x+h.vx*.25,h.y+h.vy*.25,e.d.n);ev('toot',{e,pan:1});done(e,3.2)}
   else if(A==='snipe'){shot(e,e.aim,34,{k:'bullet',r:.2,t:1});ev('bang',{e});done(e,3)}
   else if(A==='pound'){ev('pound',{x:e.x,y:e.y,r:3});for(const q of H)if(hyp(q.x-e.x,q.y-e.y)<3&&!(q===free()&&q.hop>0))hit(1,q.x,q.y,q);done(e,2)}}
  return}
 if(e.st==='lunge'){for(const q of H)if(!e.did&&hyp(q.x-e.x,q.y-e.y)<e.r+q.r+.22){ // a fast swinger wins the clash
   if(q!==planted()&&hyp(q.vx,q.vy)>9)continue;e.did=1;hit(1,e.x,e.y,q)}
  if(e.tm<=0)done(e,d.ai==='hound'?1.9:1.25)}}
function done(e,cd){e.st='walk';e.cd=cd*rnd(.8,1.25)*(e.el?.7:1)}
function lob(x,y,tx,ty,by,o={}){R.shots.push({x,y,x0:x,y0:y,tx,ty,lob:1,t:1.15,m:1.15,k:'can',r:.3,fr:0,by,br:1.7,...o})}

/* ---------- bosses ---------- */
const ring=(x,y,r,t,o)=>R.fx.push({k:'warn',x,y,r,t,m:t,...o});
const BOSS={
 bulk(e,dt){const h=near(e),dx=h.x-e.x,dy=h.y-e.y,a=Math.atan2(dy,dx),ds=hyp(dx,dy);e.tm-=dt;e.cd-=dt;const ph=e.hp<e.mhp*.5;
  if(e.st==='intro'){if(e.tm<=0)e.st='walk',e.cd=1;return}
  if(e.st==='stun'){still(e,dt);if(e.tm<=0)e.st='walk',e.cd=.6;return}
  if(e.st==='walk'){go(e,h.x,h.y,ph?2.6:2,dt);if(e.cd<=0){if(ds<3&&rnd()<.5){e.st='poundw';e.tm=.85}else{e.st='aim';e.tm=ph?.75:1;e.n=ph?2:1}if(ph&&rnd()<.35&&R.en.filter(o=>!o.d.prop).length<5){mark('screw');mark('runt');mark('runt');ev('call',{e})}}return}
  if(e.st==='aim'){still(e,dt);if(e.tm>.25)turnTo(e,a,dt*9);if(e.tm<=0){e.st='charge';e.tm=1.6;e.vx=Math.cos(e.face)*(ph?18:15.5);e.vy=Math.sin(e.face)*(ph?18:15.5);e.did=0;ev('charge',{e})}return}
  if(e.st==='poundw'){still(e,dt);if(e.tm<=0){G.killer=e.d.n;ev('pound',{x:e.x,y:e.y,r:3.6});for(const q of H)if(hyp(q.x-e.x,q.y-e.y)<3.6&&q.hop<=0)hit(1,e.x,e.y,q);e.st='walk';e.cd=1.2}return}
  if(e.st==='charge'){G.killer=e.d.n;const w=R.w/2-e.r-.05,q=R.h/2-e.r-.05;for(const t of H)if(!e.did&&hyp(t.x-e.x,t.y-e.y)<e.r+t.r+.1){e.did=1;hit(1,e.x,e.y,t)}
   for(const o of R.en)if(o!==e&&alive(o)&&hyp(o.x-e.x,o.y-e.y)<e.r+o.r+.1){const l=hyp(o.x-e.x,o.y-e.y)||1;hurt(o,40,'trap',(o.x-e.x)/l,(o.y-e.y)/l,16)}
   const pl=R.pillars.some(p=>hyp(p.x-e.x,p.y-e.y)<p.r+e.r+.1),wl=Math.abs(e.x)>=w||Math.abs(e.y)>=q;
   if(pl||wl){ev('thud',{e,x:e.x+Math.cos(e.face)*e.r,y:e.y+Math.sin(e.face)*e.r,v:20,nx:-Math.cos(e.face),ny:-Math.sin(e.face),big:1});if(pl){hurt(e,45,'wall',0,0,0);if(alive(e))stunBoss(e,2.8,'Pillar of the community')}else if(e.n>1){e.n--;e.st='aim';e.tm=.55;e.vx=e.vy=0}else{stunBoss(e,1.7)}}
   else if(e.tm<=0){e.st='walk';e.cd=1}}},
 mangle(e,dt){const h=near(e),a=Math.atan2(h.y-e.y,h.x-e.x);e.tm-=dt;e.cd-=dt;const ph=e.hp<e.mhp*.5;
  if(e.st==='intro'){if(e.tm<=0)e.st='walk',e.cd=.8,e.n=0;return}
  if(e.st==='stun'){if(e.tm<=0)e.st='walk',e.cd=.6;return}
  if(e.st==='hop'){const k=1-e.tm/e.m0;e.h=Math.sin(Math.min(1,k)*Math.PI)*4.5;e.x=e.x0+(e.tx-e.x0)*k;e.y=e.y0+(e.ty-e.y0)*k;if(e.tm<=0){e.h=0;e.st='walk';e.cd=.9;G.killer=e.d.n;ev('pound',{x:e.x,y:e.y,r:3.1});for(const q of H)if(hyp(q.x-e.x,q.y-e.y)<3.1&&q.hop<=0)hit(1,e.x,e.y,q);if(ph)for(let i=0;i<8;i++)shot(e,i/8*TAU,6,{k:'laundry',r:.42,by:e.d.n})}return}
  turnTo(e,a,dt*3);
  if(e.st==='walk'&&e.cd<=0){const q=['spit','hop','suck','spit','hop',ph?'suck':'sock'][e.n++%6];
   if(q==='spit'){e.st='spit';e.tm=ph?2:1.6;e.k2=0}if(q==='sock'){mark('runt');mark('sock');if(ph)mark('sock');e.cd=1.2;ev('call',{e})}
   if(q==='suck'){e.st='suckw';e.tm=.7;e.bt2=0;ev('call',{e})}
   if(q==='hop'){e.st='hop';e.tm=e.m0=1.05;e.x0=e.x;e.y0=e.y;e.tx=cl(h.x,-R.w/2+2,R.w/2-2);e.ty=cl(h.y,-R.h/2+2,R.h/2-2);for(const p of R.pillars)if(hyp(p.x-e.tx,p.y-e.ty)<2.2){const d=hyp(e.tx-p.x,e.ty-p.y)||1;e.tx=p.x+(e.tx-p.x)/d*2.2;e.ty=p.y+(e.ty-p.y)/d*2.2}ring(e.tx,e.ty,3.1,1.05);ev('hopb',{e})}return}
  if(e.st==='spit'){e.k2-=dt;if(e.k2<=0){e.k2=ph?.3:.42;shot(e,e.face+rnd(-.25,.25),8.5,{k:'laundry',r:.42,by:e.d.n,big:1});ev('toot',{e,pan:1})}if(e.tm<=0)e.st='walk',e.cd=.8;return}
  if(e.st==='suckw'&&e.tm<=0){e.st='suck';e.tm=2.8}
  if(e.st==='suck'){for(const q of H)if(q!==planted()||G.loose){const d=hyp(e.x-q.x,e.y-q.y)||1;q.vx+=(e.x-q.x)/d*26*dt;q.vy+=(e.y-q.y)/d*26*dt}for(const q of R.en)if(q!==e&&alive(q)&&!q.d.boss){const d=hyp(e.x-q.x,e.y-q.y)||1;q.vx+=(e.x-q.x)/d*17*dt;q.vy+=(e.y-q.y)/d*17*dt}
   const pl=planted(),d=hyp(e.x-pl.x,e.y-pl.y);if(d<7&&d>e.r+pl.r){pl.x+=(e.x-pl.x)/d*1.6*dt;pl.y+=(e.y-pl.y)/d*1.6*dt}
   if(e.tm<=0){G.killer=e.d.n;e.st='walk';e.cd=1.2;const n=ph?16:11;for(let i=0;i<n;i++)shot(e,i/n*TAU+.1,7.5,{k:'laundry',r:.42,by:e.d.n,big:1});ev('pound',{x:e.x,y:e.y,r:1.9})}}},
 stew(e,dt){const h=near(e),dx=h.x-e.x,dy=h.y-e.y,a=Math.atan2(dy,dx),ds=hyp(dx,dy);e.tm-=dt;e.cd-=dt;const ph=e.hp<e.mhp*.5;
  if(e.st==='intro'){if(e.tm<=0)e.st='walk',e.cd=.8,e.n=0;return}
  if(e.st==='stun'||e.st==='rest'){still(e,dt);if(e.tm<=0)e.st='walk',e.cd=.5;return}
  if(e.st==='walk'){go(e,h.x,h.y,ph?2:1.5,dt);if(e.cd<=0){const q=ds<4.6&&e.last!=='sweep'?'sweep':['lob','onion','sweep','burn'][e.n++%(ph?4:3)];e.last=q;
    if(q==='sweep'&&ds<6.5){e.st='sweepw';e.tm=ph?.75:.95}else if(q==='onion'||q==='sweep'){for(let i=0;i<(ph?4:3);i++)shot(e,a+(i-1.2)*.5,9.5,{k:'onion',r:.5,bn:5,t:6,by:e.d.n,big:1});ev('toot',{e,pan:1});e.cd=2}
    else if(q==='lob'){for(let i=0;i<(ph?7:5);i++)lob(e.x,e.y,h.x+(i?rnd(-4.5,4.5):0),h.y+(i?rnd(-4.5,4.5):0),e.d.n,{t:1.1+i*.12,m:1.1+i*.12,br:1.5,k:'stew'});ev('call',{e});e.cd=2.4}
    else{for(let i=0;i<6;i++){const x=rnd(-R.w/2+1.5,R.w/2-1.5),y=rnd(-R.h/2+1.5,R.h/2-1.5);ring(i?x:h.x,i?y:h.y,1.9,1.2,{burn:1})}ev('call',{e});e.cd=2.2}}return}
  if(e.st==='sweepw'){still(e,dt);if(e.tm>.3)turnTo(e,a,dt*6);if(e.tm<=0){e.st='sweep';e.tm=.36;e.a0=e.face-1.5;e.did=0;ev('sweep',{e})}return}
  if(e.st==='sweep'){G.killer=e.d.n;still(e,dt);const k=1-e.tm/.36,s=e.a0+3*k;e.sa=s;for(const q of H)if(!e.did&&hyp(q.x-e.x,q.y-e.y)<5.2&&q.hop<=0&&Math.abs(angd(Math.atan2(q.y-e.y,q.x-e.x),s))<.35){e.did=1;hit(1,e.x,e.y,q)}for(const o of R.en)if(o!==e&&alive(o)&&hyp(o.x-e.x,o.y-e.y)<5.2&&Math.abs(angd(Math.atan2(o.y-e.y,o.x-e.x),s))<.3&&!(o.sw>G.t)){o.sw=G.t+.6;hurt(o,30,'trap',-Math.sin(s),Math.cos(s),18)}
   if(e.tm<=0){e.sa=null;e.st='rest';e.tm=ph?1.1:1.6;e.stun=e.tm;ev('bosstun',{e})}}},
 warden(e,dt){const h=near(e),dx=h.x-e.x,dy=h.y-e.y,a=Math.atan2(dy,dx),ds=hyp(dx,dy);e.tm-=dt;e.cd-=dt;const ph=e.hp<e.mhp*.35?2:e.hp<e.mhp*.7?1:0;
  const B=e.ball||(e.ball={x:e.x,y:e.y+1.6,a:0,sp:2,r:.75,s:'orb',vx:0,vy:0});
  if(e.st==='intro'){if(e.tm<=0)e.st='walk',e.cd=2;B.x=e.x+Math.cos(B.a)*1.6;B.y=e.y+Math.sin(B.a)*1.6;return}
  const touch=r=>{G.killer=e.d.n;for(const q of H)if(hyp(q.x-B.x,q.y-B.y)<r+q.r&&(q===planted()||hyp(q.vx,q.vy)<10||B.s==='fly'))hit(1,B.x,B.y,q);for(const o of R.en)if(o!==e&&alive(o)&&!(o.sw>G.t)&&hyp(o.x-B.x,o.y-B.y)<r+o.r){o.sw=G.t+.6;const l=hyp(o.x-e.x,o.y-e.y)||1;hurt(o,40,'trap',(o.x-e.x)/l,(o.y-e.y)/l,16)}};
  if(B.s==='home'){const d=hyp(e.x-B.x,e.y-B.y)||1;B.x+=(e.x-B.x)/d*30*dt;B.y+=(e.y-B.y)/d*30*dt;if(d<e.r+.8){B.s='orb';e.st='walk';hurt(e,130,'shot',0,0,0);if(alive(e)){stunBoss(e,2.6,'Home run');ev('thud',{e,x:B.x,y:B.y,v:22,nx:0,ny:1,big:1})}}return}
  if(e.st==='stun'){still(e,dt);B.a+=dt*.6;pullBall(e,B,1.5,dt);if(e.tm<=0)e.st='walk',e.cd=1;return}
  if(e.st==='walk'){go(e,h.x,h.y,ph===2?3:2.3,dt);B.a+=dt*2.2;pullBall(e,B,1.7,dt);if(e.cd<=0){const q=rnd();if(q<.42){e.st='aim';e.tm=.85-ph*.12;e.n=1+(ph>1?1:0)}else if(q<.8){e.st='spinw';e.tm=.8}else if(R.en.filter(o=>!o.d.prop).length<4){['hound','screw',ph?'riot':'screw',ph>1?'snipe':'runt'].forEach(mark);ev('call',{e});e.cd=1.6}else e.cd=.3}return}
  if(e.st==='aim'){still(e,dt);if(e.tm>.2)turnTo(e,a,dt*8);B.a=e.face+Math.PI+Math.sin(G.t*30)*.1;pullBall(e,B,1.9,dt);if(e.tm<=0){e.st='thrown';e.tm=3;B.s='fly';B.vx=Math.cos(e.face)*23;B.vy=Math.sin(e.face)*23;ev('charge',{e})}return}
  if(e.st==='spinw'){still(e,dt);B.a+=dt*8;pullBall(e,B,1.8,dt);if(e.tm<=0){e.st='spin';e.tm=2.6+ph*.5;e.rr=1.8;ev('sweep',{e})}return}
  if(e.st==='spin'){e.rr=Math.min(4.6+ph*.5,e.rr+dt*2.6);go(e,h.x,h.y,1.9+ph*.5,dt);B.a+=dt*(5.6+ph*.8);B.x=e.x+Math.cos(B.a)*e.rr;B.y=e.y+Math.sin(B.a)*e.rr;touch(B.r*.85);if(e.tm<=0){e.st='stun';e.tm=e.stun=1.7;ev('bosstun',{e})}return}
  if(e.st==='thrown'){still(e,dt);if(B.s==='fly'){B.x+=B.vx*dt;B.y+=B.vy*dt;touch(B.r);const w=R.w/2-B.r,q=R.h/2-B.r;if(Math.abs(B.x)>w||Math.abs(B.y)>q||hyp(B.x-e.x,B.y-e.y)>11||R.pillars.some(p=>hyp(p.x-B.x,p.y-B.y)<p.r+B.r)){B.x=cl(B.x,-w,w);B.y=cl(B.y,-q,q);B.s='stuck';B.t=1.5;ev('pound',{x:B.x,y:B.y,r:1.6,soft:1});if(ph)for(let i=0;i<8;i++)R.shots.push({x:B.x,y:B.y,vx:Math.cos(i/8*TAU)*6,vy:Math.sin(i/8*TAU)*6,r:.24,k:'note',t:3,fr:0,by:e.d.n})}}
   else if(B.s==='stuck'){B.t-=dt;for(const q of G.loose?H:[free()])if(hyp(q.vx,q.vy)>8&&hyp(q.x-B.x,q.y-B.y)<B.r+q.r+.15){B.s='home';ev('bat',{x:B.x,y:B.y,big:1});style(10,'Return to sender',B.x,B.y);const d=hyp(q.x-B.x,q.y-B.y)||1;q.vx=(q.x-B.x)/d*8;q.vy=(q.y-B.y)/d*8;return}
    if(B.t<=0)B.s='orb'}
   else{pullBall(e,B,1.7,dt*3);if(hyp(B.x-e.x,B.y-e.y)<2.4){if(--e.n>0){e.st='aim';e.tm=.6}else{e.st='walk';e.cd=1.3}}}}}
};
function pullBall(e,B,r,dt){const tx=e.x+Math.cos(B.a)*r,ty=e.y+Math.sin(B.a)*r,k=Math.min(1,dt*9);B.x+=(tx-B.x)*k;B.y+=(ty-B.y)*k}

/* ---------- shots, bombs, fire, pickups, hazards ---------- */
function stuff(dt){
 for(const s of R.shots){if(s.dead)continue;s.t-=dt;
  if(s.lob){const k=1-s.t/s.m;s.x=s.x0+(s.tx-s.x0)*k;s.y=s.y0+(s.ty-s.y0)*k;s.h=Math.sin(k*Math.PI)*4;if(s.t<=0){s.dead=1;ev('boom',{x:s.x,y:s.y,r:s.br,foe:1});G.killer=s.by;for(const q of H)if(hyp(q.x-s.x,q.y-s.y)<s.br+q.r*.4&&!(q===free()&&hyp(q.vx,q.vy)>15))hit(1,s.x,s.y,q);if(s.k==='stew')R.fires.push({x:s.x,y:s.y,r:1.1,t:2.2,m:2.2,k:0,foe:1})}continue}
  if(s.t<=0){s.dead=1;continue}
  if(s.k==='pan'&&!s.fr){s.bt-=dt;if(s.bt<0){const b=s.back;if(!b||!alive(b)){s.dead=1;continue}const d=hyp(b.x-s.x,b.y-s.y)||1;s.vx+=((b.x-s.x)/d*13-s.vx)*dt*4;s.vy+=((b.y-s.y)/d*13-s.vy)*dt*4;if(d<b.r+.3&&s.bt<-.3){s.dead=1;continue}}}
  s.x+=s.vx*dt;s.y+=s.vy*dt;const w=R.w/2-s.r,q=R.h/2-s.r;
  if(Math.abs(s.x)>w||Math.abs(s.y)>q){if(s.bn>0){if(s.bn<9&&!s.fr)s.bn--;if(Math.abs(s.x)>w)s.vx*=-1,s.x=cl(s.x,-w,w);if(Math.abs(s.y)>q)s.vy*=-1,s.y=cl(s.y,-q,q);ev('tick',{x:s.x,y:s.y})}else if(s.k!=='pan'){s.dead=1;ev('spark',{x:s.x,y:s.y});continue}}
  for(const p of R.pillars){const dx=s.x-p.x,dy=s.y-p.y,d=hyp(dx,dy);if(d<p.r+s.r){if(s.bn>0){const ux=dx/d,uy=dy/d,vn=s.vx*ux+s.vy*uy;if(vn<0){s.vx-=2*vn*ux;s.vy-=2*vn*uy}}else if(s.k!=='pan'){s.dead=1;ev('spark',{x:s.x,y:s.y})}}}
  if(s.dead)continue;
  if(s.fr){for(const e of R.en)if(alive(e)&&e.st!=='intro'&&e.h<1.5&&!s.hitl.includes(e)&&hyp(e.x-s.x,e.y-s.y)<e.r+s.r+.06){s.hitl.push(e);const v=hyp(s.vx,s.vy)||1;if(s.k==='needle'){hurt(e,s.d,'needle',s.vx/v,s.vy/v,1.5);stick(e,1);s.dead=1}else if(s.k==='jelly'){hurt(e,s.d,'swing',s.vx/v,s.vy/v,6)}else{hurt(e,s.d,'shot',s.vx/v,s.vy/v,12);if(!s.pier)s.dead=1}break}}
  else{if(S.f.knot){let hitc=false;for(const n of G.chain)if(hyp(n.x-s.x,n.y-s.y)<s.r+.22){hitc=true;break}if(hitc){s.dead=1;ev('clang',{x:s.x,y:s.y});continue}}
   for(const h of H)if(hyp(h.x-s.x,h.y-s.y)<h.r*.82+s.r){if(S.f.over&&hyp(h.vx,h.vy)>20)continue;if((G.loose||h===free())&&hyp(h.vx,h.vy)>6.5){bat(s,h,9);break}G.killer=s.by||'';if(G.inv>0)break;s.dead=1;hit(1,s.x,s.y,h);break}}}
 R.shots=R.shots.filter(s=>!s.dead);
 for(const b of R.bombs){b.t-=dt;if(b.t<=0&&!b.dead){b.dead=1;blast(b)}}R.bombs=R.bombs.filter(b=>!b.dead);
 for(const f of R.fires){f.t-=dt;f.k-=dt;if(f.k<=0){f.k=.3;if(f.foe){for(const h of H)if((h===planted()||hyp(h.vx,h.vy)<6)&&hyp(h.x-f.x,h.y-f.y)<f.r){G.killer='a hot floor';hit(1,f.x,f.y,h)}}else for(const e of R.en)if(alive(e)&&e.h<.4&&hyp(e.x-f.x,e.y-f.y)<f.r+e.r*.7){hurt(e,3.2,'fire',0,0,0,{quiet:1});ignite(e)}}}
 R.fires=R.fires.filter(f=>f.t>0);
 for(const f of R.fx){f.t-=dt;if(f.t<=0&&f.burn){G.killer='a hot floor';R.fires.push({x:f.x,y:f.y,r:1.8,t:1.6,m:1.6,k:0,foe:1});ev('boom',{x:f.x,y:f.y,r:1.8,foe:1})}}R.fx=R.fx.filter(f=>f.t>0);
 for(const p of R.pillars)if(p.hit>0)p.hit-=dt;
 for(const b of R.burners){b.t+=dt;const c=b.t%4.2;b.on=c>2.8;b.warn=c>1.9&&!b.on;if(b.on){b.k=(b.k||0)-dt;if(b.k<=0){b.k=.35;G.killer='a kitchen stove';const p=planted();if(hyp(p.x-b.x,p.y-b.y)<b.r)hit(1,b.x,b.y,p);for(const e of R.en)if(alive(e)&&!e.d.boss&&e.h<.4&&hyp(e.x-b.x,e.y-b.y)<b.r){hurt(e,8*(1+run.wing),'trap',0,0,0);ignite(e)}}}}
 for(const l of R.lights){if(R.clear){l.off=1;continue}l.a+=dt*.45;const tx=Math.sin(l.a)*R.w*.36+Math.sin(l.a*2.3)*1.5,ty=Math.cos(l.a*1.37)*R.h*.36;l.x+=(tx-l.x)*dt*2;l.y+=(ty-l.y)*dt*2;const h=planted(),on=!G.loose&&hyp(h.x-l.x,h.y-l.y)<l.r;l.t=cl(l.t+(on?dt*1.15:-dt),0,1);if(l.t>=1){l.t=0;ev('alarm',{});lob(0,-R.h/2,h.x,h.y,'the searchlight',{br:1.8,t:.9,m:.9})}}
 for(const p of R.picks){p.t+=dt;p.vx*=1-3*dt;p.vy*=1-3*dt;let h=null,bd=p.t>.35?S.magnet+(R.clear?40:0):.1;for(const q of H){const d=hyp(q.x-p.x,q.y-p.y);if(d<bd){bd=d;h=q}}if(h){const k=R.clear?34:26;p.vx+=((h.x-p.x)/bd*k-p.vx)*dt*8;p.vy+=((h.y-p.y)/bd*k-p.vy)*dt*8;if(bd<.8){p.dead=1;if(p.k==='coin'){G.cash(1);ev('coin',{x:p.x,y:p.y});if(S.duo==='finwik'){const e=R.en.filter(e=>alive(e)&&!e.d.prop).sort((a,b)=>hyp(a.x-h.x,a.y-h.y)-hyp(b.x-h.x,b.y-h.y))[0];if(e&&hyp(e.x-h.x,e.y-h.y)<8){ignite(e);hurt(e,6,'fire',0,0,0)}}}else G.heal(1)}}
  p.x=cl(p.x+p.vx*dt,-R.w/2+.2,R.w/2-.2);p.y=cl(p.y+p.vy*dt,-R.h/2+.2,R.h/2-.2)}R.picks=R.picks.filter(p=>!p.dead);
 for(const m of R.marks){m.t-=dt;if(m.t<=0){const e=spawn(m.k,m.x,m.y,m.el);e.st='walk';e.cd=rnd(.5,1.3);e.pop=1;ev('spawn',{e})}}R.marks=R.marks.filter(m=>m.t>0);
 if(R.gift)R.gift.t+=dt}
function director(dt){if(R.clear||R.calm)return;const n=R.en.filter(e=>alive(e)&&!e.d.prop&&e.st!=='hole').length;
 if(R.boss){if(!R.bossE||R.bossE.dead)clear();return}
 R.waveT-=dt;if(R.waves.length){if(n+R.marks.length<=3&&R.waveT<=0||R.waveT<-14){R.waves.shift().forEach(mark);R.waveT=1.5;ev('wave2',{left:R.waves.length})}}
 else if(!n&&!R.marks.length)clear()}
function clear(){R.clear=true;R.shots=R.shots.filter(s=>s.fr);R.fires=R.fires.filter(f=>!f.foe);G.inv=2;G.loose&&G.endLoose();run.spoons+=R.boss?6+run.wing*3:R.kind==='elite'?3:1;run.spoons+=run.maxrank>=4&&R.kind!=='x'?1:0;ev('clear',{});
 const k=R.boss?'boss':R.kind;
 if(R.boss&&run.wing===3){G.state='won';G.tl=0;if((Object.keys(run.items).filter(i=>ITEM[i].r===3).length)>=2)feat('dirty');if(run.year>=3)feat('year3');if(run.year>=8)feat('year8');ev('won',{});return}
 if(k==='cash'){coin(0,0,16+run.wing*8);G.openDoors()}
 else if(k==='heal'){G.heal((run.year>=7?1:2)+(run.dig.lunch||0));G.openDoors()}
 else{let x=0,y=0;if(inPit(0,0,1)||R.pillars.some(p=>hyp(p.x,p.y)<2)){for(let g=0;g<40;g++){x=rnd(-4,4);y=rnd(-3,3);if(!inPit(x,y,1)&&!R.pillars.some(p=>hyp(p.x-x,p.y-y)<2))break}}R.gift={x,y,t:0,k};if(k==='elite')coin(0,0,8);if(R.boss){G.heal(2)}ev('giftdrop',{x,y})}}
G.giftOffer=k=>k==='trick'?G.offer('trick',3):k==='elite'?G.offer('item',3,1):k==='boss'?G.offer('item',3,2):G.offer('item',3);
G.openDoors=()=>{if(R.doors.length)return;const next=run.room+1;let ks;
 if(run.room===4)ks=['next'];else if(next===4)ks=['boss'];
 else{const n=run.dig.door||rnd()<.35?3:2,w={item:5,trick:3.2,cash:1.8,elite:run.wing||run.room?1.8:0,deal:1.3};if(run.hp<run.max)w.heal=run.hp<=2?3.4:1.8;if(run.cash>=25&&run.shopped!==run.wing)w.shop=2.6;ks=[];while(ks.length<n){let t=rnd(Object.values(w).reduce((a,b)=>a+b));for(const k in w)if((t-=w[k])<=0){ks.push(k);delete w[k];break}}
  if(!ks.some(k=>['item','trick','elite'].includes(k)))ks[0]='item'}
 const n=ks.length,sp=Math.min(4.4,(R.w-2.6)/n);R.doors=ks.map((k,i)=>({k,x:(i-(n-1)/2)*sp,y:-R.h/2}));G.tl=0;ev('doors',{})};
G.leave=d=>{if(d.k==='next'){run.wing++;run.room=0;G.enter('item')}else{run.room++;if(d.k==='shop')run.shopped=run.wing;G.enter(d.k==='boss'?'boss':d.k)}};
G.deal=id=>{const out=[];const D={none(){},heart4rare(){run.lost++;G.stats();out.push(...G.offer('item',1,2))},cash4two(){G.cash(-40);out.push(...G.offer('item',2,1))},
  cake(){const r=rnd();if(r<.4){run.hp=run.max;return 'It was just cake. Very good cake. All your hearts are back.'}if(r<.75){out.push(...G.offer('item',1,1));return 'There was a file in it. There was also something better.'}if(run.hp>1)run.hp--;out.push(...G.offer('item',1,2));return 'It was the wasp. The wasp was holding something.'},
  story(){G.cash(35);return 'He wrote the whole thing down on his sleeve.'},
  swap(){const own=Object.keys(run.items).filter(i=>!ITEM[i].trick);const id=pick(own.length?own:Object.keys(run.items)),q=Math.min(2,ITEM[id].r===3?2:ITEM[id].r+1);if(--run.items[id]<=0)delete run.items[id];G.stats();out.push(...G.offer('item',1,q));return `${ITEM[id].n} goes into the sleeve. Something else comes out.`},
  copy(){G.cash(-30);out.push(pick(G.copyable()))},dirty(){run.bonus++;G.stats();out.push(...G.offer('dirty',1))},blood(){run.hp--;G.cash(45);return 'He counts it out twice. You try not to look at the bucket.'}};
 const t=D[id]();out.filter(Boolean).forEach(i=>G.take(i.id,1));return{t,items:out.filter(Boolean)}};
Object.defineProperties(G,{free:{get:free},planted:{get:planted}});
G.hit=hit;G.inPit=inPit;G.style=style;
return G})();
if(typeof module!=='undefined')module.exports=G;
