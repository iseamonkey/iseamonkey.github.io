/* Drollery rules engine. No drawing, no DOM. R = the run (plain JSON, saved). g = the page being fought. */
var D=typeof module!=='undefined'?require('./data.js'):{INK,PARTS,ERR,GLOSS,PAIR,HERO,MOBS,BOSS,CH,GOAL,PRIZE,STOP,TWIST,NAMED,ODD,UP,QUIRE,FEAT,PEN};
const SIM=(()=>{
const {PARTS:P,ERR:E,GLOSS:G,PAIR:PR,HERO:H,MOBS:M,BOSS:B,CH}=D;
const S=42,DIR=[[1,0],[1,-1],[0,1],[-1,0],[-1,1],[0,-1]],LM=[0,1,1.8,3,4.6,6.5],TAU=Math.PI*2;
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],cl=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot;
const key=(q,r)=>q+','+r,px=(q,r)=>S*(q+r/2),py=r=>S*.87*r,dist=(q,r)=>Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r));
const wpick=a=>{let t=a.reduce((s,x)=>s+x[1],0)*Math.random();for(const x of a)if((t-=x[1])<=0)return x[0];return a[0][0]};
const HM=d=>(1+.35*d+.085*d*d+.006*d*d*d)*Math.pow(1.08,Math.max(0,d-9));
const DEPTH=CH.reduce((s,c)=>s+c.pages+1,0);

/* ---------- the run ---------- */
function newRun(hero,meta={up:{},quire:0,pen:0}){
 const h=H[hero],u=meta.up||{};
 const R={v:1,hero,parts:[],gl:{},hp:1,bonus:0,gold:10+20*(u.gold||0),depth:0,kills:0,time:0,pairs:[],pen:meta.pen||0,quire:meta.quire||0,up:{...u},rad:2,beatMul:1,skin:u.skin||0,dealt:0,best:0,foes:{},hurt:0};
 for(const [id,q,r] of h.start)R.parts.push(mk(id,q,r));
 wake(R);R.hp=stats(R).hp;return R;
}
const mk=(id,q=99,r=99,err,lv=1)=>({id,lv,q,r,err:err||'',age:0,hung:0});
const on=R=>R.parts.filter(p=>p.q!==99);
const at=(R,q,r)=>R.parts.find(p=>p.q===q&&p.r===r);
const nb=(R,p)=>DIR.map(d=>at(R,p.q+d[0],p.r+d[1])).filter(Boolean);
const has=(R,id)=>on(R).some(p=>p.id===id);
const lvl=(R,p)=>Math.min(5,p.lv+(p.id==='crown'?0:nb(R,p).filter(n=>n.id==='crown').length));
function wake(R){ /* which pairings are touching */
 const was=R.pairs||[];R.pairs=[];
 for(const x of PR)if(on(R).some(p=>p.id===x[0]&&nb(R,p).some(n=>n.id===x[1])))R.pairs.push(x[2]);
 return R.pairs.filter(n=>!was.includes(n));
}
function stats(R){
 const h=H[R.hero],g=R.gl,s={hp:h.hp+R.bonus+10*(R.up.hp||0)-(R.pen>=9?25:0)+35*(g.stout||0),sp:1,leap:1,kb:1,gold:1,mag:90,beat:h.beat};
 let b=1;
 for(const p of on(R)){const d=P[p.id],e=E[p.err]||{},k=p.lv*(e.m||1);
  s.hp+=(d.hp||0)*k+(e.hp||0)+2;s.sp+=(d.sp||0)*k+(e.sp||0);s.leap+=(d.leap||0)*k;
  if(p.id==='drum')b*=Math.pow(.9,k);if(p.id==='bladder')s.kb+=.4*k;if(p.id==='magpie'){s.mag+=160*k;s.gold+=.2*k}}
 const pr=n=>R.pairs.includes(n);
 if(pr('What Even Are You'))s.sp+=.12;if(pr('Eclipse'))b*=.8;
 b*=Math.pow(.88,g.quick||0)*R.beatMul;s.bm=Math.max(.3,b);s.beat=h.beat*s.bm;
 s.gold+=.4*(g.greed||0);s.sp=Math.min(1.8,s.sp)*h.sp;s.hp=Math.max(20,Math.round(s.hp));
 let m=1+.05*(R.up.dmg||0)+.18*(g.bold||0);const n=on(R).length;
 if(g.big)m+=.04*n*g.big;if(g.small&&n<=6)m+=.6*g.small;
 for(const p of on(R)){if(p.id==='worm')m+=.04*p.age*p.lv*((E[p.err]||{}).m||1);if(p.id==='purse')m+=Math.min(.6,R.gold*.002)*p.lv*((E[p.err]||{}).m||1)}
 if(R.hero==='gry')m+=.1*R.pairs.length;
 s.dmg=m;s.n=n;return s;
}
/* follow a pulse through the body. live: roll dice and count kills */
function plan(R,oq,or,p0,o={}){
 const map={};for(const p of on(R))map[key(p.q,p.r)]=p;
 const seen={[key(oq,or)]:1},steps=[];let fr=new Map();const inks0=o.inks||[];
 const push=(m,q,r,pow,ink)=>{const k=key(q,r);if(seen[k]||(!map[k]&&k!=='0,0'))return;const c=m.get(k);if(c){c.pow=Math.max(c.pow,pow);for(const i of ink)if(!c.ink.includes(i))c.ink.push(i)}else m.set(k,{q,r,pow,ink:[...ink]})};
 const d0=o.half?(o.half>0?DIR.slice(0,3):DIR.slice(3)):DIR;
 for(const d of d0)push(fr,oq+d[0],or+d[1],p0,inks0);
 let l=0,passed=0;
 while(fr.size&&l<40){
  const nx=new Map();for(const k of fr.keys())seen[k]=1;
  for(const [k,c] of fr){const p=map[k];
   if(!p){for(const d of DIR)push(nx,c.q+d[0],c.r+d[1],c.pow,c.ink);continue}
   const d=P[p.id],e=E[p.err]||{},L=lvl(R,p)*(d.k==='c'?(e.m||1):1);let w=c.pow;const ink=[...c.ink];
   steps.push({p,q:c.q,r:c.r,pow:c.pow,ink:c.ink,l});passed++;
   if(d.k==='c'){
    if(d.amp)w*=1+(d.amp-1)*L;if(d.add)w+=p.id==='tree'?d.add*L*(6-nb(R,p).length-(dist(p.q,p.r)===1?1:0)):d.add*L;
    if(d.ink&&!ink.includes(d.ink))ink.push(d.ink);
    if(p.id==='knot')w+=.2*L*(passed-1);
    if(p.id==='ouro')w*=1+Math.min(1.5,.01*(o.kills||0))*L;
    if(p.id==='jest')w*=o.live?rnd(.5,3)*(1+.4*(L-1)):1.75*(1+.4*(L-1));
   }
   if(e.add)w+=e.add;
   if(p.id==='leech'||e.stop)continue;
   const ds=d.fwd?DIR.slice(0,3):DIR;for(const a of ds)push(nx,c.q+a[0],c.r+a[1],w,ink);
   if(p.id==='ladder')for(const a of DIR)for(const b of DIR)push(nx,c.q+a[0]+b[0],c.r+a[1]+b[1],w*(1+.1*(L-1)),ink);
  }
  fr=nx;l++;
 }
 return steps;
}
const tagM=(R,d)=>{const g=R.gl;let m=1;if(d.t==='beast')m+=.3*(g.beast||0);if(d.t==='music')m+=.45*(g.music||0);if(d.t==='metal')m+=.35*(g.metal||0);
 if(d.t==='holy')for(const p of on(R))if(p.id==='mitre')m+=.35*p.lv;return m};
function partM(R,p){const d=P[p.id],e=E[p.err]||{},g=R.gl;let m=LM[lvl(R,p)]*(e.m||1)*tagM(R,d);
 m*=dist(p.q,p.r)===1?1+.35*(g.ring1||0):1+.28*(g.ring2||0);if(e.hung)m*=1+.01*p.hung;
 if(p.id==='harp'||p.id==='bell')if(R.pairs.includes('Plainsong'))m*=1.6;
 if(p.id==='boar'&&R.pairs.includes('Feast Day'))m*=2;if(p.id==='goose'&&R.pairs.includes('The Fire Goose'))m*=2;return m}
/* rough punch per second, shown on the body screen and used by the test players */
const AOE={fork:1,axe:2,bow:1.1,trump:1.8,frog:1,goose:1.2,bees:3.2,candle:4,bomb:2.2,harp:3,bell:2.4,eye:2,adder:3.2,cat:2,fish:3,drake:2.8,hedge:2,owl:2,skull:3,psalt:2,barrel:1.8,hand:1,inkh:3,wheel:2.5,egg:1.3,pot:.7,boar:1.5,moth:2.6,bolt:3,scythe:1.8,sun:2.2};
function rate(R,kills=25){
 const s=stats(R),two=R.hero==='twin';let t=0;
 const run=(q,r,p,o)=>{for(const x of plan(R,q,r,p,{kills,...o})){let id=x.p.id,mm=1;if(id==='mimic'){const c=mimicOf(R,x.p);if(!c)continue;id=c.id;mm=.7}
  const d=P[id];if(d.k!=='w')continue;const e=E[x.p.err]||{};t+=(d.d*AOE[id]*(1+.25*x.ink.length)*x.pow*partM(R,x.p)*mm*(e.tw?2:1)*(e.feast?1.75:1)+0)*run.f}};
 const h=R.hero,per=h==='hare'?.95*s.bm:h==='bone'?.8*s.bm:s.beat,p0=h==='snail'?2:h==='bone'?.75:h==='pig'?1.35:1;
 run.f=1/per;if(two){run.f/=2;run(0,0,p0,{half:1});run(0,0,p0,{half:-1})}else run(0,0,p0,{});
 for(const p of on(R)){if(p.id==='mirror'){run.f=.5/per;run(p.q,p.r,1,{})}if(p.id==='rope'){run.f=.33/per;run(p.q,p.r,1,{})}if(p.id==='heart2'){run.f=.6/per;run(p.q,p.r,p0,{})}if(p.id==='vult'){run.f=.15;run(p.q,p.r,.6,{})}}
 return t*s.dmg;
}
const mimicOf=(R,p)=>{let b=null,v=0;for(const n of nb(R,p))if(P[n.id].k==='w'){const x=P[n.id].d*AOE[n.id]*LM[n.lv];if(x>v){v=x;b=n}}return b};

/* ---------- the book ---------- */
function where(depth){let d=depth;for(let i=0;i<CH.length;i++){const n=CH[i].pages+1;if(d<n)return{ch:i,pg:d,boss:d===n-1,of:n,end:0};d-=n}
 const ch=(d/6|0)%4;return{ch,pg:d%6,boss:d%6===5,of:6,end:d+1}}
function doors(R){
 const w=where(R.depth);if(w.boss)return[{k:'boss',boss:CH[w.ch].boss}];
 const prizes=[['part',6],['gloss',3],['gold',1.5],['err',1.6],['mend',R.hp<stats(R).hp*.6?3:.6]],out=[],used={};
 while(out.length<3){
  const lastp=w.pg===CH[w.ch].pages-1;
  if(R.depth>0&&((w.pg===2&&out.length===2)||(lastp&&out.length===2)||(w.pg===1&&out.length===2&&rnd()<.5)||(w.pg===3&&out.length===2&&rnd()<.6))){const k=lastp?'market':pick(['market','odd','desk','odd']);out.push({k});break}
  const p=R.depth===0?['part','part','gloss'][out.length]:wpick(prizes),goal=R.depth===0?'slay':wpick([['slay',5],['light',3],['hunt',R.depth>1?2:0],['last',R.depth>1?2:0]]);
  if(R.depth>0&&(used[p]>1||used[p+goal]))continue;used[p]=(used[p]||0)+1;used[p+goal]=1;
  let tw='none';if(R.depth>1&&rnd()<.22+.02*R.depth)tw=pick(['rain','quick','crowd','dark','big','named']);
  out.push({k:'fight',goal,prize:p,tw});
 }
 return out;
}
function rollPart(R,o={}){
 const g=R.gl,luck=(g.luck||0)*.6+R.depth*.035+(o.luck||0);
 const pool=Object.keys(P).filter(i=>P[i].u<=R.quire&&!(o.not||[]).includes(i)&&(o.q===undefined||P[i].q>=o.q)&&!(i==='phyl'&&R.parts.some(p=>p.id==='phyl')));
 const own=id=>R.parts.some(p=>p.id===id);
 const id=wpick(pool.map(i=>[i,[10,6*(1+luck*.5),2.4*(1+luck),.7*(1+luck*1.6)][P[i].q]*(own(i)?2.1:1)*(P[i].k==='w'?(R.depth<3?1.6:1):1)]));
 return mk(id,99,99,rnd()<(.09+R.depth*.008)*(g.errm?3:1)+(o.err||0)?rollErr(id):'',1+(R.depth>8&&rnd()<.18?1:0)+(R.depth>15&&rnd()<.3?1:0));
}
const rollErr=id=>pick(Object.keys(E).filter(e=>(!E[e].k||P[id].k==='w')&&!(e==='gilt'&&P[id].k==='r')));
function rollGloss(R,not=[]){const l=Object.keys(G).filter(i=>!not.includes(i)&&!(G[i].once&&R.gl[i])&&!(['leap2','luck','errm','miasma','green','blue','beat4','exec','tail'].includes(i)&&R.gl[i]));return wpick(l.map(i=>[i,[10,5,2,1.6][G[i].q]]))}
function addGloss(R,id){const was=stats(R).hp;R.gl[id]=(R.gl[id]||0)+1;if(id==='wide')R.rad=Math.min(4,R.rad+1);if(id==='stout')R.hp+=35;fixHp(R,was)}
function fixHp(R,was){const n=stats(R).hp;if(n>was)R.hp+=n-was;R.hp=Math.min(n,R.hp)}
const cells=R=>{const o=[];for(let q=-R.rad;q<=R.rad;q++)for(let r=-R.rad;r<=R.rad;r++)if(dist(q,r)<=R.rad&&(q||r))o.push([q,r]);return o};
const price=(R,p)=>Math.round([14,22,34,52][P[p.id].q]*(1+.5*(p.lv-1))*(p.err?1.25:1)*(R.gl.shop?.7:1)*(R.pen>=6?1.4:1)*(1+.035*R.depth));
const sell=p=>Math.round([5,8,13,20][P[p.id].q]*p.lv*(p.err?1.2:1));
/* put part p at q,r. Same part there: level up. Other part: swap. */
function place(R,p,q,r){
 const was=stats(R).hp,t=at(R,q,r);let up=0;
 if(t&&t!==p){
  if(t.id===p.id&&t.lv<5){t.lv=Math.min(5,t.lv+p.lv);t.err=t.err||p.err;t.hung+=p.hung;t.age=Math.max(t.age,p.age);R.parts=R.parts.filter(x=>x!==p);up=t}
  else{t.q=p.q;t.r=p.r;p.q=q;p.r=r}
 }else{p.q=q;p.r=r}
 if(!up&&!R.parts.includes(p))R.parts.push(p);
 const nw=wake(R);fixHp(R,was);return{up,nw};
}

/* ---------- a page ---------- */
function page(R,door,W,Ht){
 const w=where(R.depth),st=stats(R),c=CH[w.ch],d=R.depth;
 const g={R,W,H:Ht,w,door,st,t:0,phase:'fight',me:{x:W/2,y:Ht*.62,vx:0,vy:0,f:1,fx:1,inv:1.2,lt:0,lcd:0,lch:1,ld:[1,0],hide:0,still:0,mv:0,walk:0},
  foes:[],shots:[],eshots:[],zones:[],warns:[],coins:[],fx:[],q:[],spawn:[],beatT:.6,beats:0,half:1,hare:0,run:0,kills:0,k7:0,ill:R.ill||0,illT:0,illMax:0,cool:0,skulls:[],stopT:0,shake:0,ev:[],
  hpM:HM(d)*(w.end?Math.pow(1.17,w.end):1)*(R.pen>=1?1.15:1),dmM:(1+.05*d)*(w.end?Math.pow(1.05,w.end):1)*(R.pen>=4?1.25:1),spM:(1+.008*d)*(door.tw==='quick'?1.25:1)*(R.pen>=8?1.12:1),tw:door.tw||'none',goal:door.k==='boss'?'boss':door.goal||'slay',tr:2,wave:0,left:0,done:0,hits:0,gold:0};
 const cr=(door.tw==='crowd'?1.33:1)*(R.pen>=5?1.2:1);g.cr=cr;
 if(g.goal==='boss')boss(g,door.boss);
 if(g.goal==='slay'){g.waves=3+(d>3)+(d>10);}
 if(g.goal==='light'){g.init=[];const sp=[[.25,.25],[.76,.36],[.42,.78]];for(let i=0;i<3;i++)g.init.push({x:W*sp[i][0]+rnd(-30,30),y:Ht*sp[i][1]+rnd(-30,30),v:0,l:pick('ABDEGHMOPQRS'.split('')),r:84})}
 if(g.goal==='hunt'){for(let i=0;i<(d>9?3:2);i++)call(g,wpick(c.mobs.filter(m=>m[0]!=='goosey')),1.2+i*5,pick(Object.keys(D.NAMED)))}
 if(g.goal==='last')g.clock=30;
 if((g.tw==='named'||rnd()<(R.pen>=7?.2:.08))&&g.goal!=='hunt'&&g.goal!=='boss'&&d>1)call(g,wpick(c.mobs),6,pick(Object.keys(D.NAMED)));
 for(const p of on(R)){p.quiet=0;p.cnt=0}
 return g;
}
function call(g,id,delay=.8,el,x,y){
 if(x===undefined)for(let i=0;i<12;i++){x=rnd(50,g.W-50);y=rnd(60,g.H-50);if(hyp(x-g.me.x,y-g.me.y)>260)break}
 g.spawn.push({id,t:delay,el,x:cl(x,40,g.W-40),y:cl(y,50,g.H-40)});
}
function mob(g,id,x,y,el){
 const d=M[id],big=g.tw==='big'?1.35:1;let hp=d.hp*g.hpM*(g.tw==='big'?1.4:1),r=d.r*big;
 const e={id,d,x,y,vx:0,vy:0,r,hp,sp:d.sp*g.spM*rnd(.92,1.08),dmg:d.dmg*g.dmM,t:rnd(.3,1.4),s:0,f:1,kx:0,ky:0,burn:0,bd:0,pois:0,pt:0,chill:0,frz:0,holy:0,mark:0,hit:0,el:el||'',born:g.t,z:0,tk:0};
 if(el){e.hp*=3.4;e.r*=1.3;if(el==='swift')e.sp*=1.5;if(el==='vast'){e.hp*=1.8;e.r*=1.35}if(el==='blessed')e.reg=.02}
 e.mhp=e.hp;g.foes.push(e);return e;
}
function boss(g,id){
 const b=B[id],end=g.w.end?g.hpM/HM(22):1;
 const e=mob(g,'snailk',g.W/2,g.H*.24);Object.assign(e,{id:'boss',boss:id,d:{...b,b:'boss_'+id,g:b.g},r:b.r,sp:b.sp*(g.R.pen>=8?1.1:1),dmg:b.dmg*(g.R.pen>=4?1.25:1)*(g.w.end?1.4:1),hp:b.hp*Math.max(1,end)*(g.R.pen>=2?1.25:1),t:2,s:0,ph:0});
 e.mhp=e.hp;g.boss=e;
 if(id==='worm'){e.trail=[];e.seg=[];for(let i=0;i<11;i++){const s=mob(g,'blotl',e.x,e.y-20);Object.assign(s,{id:'seg',par:e,n:i,r:30-i*1.1,hp:1e9,mhp:1e9,dmg:e.dmg*.7,d:{...M.blotl,b:'seg',g:0}});e.seg.push(s)}e.dir=1.5}
}
const boom=(g,x,y,r,k,o)=>g.fx.push({k,x,y,r,t:0,...o});
/* ---- hurting them ---- */
function hurt(g,e,dm,o={}){
 if(globalThis.DBG&&!(dm>=0)){console.log('NAN',dm,o.part&&JSON.stringify(o.part),new Error().stack.split('\n').slice(2,5).join('|'));}
 if(e.hp<=0||e.gone)return;if(e.par){if(e.par.hp>0)hurt(g,e.par,dm*.55,{...o,at:e});e.hit=.12;return}
 const R=g.R,gl=R.gl;let m=dm;
 if(!o.dot){
  if(gl.full&&R.hp>=g.st.hp)m*=1+.35*gl.full;if(gl.last&&R.hp<g.st.hp*.35)m*=1+.6*gl.last;
  if(gl.crit&&rnd()<.15*gl.crit){m*=3;o.crit=1}
  if(e.mark>0)m*=1.5;if(e.holy>0)m*=1.2;
  if(e.frz>0){m*=gl.blue?2.2:1.6;boom(g,e.x,e.y,e.r*1.4,'shard');e.frz=Math.min(e.frz,.25);o.sh=1}
  if(e.d.arm)m=Math.max(m*.35,m-e.d.arm*g.hpM*.7);if(e.guard>0)m*=.4;
  for(const i of o.ink||[]){const s=m;
   if(i==='burn'){e.burn=3;e.bd=Math.max(e.bd*.999,s*.3*(1+.7*(gl.red||0)))}
   if(i==='pois'){e.pois=Math.min(e.pois+1,e.boss?30:20);e.pd=Math.max(e.pd||0,s*.12);e.pt=gl.green?99:5}
   if(i==='chill'&&!(e.frz>0)&&!(e.cim>0)){e.chill+=(e.boss?7:e.el?14:26)*(gl.blue?2:1);if(e.chill>=100){e.chill=0;e.frz=e.boss?.9:1.8;e.cim=e.frz+3}}
   if(i==='gold')e.holy=5}
  if(e.burn>0&&e.pois>=4){const n=e.pois;e.pois=0;e.burn=0;const r=95*(1+.25*(gl.area||0))*(gl.miasma?1.41:1),dd=n*(e.pd||1)*2.2*(gl.miasma?2:1);boom(g,e.x,e.y,r,'miasma');g.ev.push('miasma');for(const f of g.foes)if(!f.par&&hyp(f.x-e.x,f.y-e.y)<r+f.r)hurt(g,f,dd,{dot:1,col:'#3fa34d'})}
  if(o.kb&&!e.boss){const a=Math.atan2(e.y-o.y,e.x-o.x),k=o.kb*g.st.kb/(e.el?2.5:1)/(e.r/17);e.kx+=Math.cos(a)*k;e.ky+=Math.sin(a)*k}
  e.hit=.12;
 }
 if(e.sleep)m*=.35;
 if(e.boss){/* no boss goes down in a blink: past a point, damage in the same second counts for less */const cap=e.mhp*.05;e.dr=(e.dr||0)+m;if(e.dr>cap)m*=cap/e.dr}
 e.hp-=m;R.dealt+=m;if(m>R.best)R.best=m;
 if(gl.exec&&!e.boss&&e.hp<e.mhp*.1)e.hp=0;if(o.reap&&!e.boss&&e.hp<e.mhp*o.reap)e.hp=0;
 if(!o.dot||m>e.mhp*.05||e.boss)num(g,o.at||e,m,o);
 if(e.hp<=0)die(g,e,o);
}
function num(g,e,m,o){if(g.nn>26&&!o.crit)return;const f=e.lastN;if(f&&f.t<.22&&g.fx.includes(f)){f.v+=m;f.t*=.5;if(o.crit)f.c=1;return}g.nn=(g.nn||0)+1;const n={k:'num',x:e.x+rnd(-8,8),y:e.y-e.r,v:m,t:0,c:o.crit||0,col:o.col};e.lastN=n;g.fx.push(n)}
function die(g,e,o={}){
 const R=g.R,gl=R.gl;if(e.gone)return;
 if(e.d.b==='rise'&&!e.rose&&!o.end){e.rose=1;e.hp=e.mhp*.5;e.down=1.7;g.ev.push('bones');return}
 e.gone=1;boom(g,e.x,e.y,e.r,'die',{id:e.id,b:e.boss});
 if(o.end)return;
 g.kills++;R.kills++;R.foes[e.id]=(R.foes[e.id]||0)+1;
 if(o.part)o.part.hung++;
 if(e.d.b==='blot')for(let i=0;i<2;i++){const c=mob(g,'blotl',e.x+rnd(-20,20),e.y+rnd(-20,20));c.kx=rnd(-200,200);c.ky=rnd(-200,200)}
 if(e.el==='many')for(let i=0;i<4;i++)mob(g,e.id,e.x+rnd(-30,30),e.y+rnd(-30,30)).hp*=.5;
 const gv=(e.d.g||0)*(e.el?6:1);let c=gv*.3*g.st.gold;while(c>0&&g.coins.length<90){if(c>=1||rnd()<c)g.coins.push({x:e.x,y:e.y,vx:rnd(-120,120),vy:rnd(-160,60),v:c>12?5:1,t:0});c-=c>12?5:1}
 if(g.illT<=0)g.ill=Math.min(100,g.ill+(e.el?14:e.d.g?1.15+.45*e.d.g:.4)*(gl.illum?1.5:1));
 if(gl.gold&&e.holy>0)heal(g,1*gl.gold);
 if(gl.red&&e.burn>0)for(const f of g.foes)if(!f.par&&!f.gone&&hyp(f.x-e.x,f.y-e.y)<110){f.burn=3;f.bd=Math.max(f.bd,e.bd*.8)}
 if(gl.kill7&&++g.k7>=Math.max(3,8-gl.kill7)){g.k7=0;pulse(g,0,0,1,1)}
 if(R.hero==='bone')g.owed=Math.min(3,(g.owed||0)+1);
 for(const p of on(R))if(p.id==='vult'&&rnd()<.15*p.lv*(R.pairs.includes('Carrion')?2:1))pulse(g,p.q,p.r,.6,1);
 if(e.el){g.ev.push('named');if(g.goal!=='hunt'||rnd()<.5)g.drop=e.d.drop}
 if(e.boss){g.ev.push('bossdie');g.stopT=.5;g.shake=20;for(const f of g.foes)if(f!==e)die(g,f,{end:1})}
}
const heal=(g,v)=>{const R=g.R;v*=R.pen>=3?.7:1;const b=R.hp;R.hp=Math.min(g.st.hp,R.hp+v);if(R.hp-b>=.5){g.hl=(g.hl||0)+R.hp-b;if(g.hl>=3){g.fx.push({k:'num',x:g.me.x,y:g.me.y-50,v:g.hl,t:0,heal:1});g.hl=0}}};
/* ---- being hurt ---- */
function hitMe(g,dm,p,from){
 const m=g.me,R=g.R;if(m.inv>0||m.hide>0||g.phase!=='fight')return false;
 dm=Math.max(1,dm-3*(R.gl.armor||0));if(R.pairs.includes('The Snail Knight'))dm*=.8;
 if(p){if(p.id==='shell'&&!(p.quiet>0&&0))dm*=Math.pow(.35,Math.min(2,lvl(R,p)*.6+.4));if(p.id!=='shell'&&p.id!=='shield')p.quiet=2}
 R.hp-=dm;R.hurt+=dm;g.hits++;m.inv=.7;m.ow=.25;g.shake=Math.max(g.shake,7);g.ev.push('ow');g.fx.push({k:'num',x:m.x,y:m.y-40,v:dm,t:0,me:1});
 if(R.hero==='pig')g.run=g.run>>1;
 for(const x of on(R)){const e=E[x.err]||{};if(x.id==='gob')pulse(g,x.q,x.r,2*lvl(R,x)*(e.m||1),1);if(e.venge)trig(g,{p:x,pow:3,ink:[]},1)}
 if(R.hp<=0){
  const f=on(R).find(x=>x.id==='phyl');
  if(f){R.parts=R.parts.filter(x=>x!==f);wake(R);g.st=stats(R);R.hp=g.st.hp*.5;m.inv=2.5;g.ev.push('saved');boom(g,m.x,m.y,260,'holyring');for(const e of g.foes)hurt(g,e,60*g.hpM*.3,{kb:500,x:m.x,y:m.y})}
  else if(R.skin>0){R.skin=0;R.hp=1;m.inv=2.5;g.ev.push('saved')}
  else{R.hp=0;g.phase='dead';g.ev.push('dead')}
 }
 return true;
}
/* ---- the heartbeat ---- */
function beat(g,mul=1){
 const R=g.R,m=g.me;g.beats++;let p=mul*(R.hero==='snail'?2:1);
 if(R.gl.beat4&&g.beats%4===0)p*=2;if(R.hero==='pig'){p*=1+.03*Math.min(30,g.run);g.run++}
 if(g.illT>0)p*=1.5;
 const md=on(R).filter(x=>x.id==='mandr');if(md.length&&m.still>.25)p*=1+.5*md.reduce((s,x)=>s+lvl(R,x),0);
 for(const x of on(R))if(x.quiet>0)x.quiet--;
 m.thump=1;g.ev.push('beat');
 if(R.hero==='twin'){pulse(g,0,0,p,0,g.half);g.half*=-1}else pulse(g,0,0,p,0);
 for(const x of on(R)){if(x.id==='rope'&&g.beats%3===0)pulse(g,x.q,x.r,p*lvl(R,x),1);if(x.id==='heart2')g.q.push({t:g.t+Math.max(.15,(g.st.beat||.9)*.5),from:x,pow:p*.6*(1+.5*(lvl(R,x)-1))})}
}
function pulse(g,q,r,pow,gen=0,half){
 if(gen>2||g.q.length>500||(g.pc=(g.pc||0)+1)>45)return;
 const st=plan(g.R,q,r,pow,{live:1,kills:g.kills,half});let end=0,last;
 for(const s of st){g.q.push({t:g.t+.05+s.l*.075,s,gen});if(s.l>=end){end=s.l;last=s}}
 if(g.R.gl.tail&&gen===0&&last)g.q.push({t:g.t+.1+end*.075,from:last.p,pow:pow*.4,gen:1});
}
function posOf(g,p){return[g.me.x+px(p.q,p.r)*g.me.fx,g.me.y+py(p.r)]}
function trig(g,s,gen){
 const p=s.p,R=g.R;if(!R.parts.includes(p))return;p.lit=1;p.lp=s.pow;p.li=s.ink;g.ev.push(['part',p,s.pow]);
 if(s.pow>(R.maxPow||0))R.maxPow=s.pow;
 if(p.quiet>0)return;
 let id=p.id,mm=1;const d=P[id],e=E[p.err]||{};
 if(id==='mirror'&&gen<2)pulse(g,p.q,p.r,s.pow*.5*(1+.4*(lvl(R,p)*(e.m||1)-1)),gen+1);
 if(id==='leech')heal(g,s.pow*lvl(R,p)*.9*(e.m||1));
 if(id==='mimic'){const c=mimicOf(R,p);if(!c)return;id=c.id;mm=.7}
 if(P[id].k!=='w')return;
 const ink=[...s.ink];for(const i of[P[id].ink,e.ink])if(i&&!ink.includes(i))ink.push(i);
 p.cnt=(p.cnt||0)+1;let n=1+(e.tw||0)+(rnd()<.1*(R.gl.dup||0)?1:0);
 const dm=P[id].d*partM(R,p)*mm*s.pow*g.st.dmg*(e.feast&&p.cnt%4===0?4:1);
 const go=()=>{if(g.phase!=='fight')return;const[x,y]=posOf(g,p);FIRE[id](g,{p,x,y,dmg:dm,ink,ar:1+.25*(R.gl.area||0),mu:R.gl.multi||0,pc:2*(R.gl.pierce||0),pr:n=>R.pairs.includes(n)})};
 go();if(n>1)g.q.push({t:g.t+.13,fn:go});
 if(e.bite&&rnd()<.07&&R.hp>6)R.hp--;
}
/* ---- helpers for weapons ---- */
const near=(g,x,y,rg=420,not)=>{let b=null,v=rg;for(const e of g.foes){if(e.gone||e.z>30||e.under||e.down>0||(not&&not.includes(e)))continue;const d=hyp(e.x-x,e.y-y)-e.r;if(d<v){v=d;b=e}}return b};
const tough=g=>{let b=null;for(const e of g.foes)if(!e.gone&&!e.par&&!e.under&&!(e.down>0)&&(!b||e.hp>b.hp))b=e;return b};
const all=(g,x,y,r,f)=>{for(const e of g.foes)if(!e.gone&&!e.under&&!(e.down>0)&&hyp(e.x-x,e.y-y)<r+e.r)f(e)};
const hop=(o,x)=>({part:o.p,ink:o.ink,x:o.x,y:o.y,...x});
const shot=(g,o,k,a,sp,x)=>{if(g.shots.length<240)g.shots.push({k,x:o.x,y:o.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,a,r:9,dmg:o.dmg,ink:o.ink,p:o.p,life:1.4,pc:o.pc,seen:[],t:0,...x})};
const zone=(g,z)=>{if(g.zones.length<70)g.zones.push({t:0,tk:0,...z})};
const fan=(g,o,k,n,spr,sp,x,tg)=>{const t=tg||near(g,o.x,o.y,560);if(!t)return;const a=Math.atan2(t.y-o.y,t.x-o.x);for(let i=0;i<n;i++)shot(g,o,k,a+(i-(n-1)/2)*spr,sp,x)};
const front=(g,o)=>{const t=near(g,o.x,o.y,330);return t?Math.atan2(t.y-o.y,t.x-o.x):g.me.fx<0?Math.PI:0};
const adiff=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
const cone=(g,o,r,w,k,x)=>{const a=front(g,o);g.fx.push({k,x:o.x,y:o.y,a,r,w,t:0});all(g,o.x,o.y,r,e=>{if(adiff(Math.atan2(e.y-o.y,e.x-o.x),a)<w+e.r/(hyp(e.x-o.x,e.y-o.y)+1))hurt(g,e,o.dmg,hop(o,x))})};
const blast=(g,x,y,r,dmg,o,k='boom')=>{boom(g,x,y,r,k);all(g,x,y,r,e=>hurt(g,e,dmg,{part:o.p,ink:o.ink,x,y,kb:220}))};
const FIRE={
 fork(g,o){const T=o.pr('Torch and Pitchfork');if(T&&!o.ink.includes('burn'))o.ink.push('burn');const t=near(g,o.x,o.y,T?250:135);if(!t)return;const a=Math.atan2(t.y-o.y,t.x-o.x),L=T?270:155;g.fx.push({k:'stab',x:o.x,y:o.y,a,r:L,t:0});all(g,o.x+Math.cos(a)*L/2,o.y+Math.sin(a)*L/2,L/2,e=>{const dx=e.x-o.x,dy=e.y-o.y;if(Math.abs(-Math.sin(a)*dx+Math.cos(a)*dy)<18+e.r)hurt(g,e,o.dmg,hop(o,{kb:260}))})},
 axe(g,o){fan(g,o,'axe',1+o.mu+(o.pr('The Hares Are Marching')?1:0),.4,430,{r:15,pc:99,ret:1,life:1.5})},
 bow(g,o){const n=1+o.mu;fan(g,o,'arrow',n,.16,760,{pc:o.pc,life:.9,mk:o.pr('Night Watch')})},
 trump(g,o){cone(g,o,(150+(g.R.gl.music?30:0))*o.ar*(o.pr('Fortissimo')?1.7:1),.62,'toot',{kb:430})},
 frog(g,o){const n=o.pr('The Frog Prince')?3:1;let not=[];for(let i=0;i<n;i++){const t=near(g,o.x,o.y,360,not);if(!t)return;not.push(t);g.fx.push({k:'tongue',x:o.x,y:o.y,x2:t.x,y2:t.y,t:0});hurt(g,t,o.dmg,hop(o));if(!t.boss&&!t.par){const a=Math.atan2(o.y-t.y,o.x-t.x);t.kx=Math.cos(a)*420;t.ky=Math.sin(a)*420;t.stun=.35}}},
 goose(g,o){if(o.pr('The Fire Goose')&&!o.ink.includes('burn'))o.ink.push('burn');for(let i=0;i<1+o.mu;i++)shot(g,o,'goose',rnd(TAU),300,{r:14,home:5,life:3.2,pc:1+o.pc})},
 bees(g,o){for(let i=0;i<2+o.mu+(o.pr('Wildflowers')?2:0);i++)shot(g,o,'bee',rnd(TAU),250,{r:8,home:7,life:4,pc:2+o.pc,again:.35})},
 candle(g,o){const t=near(g,o.x,o.y,380);if(t)zone(g,{k:'fire',x:t.x,y:t.y,r:46*o.ar,life:2.2,dmg:o.dmg,ink:o.ink,p:o.p,ev:.4})},
 bomb(g,o){let b=null,v=0;for(const e of g.foes){if(e.gone||e.under||hyp(e.x-o.x,e.y-o.y)>520)continue;let c=0;for(const f of g.foes)if(hyp(f.x-e.x,f.y-e.y)<80)c++;if(c>v){v=c;b=e}}if(!b)return;
  g.q.push({t:g.t+.5,fn:()=>{blast(g,b.x2,b.y2,78*o.ar,o.dmg,o);if(o.pr('Act of God'))smite(g,b.x2,b.y2,o.dmg*.6,{...o,ink:['gold']})}});b={x2:b.x,y2:b.y};g.fx.push({k:'lob',x:o.x,y:o.y,x2:b.x2,y2:b.y2,t:0,d:.5})},
 harp(g,o){fan(g,o,'note',3+o.mu,.3,400,{r:12+(g.R.gl.music?4:0),pc:99,life:1})},
 bell(g,o){const r=(125+(g.R.gl.music?35:0))*o.ar;boom(g,o.x,o.y,r,'ring');all(g,o.x,o.y,r,e=>hurt(g,e,o.dmg,hop(o,{kb:120})))},
 eye(g,o){const a0=front(g,o);for(const a of o.pr('Vanity')?[a0,a0+Math.PI]:[a0]){const L=620;g.fx.push({k:'beam',x:o.x,y:o.y,a,r:L,t:0});for(const e of g.foes){if(e.gone||e.under)continue;const dx=e.x-o.x,dy=e.y-o.y,u=dx*Math.cos(a)+dy*Math.sin(a);if(u>0&&u<L&&Math.abs(-Math.sin(a)*dx+Math.cos(a)*dy)<e.r+9)hurt(g,e,o.dmg,hop(o))}}},
 adder(g,o){fan(g,o,'spit',(o.pr('The Apple')?3:1)+o.mu,.2,480,{r:9,pc:o.pc,life:1})},
 cat(g,o){let n=3+(o.pr('His Grace')?3:0),not=[];while(n--){const t=near(g,o.x,o.y,130*o.ar,not);if(!t)break;not.push(t);g.fx.push({k:'claw',x:t.x,y:t.y,r:t.r+10,a:rnd(-.5,.5),t:0});hurt(g,t,o.dmg,hop(o,{kb:60}))}},
 fish(g,o){const a=front(g,o);for(let i=0;i<4+o.mu;i++)shot(g,o,'drop',a+rnd(-.16,.16),rnd(400,520),{r:9,pc:2+o.pc,life:.75,kb:150})},
 drake(g,o){cone(g,o,170*o.ar,.5,'flame',{})},
 hedge(g,o){const n=(8+o.mu*2)*(o.pr('Roll Over')?2:1),a=rnd(TAU);for(let i=0;i<n;i++)shot(g,o,'quill',a+i/n*TAU,540,{r:6,life:.55,pc:o.pc})},
 owl(g,o){const t=tough(g);if(t){t.mark=4;boom(g,t.x,t.y,t.r*2,'hoot');hurt(g,t,o.dmg,hop(o))}},
 skull(g,o){const mx=5+(o.pr('The King Is Dead')?4:0);const s={dmg:o.dmg,ink:o.ink,p:o.p,life:9,k:'skull',hit:new Map()};if(g.skulls.length>=mx){g.skulls.sort((a,b)=>a.dmg-b.dmg);if(g.skulls[0].dmg<=o.dmg)g.skulls[0]=s;else g.skulls[0].life=9}else g.skulls.push(s)},
 psalt(g,o){const l=g.foes.filter(e=>!e.gone&&!e.under&&!e.par);for(let i=0;i<2+o.mu+(o.pr('Marginal Reading')?3:0)&&l.length;i++){const e=l.length>1?l.splice(Math.random()*l.length|0,1)[0]:l[0];smite(g,e.x,e.y,o.dmg,o)}},
 barrel(g,o){shot(g,o,'barrel',g.me.fx<0?Math.PI:0,330,{r:o.pr('Last Orders')?52:27,pc:99,life:2.2,kb:260,bar:1})},
 hand(g,o){const t=tough(g);if(!t)return;g.fx.push({k:'point',x:t.x,y:t.y,t:0});g.q.push({t:g.t+.22,fn:()=>{hurt(g,t,o.dmg,{part:o.p,ink:o.ink});if(o.pr('Pull My Finger'))blast(g,t.x,t.y,90*o.ar,o.dmg*.6,o,'toxic')}})},
 inkh(g,o){const t=near(g,o.x,o.y,380)||g.me;zone(g,{k:'ink',x:t.x,y:t.y,r:72*o.ar,life:2.6,dmg:o.dmg,ink:o.ink,p:o.p,ev:.5,slow:.5})},
 wheel(g,o){for(let i=0;i<1+o.mu;i++)shot(g,o,'wheel',rnd(TAU),0,{r:20,pc:99,life:2.6,spi:1,an:rnd(TAU),again:.5})},
 egg(g,o){const x=o.x,y=o.y;g.fx.push({k:'egg',x,y,t:0,d:2});g.q.push({t:g.t+2,fn:()=>{blast(g,x,y,92*o.ar,o.dmg,o,'yolk');if(o.pr('Parental Leave'))shot(g,{...o,x,y,dmg:o.dmg*.5},'goose',rnd(TAU),300,{r:14,home:5,life:3,pc:1})}})},
 pot(g,o){o.p.simmer=(o.p.simmer||0)+1;if(o.p.simmer>=4){o.p.simmer=0;blast(g,o.x,o.y,165*o.ar,o.dmg*1.6,o,'toxic');zone(g,{k:'goo',x:o.x,y:o.y,r:100*o.ar,life:3,dmg:o.dmg*.12,ink:['pois'],p:o.p,ev:.5});if(o.pr('Bad Medicine'))heal(g,6)}},
 boar(g,o){cone(g,o,112*o.ar,.85,'gore',{kb:330})},
 moth(g,o){const c=o.pr('Like a Moth');if(c&&!o.ink.includes('burn'))o.ink.push('burn');for(let i=0;i<2+o.mu+(c?2:0);i++)shot(g,o,'moth',rnd(TAU),150,{r:11,home:3.2,life:5,pc:1+o.pc})},
 bolt(g,o){let x=o.x,y=o.y,n=5+o.mu+(o.pr('A Poor Choice of Weather')?4:0),not=[],pts=[[x,y]];while(n--){const t=near(g,x,y,not.length?190:420,not);if(!t)break;not.push(t);x=t.x;y=t.y;pts.push([x,y])}if(not.length)g.fx.push({k:'zap',pts,t:0});for(const e of not)hurt(g,e,o.dmg,hop(o))},
 scythe(g,o){const r=150*o.ar;g.fx.push({k:'sweep',x:o.x,y:o.y,r,t:0});const rp=o.pr('Danse Macabre')?.3:.15;all(g,o.x,o.y,r,e=>hurt(g,e,o.dmg,hop(o,{kb:150,reap:rp})))},
 sun(g,o){const a=rnd(TAU);for(let i=0;i<12+o.mu*3;i++)shot(g,o,'ray',a+i/(12+o.mu*3)*TAU,470,{r:9,life:.8,pc:1+o.pc})}
};
function smite(g,x,y,dmg,o){boom(g,x,y,50*o.ar,'smite');all(g,x,y,50*o.ar,e=>hurt(g,e,dmg,{part:o.p,ink:o.ink}))}
/* ---- enemy attacks ---- */
const es=(g,x,y,a,sp,o={})=>{if(g.eshots.length<170)g.eshots.push({x,y,vx:Math.cos(a)*sp*(g.R.gl.slow?.75:1),vy:Math.sin(a)*sp*(g.R.gl.slow?.75:1),a,r:8,dmg:8*g.dmM,life:4.5,k:'seed',t:0,...o})};
const warn=(g,w)=>g.warns.push({t:0,d:.8,dmg:10*g.dmM,...w});
const toMe=(g,e)=>Math.atan2(g.me.y-e.y,g.me.x-e.x);
function go(g,e,a,sp,dt){const s=sp*(e.slow?.55:1)*(1-Math.min(.45,e.chill/200));e.x+=Math.cos(a)*s*dt;e.y+=Math.sin(a)*s*dt;if(Math.abs(Math.cos(a))>.2)e.f=Math.cos(a)>0?1:-1;e.mv=1}
const AI={
 seg(){},
 chase(g,e,dt){go(g,e,toMe(g,e)+Math.sin(g.t*2+e.born*9)*.35,e.sp,dt)},
 hop(g,e,dt){e.t-=dt;if(e.s===0){if(e.t<=0){e.s=1;e.t=.38;e.a=toMe(g,e)+rnd(-.4,.4)}}else{go(g,e,e.a,e.sp*2.5,dt);e.z=Math.sin((1-e.t/.38)*Math.PI)*22;if(e.t<=0){e.s=0;e.z=0;e.t=rnd(.25,.6)}}},
 flock(g,e,dt){if(e.a===undefined)e.a=toMe(g,e);const w=toMe(g,e),d=Math.atan2(Math.sin(w-e.a),Math.cos(w-e.a));e.a+=cl(d,-2.4*dt,2.4*dt);go(g,e,e.a,e.sp,dt)},
 shoot(g,e,dt){const d=hyp(g.me.x-e.x,g.me.y-e.y),a=toMe(g,e);e.t-=dt;if(e.s===1){e.f=Math.cos(a)>0?1:-1;if(e.t<=0){es(g,e.x,e.y,a,300,{k:'arrow',dmg:e.dmg});e.s=0;e.t=rnd(1.4,2.3)}return}if(d>290)go(g,e,a,e.sp,dt);else if(d<170)go(g,e,a+Math.PI,e.sp,dt);else go(g,e,a+1.5,e.sp*.5,dt);if(e.t<=0&&d<420){e.s=1;e.t=.5}},
 cone(g,e,dt){const d=hyp(g.me.x-e.x,g.me.y-e.y),a=toMe(g,e);e.t-=dt;if(e.s===1){if(e.t<=0){e.s=0;e.t=rnd(1.8,2.6)}return}go(g,e,a,d>120?e.sp:e.sp*.2,dt);if(e.t<=0&&d<190){e.s=1;e.t=.85;e.f=Math.cos(a)>0?1:-1;warn(g,{k:'cone',x:e.x,y:e.y,a,r:190,w:.45,d:.75,dmg:e.dmg*1.2,own:e,fx:'toot'})}},
 leap(g,e,dt){e.t-=dt;if(e.s===0){if(e.t<=0){const d=Math.min(230,hyp(g.me.x-e.x,g.me.y-e.y)),a=toMe(g,e);e.s=1;e.t=.75;e.x0=e.x;e.y0=e.y;e.x1=e.x+Math.cos(a)*d;e.y1=e.y+Math.sin(a)*d;e.f=Math.cos(a)>0?1:-1;warn(g,{k:'circ',x:e.x1,y:e.y1,r:48,d:.75,dmg:e.dmg*1.2,own:e})}}else{const u=1-Math.max(0,e.t)/.75;if(u>.35){const v=(u-.35)/.65;e.x=e.x0+(e.x1-e.x0)*v;e.y=e.y0+(e.y1-e.y0)*v;e.z=Math.sin(v*Math.PI)*70}if(e.t<=0){e.s=0;e.z=0;e.t=rnd(.8,1.7)}}},
 rise(g,e,dt){AI.chase(g,e,dt)},
 charge(g,e,dt){e.t-=dt;const a=toMe(g,e);if(e.s===0){go(g,e,a,e.sp,dt);if(e.t<=0&&hyp(g.me.x-e.x,g.me.y-e.y)<330){e.s=1;e.t=.65;e.a=a;e.f=Math.cos(a)>0?1:-1;warn(g,{k:'line',x:e.x,y:e.y,a,r:340,w:24,d:.65,dmg:0})}}else if(e.s===1){if(e.t<=0){e.s=2;e.t=.55}}else{go(g,e,e.a,620,dt);if(e.t<=0){e.s=0;e.t=rnd(1.6,2.6)}}},
 blink(g,e,dt){e.t-=dt;if(e.s===0){go(g,e,toMe(g,e)+1.4,e.sp,dt);if(e.t<=0){e.s=1;e.t=.5}}else if(e.t<=0){const n=7;for(let i=0;i<n;i++)es(g,e.x,e.y,toMe(g,e)+i/n*TAU,170,{k:'feather',dmg:e.dmg});e.s=0;e.t=rnd(2.2,3.2);boom(g,e.x,e.y,30,'puff');const a=rnd(TAU);e.x=cl(g.me.x+Math.cos(a)*240,50,g.W-50);e.y=cl(g.me.y+Math.sin(a)*240,60,g.H-50);boom(g,e.x,e.y,30,'puff')}},
 bless(g,e,dt){e.t-=dt;const d=hyp(g.me.x-e.x,g.me.y-e.y);go(g,e,toMe(g,e)+(d<260?Math.PI:1.2),e.sp,dt);if(e.t<=0){e.t=2.6;boom(g,e.x,e.y,170,'holyring');for(const f of g.foes)if(f!==e&&!f.par&&hyp(f.x-e.x,f.y-e.y)<170){f.guard=2.5;f.hp=Math.min(f.mhp,f.hp+f.mhp*.12)}}},
 ring(g,e,dt){e.t-=dt;if(e.s===0){go(g,e,toMe(g,e),e.sp,dt);if(e.t<=0){e.s=1;e.t=.7}}else if(e.t<=0){for(let i=0;i<10;i++)es(g,e.x,e.y,i/10*TAU+e.born,150,{k:'note',dmg:e.dmg});e.s=0;e.t=rnd(2.2,3)}},
 roll(g,e,dt){e.t-=dt;if(e.s===0){if(e.t<=0){e.s=1;e.t=1.9;e.a=toMe(g,e)+rnd(-.3,.3)}}else{go(g,e,e.a,e.sp*1.25,dt);if(e.x<e.r+14||e.x>g.W-e.r-14)e.a=Math.PI-e.a;if(e.y<e.r+20||e.y>g.H-e.r-14)e.a=-e.a;e.x=cl(e.x,e.r+15,g.W-e.r-15);e.y=cl(e.y,e.r+21,g.H-e.r-15);if(e.t<=0){e.s=0;e.t=rnd(.6,1.1)}}},
 fire(g,e,dt){const d=hyp(g.me.x-e.x,g.me.y-e.y);go(g,e,toMe(g,e)+(d<200?Math.PI:d>320?0:1.5),e.sp,dt);e.t-=dt;if(e.t<=0){e.t=rnd(2,2.8);warn(g,{k:'circ',x:g.me.x+g.me.vx*.4,y:g.me.y+g.me.vy*.4,r:52,d:.85,dmg:e.dmg,fire:1,own:e,lob:[e.x,e.y]})}},
 stomp(g,e,dt){e.t-=dt;const d=hyp(g.me.x-e.x,g.me.y-e.y);if(e.s===1){if(e.t<=0){e.s=0;e.t=rnd(1.2,1.8)}return}go(g,e,toMe(g,e),e.sp,dt);if(e.t<=0&&d<150){e.s=1;e.t=.95;warn(g,{k:'circ',x:e.x,y:e.y,r:140,d:.9,dmg:e.dmg*1.2,own:e})}},
 blot(g,e,dt){AI.chase(g,e,dt)},
 breath(g,e,dt){e.t-=dt;const d=hyp(g.me.x-e.x,g.me.y-e.y),a=toMe(g,e);if(e.s===1){if(e.t<=0){e.s=0;e.t=rnd(1.6,2.4)}return}go(g,e,a+(d<150?2:.3),e.sp,dt);if(e.t<=0&&d<260){e.s=1;e.t=1;e.f=Math.cos(a)>0?1:-1;warn(g,{k:'cone',x:e.x,y:e.y,a,r:250,w:.36,d:.85,dmg:e.dmg*1.3,own:e,fx:'flame'})}},
 boss_snail(g,e,dt){
  e.t-=dt;const hd=e.hp/e.mhp,a=toMe(g,e);
  if(e.s===0){go(g,e,a,e.sp*(hd<.5?1.5:1),dt);e.tk-=dt;if(e.tk<=0){e.tk=.5;g.zones.push({k:'slime',x:e.x,y:e.y+20,r:44,life:5,t:0,foe:1,slow:1,dmg:0,tk:0})}
   if(e.t<=0){const k=e.ph++%3;if(k===0){e.s=1;e.t=.8;e.a=a;warn(g,{k:'line',x:e.x,y:e.y,a,r:640,w:56,d:.8,dmg:0})}
    if(k===1){e.s=3;e.t=.7;e.a=a}
    if(k===2){for(let i=0;i<(hd<.5?4:3);i++)call(g,pick(['snailk','hare','hare']),.7,0,e.x+rnd(-140,140),e.y+rnd(-90,120));e.t=1.6}}}
  else if(e.s===1){if(e.t<=0){e.s=2;e.t=.75}}
  else if(e.s===2){go(g,e,e.a,720,dt);if(e.t<=0||e.x<e.r||e.x>g.W-e.r||e.y<e.r||e.y>g.H-e.r){e.s=0;e.t=1.5;g.shake=8;for(let i=0;i<10;i++)es(g,e.x,e.y,i/10*TAU,170,{dmg:10})}}
  else if(e.s===3){e.guard=.2;if(e.t<=0){e.s=4;e.t=3.4}}
  else{e.guard=.2;go(g,e,e.a,330,dt);e.spin=(e.spin||0)+dt*14;if(e.x<e.r+8||e.x>g.W-e.r-8){e.a=Math.PI-e.a;g.shake=5;burst(g,e,hd<.5?8:5)}if(e.y<e.r+8||e.y>g.H-e.r-8){e.a=-e.a;g.shake=5;burst(g,e,hd<.5?8:5)}e.x=cl(e.x,e.r+9,g.W-e.r-9);e.y=cl(e.y,e.r+9,g.H-e.r-9);if(e.t<=0){e.s=0;e.t=1.9;e.spin=0}}},
 boss_king(g,e,dt){
  e.t-=dt;const hd=e.hp/e.mhp,fast=hd<.5?.72:1;
  if(e.s===0){go(g,e,toMe(g,e),e.sp*.6,dt);if(e.t<=0){const k=[0,1,0,2,3][e.ph++%5];
    if(k===0){e.s=1;e.n=hd<.5?4:3;e.t=0}
    if(k===1){e.s=2;e.t=.5}
    if(k===2){const row=hd<.5?3:2;for(let i=0;i<row;i++){const v=rnd()<.5,c=cl((v?g.me.x:g.me.y)+(i-(row-1)/2)*rnd(110,180),60,(v?g.W:g.H)-60);warn(g,{k:'line',x:v?c:0,y:v?0:c,a:v?Math.PI/2:0,r:v?g.H:g.W,w:40,d:1.15+i*.25,dmg:0,march:1})}e.t=2.4*fast}
    if(k===3){for(let i=0;i<5;i++)call(g,pick(['hare','hare','dogk']),.7);e.t=2*fast}}}
  else if(e.s===1){if(e.t<=0&&!e.air){if(e.n--<=0){e.s=0;e.t=1.3*fast;return}e.air=1;e.t=.8*fast;e.td=e.t;e.x0=e.x;e.y0=e.y;e.x1=cl(g.me.x+g.me.vx*.25,60,g.W-60);e.y1=cl(g.me.y+g.me.vy*.25,60,g.H-60);e.f=e.x1>e.x?1:-1;warn(g,{k:'circ',x:e.x1,y:e.y1,r:92,d:e.t,dmg:e.dmg,own:e})}
   else if(e.air){const u=1-Math.max(0,e.t)/e.td;e.x=e.x0+(e.x1-e.x0)*u;e.y=e.y0+(e.y1-e.y0)*u;e.z=Math.sin(u*Math.PI)*130;if(e.t<=0){e.air=0;e.z=0;e.t=.18;g.shake=9;if(hd<.5)burst(g,e,7)}}}
  else if(e.s===2&&e.t<=0){const a=toMe(g,e);for(let i=-3;i<=3;i++)es(g,e.x,e.y,a+i*.22,290,{k:'axe',r:13,dmg:e.dmg*.7,life:3});e.s=(e.rep=(e.rep||0)+1)%(hd<.5?3:2)?2:0;e.t=e.s?.55:1.2*fast}},
 boss_worm(g,e,dt){
  e.t-=dt;const hd=e.hp/e.mhp,sp=e.sp*(hd<.5?1.3:1);
  if(e.s===0){const w=toMe(g,e),d=Math.atan2(Math.sin(w-e.dir),Math.cos(w-e.dir));e.dir+=cl(d,-1.7*dt,1.7*dt)+Math.sin(g.t*3)*.012;e.x+=Math.cos(e.dir)*sp*dt;e.y+=Math.sin(e.dir)*sp*dt;
   e.tk-=dt;if(e.tk<=0){e.tk=hd<.5?1.5:2.1;const a=toMe(g,e);for(let i=-2;i<=2;i++)es(g,e.x,e.y,a+i*.26,210,{k:'letter',l:pick('ABCDEFGHMNOPQRS'.split('')),r:11,dmg:e.dmg*.6})}
   if(e.t<=0){e.s=1;e.t=1.3;e.under=1;g.ev.push('dig');boom(g,e.x,e.y,60,'puff')}}
  else if(e.s===1){if(e.t<=0){if((e.ph++%3)===2){e.s=0;e.t=6;e.under=0;e.x=e.x1;e.y=e.y1;e.trail.length=0;e.dir=toMe(g,e)}
    else{e.s=2;e.t=.95;e.x1=cl(g.me.x+g.me.vx*.3,70,g.W-70);e.y1=cl(g.me.y+g.me.vy*.3,70,g.H-70);warn(g,{k:'circ',x:e.x1,y:e.y1,r:86,d:.95,dmg:e.dmg,hole:1})}}}
  else if(e.t<=0){e.x=e.x1;e.y=e.y1;g.shake=9;burst(g,e,hd<.5?14:10,'letter');e.s=1;e.t=.25;if(e.ph%3===2){e.t=0}}
  e.f=Math.cos(e.dir)>0?1:-1;
  if(!e.under){e.trail.unshift([e.x,e.y]);if(e.trail.length>400)e.trail.length=400}
  let k=0,acc=0;for(const s of e.seg){s.under=e.under;if(e.under){s.x=e.x;s.y=e.y;continue}const want=(s.n+1)*36;while(k<e.trail.length-1&&acc<want){acc+=hyp(e.trail[k][0]-e.trail[k+1][0],e.trail[k][1]-e.trail[k+1][1]);k++}const p=e.trail[k]||[e.x,e.y];s.x=p[0];s.y=p[1]}},
 boss_hand(g,e,dt){
  e.t-=dt;const hd=e.hp/e.mhp,p3=hd<.34,p2=hd<.67,f=(p3?.68:p2?.82:1)*(g.R.pen>=10?.85:1);
  const tx=e.tx===undefined?g.W/2:e.tx,ty=e.ty===undefined?g.H*.22:e.ty,dx=tx-e.x,dy=ty-e.y;e.x+=dx*Math.min(1,dt*3.2);e.y+=dy*Math.min(1,dt*3.2);
  if(p2&&!e.p2){e.p2=1;g.ev.push('phase');g.shake=12}if(p3&&!e.p3){e.p3=1;g.ev.push('phase');g.shake=14}
  if(e.t<=0){const ks=p3?[0,3,1,4,0,2,3]:p2?[0,1,3,2,4]:[0,1,2,1],k=ks[e.ph++%ks.length];e.act=k;
   if(k===0){const n=p3?6:p2?5:4;for(let i=0;i<n;i++){const y=cl(g.me.y+(i?rnd(-g.H*.4,g.H*.4):0),50,g.H-40),a=rnd(-.22,.22);warn(g,{k:'line',x:-20,y:y-Math.tan(a)*g.W/2,a,r:g.W*1.2,w:22,d:.95*f+i*.2,dmg:e.dmg,strike:1})}e.tx=g.W*rnd(.3,.7);e.ty=g.H*rnd(.2,.4);e.t=(1.5+n*.2)*f}
   if(k===1){for(let i=0;i<(p3?9:p2?7:5);i++)warn(g,{k:'circ',x:cl(g.me.x+(i?rnd(-260,260):0),40,g.W-40),y:cl(g.me.y+(i?rnd(-260,260):0),50,g.H-40),r:58,d:(.8+i*.14)*f,dmg:e.dmg,blot:1});e.t=2.1*f}
   if(k===2){e.tx=rnd(g.W*.25,g.W*.75);e.ty=rnd(g.H*.25,g.H*.6);const w=pick([['skel','skel','skel'],['hare','hare','hare','hare'],['fox','owly'],['wyrm'],['snailk','snailk']]);w.forEach((m,i)=>call(g,m,.9+i*.25,0,e.tx+rnd(-120,120),e.ty+rnd(-60,160)));e.t=2.4*f}
   if(k===3){const n=p3?3:2;for(let i=0;i<n;i++)g.q.push({t:g.t+i*.75*f,fn:()=>{if(e.gone||g.phase!=='fight')return;e.tx=cl(g.me.x,80,g.W-80);e.ty=cl(g.me.y,80,g.H-80);warn(g,{k:'circ',x:e.tx,y:e.ty,r:105,d:.7*f,dmg:e.dmg*1.2,own:e,jab:1})}});e.t=(n*.75+1.1)*f}
   if(k===4){const v=rnd()<.5,n=p3?9:7,gap=1+(Math.random()*(n-2)|0),L=v?g.W:g.H;for(let i=0;i<n;i++)if(i!==gap&&i!==gap+(rnd()<.5?1:-1)){const c=(i+.5)*L/n;warn(g,{k:'line',x:v?c:0,y:v?0:c,a:v?Math.PI/2:0,r:v?g.H:g.W,w:L/n/2-5,d:1.5*f,dmg:e.dmg*1.1,erase:1})}e.t=2.3*f}}}
};
const burst=(g,e,n,k='seed')=>{const a=rnd(TAU);for(let i=0;i<n;i++)es(g,e.x,e.y,a+i/n*TAU,200,{k,l:k==='letter'?pick('ABCDEGHMORS'.split('')):0,r:k==='letter'?11:8,dmg:e.dmg*.6})};
/* which body part is at x,y (with radius)? */
function touch(g,x,y,r){const m=g.me,dx=x-m.x,dy=y-m.y;if(dx*dx+dy*dy>(g.rad+r)**2)return null;let b=null,v=r+17;const d0=hyp(dx,dy);if(d0<v){v=d0;b='heart'}for(const p of g.on){const d=hyp(dx-px(p.q,p.r)*m.fx,dy-py(p.r));if(d<v){v=d;b=p}}return b}
/* ---- one step ---- inp: {x,y,leap,ill} */
function step(g,dt,inp){
 const R=g.R,m=g.me,gl=R.gl;g.t+=dt;R.time+=dt;g.nn=Math.max(0,(g.nn||0)-dt*40);g.pc=Math.max(0,(g.pc||0)-dt*45);
 g.on=on(R);g.rad=20;for(const p of g.on)g.rad=Math.max(g.rad,hyp(px(p.q,p.r),py(p.r))+20);
 if((g.sT=(g.sT||0)-dt)<=0){g.sT=.5;g.st=stats(R)}
 const st=g.st;
 /* me */
 m.inv-=dt;m.lt-=dt;m.ow-=dt;m.thump=Math.max(0,(m.thump||0)-dt*4);if(m.hide>0)m.hide-=dt;
 const cdL=1.7/st.leap;m.lcd-=dt;if(m.lcd<=0&&m.lch<1+(gl.leap2?1:0)){m.lch++;m.lcd=cdL}
 let ix=inp.x||0,iy=inp.y||0;const il=hyp(ix,iy);if(il>1){ix/=il;iy/=il}
 let slow=1;for(const z of g.zones)if(z.slow&&z.foe&&hyp(z.x-m.x,z.y-m.y)<z.r)slow=.55;
 if(inp.leap&&m.lch>0&&m.lt<=0&&!(m.hide>0)&&g.phase!=='dead'){m.lch--;if(m.lch<1+(gl.leap2?1:0)&&m.lcd<=0)m.lcd=cdL;g.ev.push('leap');
  if(R.hero==='snail'){m.hide=1.5}else{m.lt=.24;m.inv=Math.max(m.inv,.36);m.ld=il>.1?[ix/Math.max(il>1?1:il,.01),iy/Math.max(il>1?1:il,.01)]:[m.f,0];m.land=1}
  if(gl.leapb)beat(g,.8);
  for(const p of g.on){if(p.id==='moon')pulse(g,p.q,p.r,lvl(R,p),1);if((E[p.err]||{}).leap)trig(g,{p,pow:1,ink:[]},1)}}
 let vx,vy;if(m.lt>0){vx=m.ld[0]*820;vy=m.ld[1]*820}else{const s=st.sp*slow*(m.hide>0?0:1);vx=ix*s;vy=iy*s;if(m.land&&m.land--){if(gl.leapd){boom(g,m.x,m.y,120,'boom');all(g,m.x,m.y,120,e=>hurt(g,e,25*gl.leapd*st.dmg*(1+.12*R.depth),{kb:300,x:m.x,y:m.y}))}m.land=0}}
 const k=Math.min(1,dt*(m.lt>0?40:14));m.vx+=(vx-m.vx)*k;m.vy+=(vy-m.vy)*k;{const e=g.rad*.62;m.x=cl(m.x+m.vx*dt,26+e,g.W-26-e);m.y=cl(m.y+m.vy*dt,30+e,g.H-46-e)}
 const sp=hyp(m.vx,m.vy);m.mv=sp;m.walk+=sp*dt*.06;m.still=sp<25?m.still+dt:0;if(Math.abs(ix)>.25)m.f=ix>0?1:-1;m.fx+=(m.f-m.fx)*Math.min(1,dt*12);
 for(const p of g.on)if(p.lit>0)p.lit-=dt*3.6;
 /* illumination */
 if(inp.ill&&g.ill>=100&&g.illT<=0&&g.phase==='fight'){g.ill=0;g.illT=7;g.ev.push('ill');boom(g,m.x,m.y,300,'holyring');m.inv=Math.max(m.inv,1);for(const e of g.foes)if(!e.boss)hurt(g,e,5*g.hpM,{kb:400,x:m.x,y:m.y});g.eshots.length=0}
 const race=g.illT>0?3:1;g.illT-=dt;
 /* heart */
 if(g.phase==='fight'){
  if(R.hero==='hare'){g.hare+=Math.min(sp,400)*dt*race;if(g.hare>=195*st.bm){g.hare=0;beat(g)}}
  else{g.beatT-=dt*race;if(g.beatT<=0){g.beatT+=st.beat;beat(g)}}
  if(R.hero==='bone'&&g.owed>0){g.oT=(g.oT||0)-dt;if(g.oT<=0){g.owed--;g.oT=.24*st.bm;beat(g,.7)}}
 }
 /* queue */
 if(g.q.length){const now=[];g.q=g.q.filter(x=>x.t<=g.t?(now.push(x),0):1);for(const x of now){if(x.s)trig(g,x.s,x.gen);else if(x.fn)x.fn();else if(x.from&&R.parts.includes(x.from)){x.from.lit=1;pulse(g,x.from.q,x.from.r,x.pow,x.gen||1)}}}
 goal(g,dt);
 /* spawns */
 for(const s of g.spawn)if((s.t-=dt)<=0){mob(g,s.id,s.x,s.y,s.el);boom(g,s.x,s.y,28,'puff')}g.spawn=g.spawn.filter(s=>s.t>0);
 /* creatures */
 for(const e of g.foes){if(e.gone)continue;
  e.hit-=dt;e.mark-=dt;if(e.dr)e.dr*=Math.pow(.37,dt);e.holy-=dt;e.guard-=dt;if(e.cim>0)e.cim-=dt;e.mv=0;e.slow=0;
  if(e.burn>0){e.burn-=dt;e.bt=(e.bt||0)-dt;if(e.bt<=0){e.bt=.5;hurt(g,e,e.bd*(e.boss?1:1),{dot:1,col:'#e8371f'});if(e.gone)continue}}else e.bd=0;
  if(e.pois>0){e.pt-=dt;e.qt=(e.qt||0)-dt;if(e.qt<=0){e.qt=.6;hurt(g,e,e.pois*e.pd,{dot:1,col:'#3fa34d'});if(e.gone)continue}if(e.pt<=0){e.pois=0;e.pd=0}}
  if(e.chill>0)e.chill-=dt*8;if(e.reg)e.hp=Math.min(e.mhp,e.hp+e.mhp*e.reg*dt);
  if(e.down>0){e.down-=dt;continue}
  e.x+=e.kx*dt;e.y+=e.ky*dt;const kf=Math.pow(.004,dt);e.kx*=kf;e.ky*=kf;
  if(e.stun>0)e.stun-=dt;
  for(const z of g.zones)if(z.slow&&!z.foe&&hyp(z.x-e.x,z.y-e.y)<z.r+e.r*.5)e.slow=1;
  if(e.frz>0){e.frz-=dt}else if(!(e.stun>0)&&g.phase!=='dead')AI[e.d.b](g,e,dt);
  if(!e.par&&!e.under){e.x=cl(e.x,e.r*.7,g.W-e.r*.7);e.y=cl(e.y,e.r*.7+8,g.H-e.r*.7)}
 }
 /* keep creatures apart */
 const F=g.foes;for(let i=0;i<F.length;i++){const a=F[i];if(a.gone||a.boss||a.par||a.z>10)continue;for(let j=i+1;j<F.length;j++){const b=F[j];if(b.gone||b.par||b.z>10)continue;const dx=b.x-a.x,dy=b.y-a.y,r=(a.r+b.r)*.85;if(Math.abs(dx)<r&&Math.abs(dy)<r){const d=hyp(dx,dy)||1;if(d<r){const u=(r-d)/d*.25;a.x-=dx*u;a.y-=dy*u;if(!b.boss){b.x+=dx*u;b.y+=dy*u}}}}}
 /* touching */
 if(g.phase==='fight')for(const e of F){if(e.gone||e.under||e.down>0||e.z>45||e.frz>0||e.act!==undefined&&e.boss==='hand')continue;const p=touch(g,e.x,e.y,e.r*.8);if(!p)continue;
  const pt=p==='heart'?null:p;
  if(!(e.tc>g.t)){e.tc=g.t+.5;let t=20*(gl.thorn||0)*(1+.12*R.depth);if(pt&&pt.id==='holly')t+=P.holly.d*partM(R,pt)*st.dmg*(1+.1*R.depth);if(t)hurt(g,e,t,{kb:280,x:m.x,y:m.y,part:pt})}
  if(hitMe(g,e.dmg*(e.el==='thorny'?1.5:1),pt,e)&&!e.boss){const a=Math.atan2(e.y-m.y,e.x-m.x);e.kx=Math.cos(a)*330;e.ky=Math.sin(a)*330}}
 /* my shots */
 for(const s of g.shots){s.t+=dt;s.life-=dt;
  if(s.home){if(!s.tg||s.tg.gone||s.tg.under||(s.seen.includes(s.tg)&&!s.again))s.tg=near(g,s.x,s.y,700,s.again?null:s.seen);if(s.tg){const w=Math.atan2(s.tg.y-s.y,s.tg.x-s.x),d=Math.atan2(Math.sin(w-s.a),Math.cos(w-s.a)),v=hyp(s.vx,s.vy);s.a+=cl(d,-s.home*dt,s.home*dt);s.vx=Math.cos(s.a)*v;s.vy=Math.sin(s.a)*v}}
  if(s.ret&&s.t>.55){const a=Math.atan2(m.y-s.y,m.x-s.x);s.vx+=(Math.cos(a)*560-s.vx)*dt*6;s.vy+=(Math.sin(a)*560-s.vy)*dt*6;if(s.ret===1){s.ret=2;s.seen=[]}if(hyp(m.x-s.x,m.y-s.y)<30)s.life=0}
  if(s.spi){s.an+=dt*4.2;const r=40+s.t*92;s.x=m.x+Math.cos(s.an)*r;s.y=m.y+Math.sin(s.an)*r}else{s.x+=s.vx*dt;s.y+=s.vy*dt}
  for(const e of F){if(e.gone||e.under||e.down>0)continue;const d=hyp(e.x-s.x,e.y-e.z*.5-s.y);if(d>e.r+s.r)continue;
   if(s.again){s.hm=s.hm||new Map();if((s.hm.get(e)||0)>g.t)continue;s.hm.set(e,g.t+s.again)}else if(s.seen.includes(e)||(e.par&&s.seen.includes(e.par)))continue;else s.seen.push(e.par||e);
   hurt(g,e,s.dmg*(s.mk&&e.mark>0?2:1),{part:s.p,ink:s.ink,kb:s.kb||70,x:s.x-s.vx*.05,y:s.y-s.vy*.05});
   if(s.pc--<=0){s.life=0;break}}
  if(s.x<-40||s.y<-40||s.x>g.W+40||s.y>g.H+40)s.life=s.ret?s.life:0;
 }g.shots=g.shots.filter(s=>s.life>0);
 /* skulls */
 const ns=g.skulls.length;g.skulls.forEach((s,i)=>{s.life-=dt;const a=g.t*2.6+i/ns*TAU,r=g.rad+42;s.x=m.x+Math.cos(a)*r;s.y=m.y+Math.sin(a)*r*.92;for(const e of F)if(!e.gone&&!e.under&&!(e.down>0)&&hyp(e.x-s.x,e.y-s.y)<e.r+14&&!((s.hit.get(e)||0)>g.t)){s.hit.set(e,g.t+.45);hurt(g,e,s.dmg,{part:s.p,ink:s.ink,kb:90,x:m.x,y:m.y})}});g.skulls=g.skulls.filter(s=>s.life>0);
 /* ground */
 for(const z of g.zones){z.t+=dt;z.life-=dt;z.tk-=dt;if(z.tk<=0&&z.dmg){z.tk=z.ev||.5;if(z.foe){const p=touch(g,z.x,z.y,z.r*.75);if(p)hitMe(g,z.dmg,p==='heart'?null:p)}else all(g,z.x,z.y,z.r,e=>hurt(g,e,z.dmg,{part:z.p,ink:z.ink}))}}g.zones=g.zones.filter(z=>z.life>0);
 /* their shots */
 if(g.phase==='fight')for(const s of g.eshots){s.t+=dt;s.life-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.x<-20||s.y<-20||s.x>g.W+20||s.y>g.H+20)s.life=0;const p=s.life>0&&touch(g,s.x,s.y,s.r);if(p&&!(m.lt>0)){if(p.id==='shield'&&!(p.quiet>0)){s.life=0;boom(g,s.x,s.y,20,'clang');pulse(g,p.q,p.r,.6*lvl(R,p),1);g.ev.push('clang')}else if(m.hide>0||hitMe(g,s.dmg,p==='heart'?null:p))s.life=0}}g.eshots=g.eshots.filter(s=>s.life>0);
 /* warnings come due */
 for(const w of g.warns){w.t+=dt;if(w.own&&(w.own.gone||w.own.frz>0&&!w.own.boss)){w.off=1;continue}
  if(w.t>=w.d){w.off=1;
   if(w.march){const n=Math.ceil(w.r/95);for(let i=0;i<4;i++)es(g,w.x-Math.cos(w.a)*i*55,w.y-Math.sin(w.a)*i*55,w.a,520,{k:'harerun',r:20,dmg:13*g.dmM,life:3.4})}
   if(w.k==='circ'){boom(g,w.x,w.y,w.r,w.fire?'flameup':w.blot?'splat':'thud');const p=touch(g,w.x,w.y,w.r*.82);if(p&&w.dmg)hitMe(g,w.dmg,p==='heart'?null:p);if(w.fire)g.zones.push({k:'efire',x:w.x,y:w.y,r:w.r*.8,life:2.4,t:0,tk:.4,ev:.4,dmg:w.dmg*.6,foe:1});if(w.blot)g.zones.push({k:'slime',x:w.x,y:w.y,r:w.r*.9,life:3.5,t:0,foe:1,slow:1,dmg:0,tk:0,ink:1});if(w.hole)g.zones.push({k:'hole',x:w.x,y:w.y,r:46,life:12,t:0,tk:.6,ev:.3,dmg:9*g.dmM,foe:1});if(w.jab)g.shake=10}
   if(w.k==='line'&&w.dmg){g.fx.push({k:w.erase?'erase':'strike',x:w.x,y:w.y,a:w.a,r:w.r,w:w.w,t:0});g.shake=Math.max(g.shake,5);for(const p of[null,...g.on]){const[x,y]=p?posOf(g,p):[m.x,m.y],dx=x-w.x,dy=y-w.y;if(Math.abs(-Math.sin(w.a)*dx+Math.cos(w.a)*dy)<w.w+10){hitMe(g,w.dmg,p);break}}}
   if(w.k==='cone'){g.fx.push({k:w.fx,x:w.x,y:w.y,a:w.a,r:w.r,w:w.w,t:0,foe:1});for(const p of[null,...g.on]){const[x,y]=p?posOf(g,p):[m.x,m.y],dx=x-w.x,dy=y-w.y,d=hyp(dx,dy);if(d<w.r+10&&adiff(Math.atan2(dy,dx),w.a)<w.w+12/(d+1)){hitMe(g,w.dmg,p);break}}}
  }}g.warns=g.warns.filter(w=>!w.off);
 if(g.tw==='rain'&&g.phase==='fight'&&(g.rT=(g.rT||2)-dt)<=0){g.rT=rnd(1.1,1.7);warn(g,{k:'circ',x:m.x+m.vx*.3+rnd(-40,40),y:m.y+m.vy*.3+rnd(-40,40),r:50,d:1,dmg:9*g.dmM,blot:1})}
 /* gold */
 for(const c of g.coins){c.t+=dt;const d=hyp(m.x-c.x,m.y-c.y);if(c.t>.35&&(d<st.mag+g.rad||g.phase==='clear')){const a=Math.atan2(m.y-c.y,m.x-c.x),v=420+c.t*260;c.vx=Math.cos(a)*v;c.vy=Math.sin(a)*v;if(d<26){c.got=1;R.gold+=c.v;g.gold+=c.v;g.ev.push('coin');if(R.pairs.includes('Grave Goods')&&rnd()<.3)heal(g,1)}}else{c.vx*=Math.pow(.02,dt);c.vy*=Math.pow(.02,dt)}c.x+=c.vx*dt;c.y+=c.vy*dt;if(c.t<.35||d>st.mag){c.x=cl(c.x,20,g.W-20);c.y=cl(c.y,30,g.H-20)}}g.coins=g.coins.filter(c=>!c.got);
 g.foes=F.filter(e=>!e.gone);
 for(const f of g.fx)f.t+=dt;g.fx=g.fx.filter(f=>f.t<(f.d||(f.k==='num'?.75:.5)));
 if(g.phase==='clear'&&(g.ct-=dt)<=0)g.phase='done';
}
function trickle(g,dt,ev,mx){const c=CH[g.w.ch].mobs;g.tr-=dt;if(g.tr<=0&&g.foes.length<mx*g.cr){g.tr=ev/g.cr;const n=2+(g.R.depth>6)+(g.R.depth>14);for(let i=0;i<n;i++)squad(g,wpick(c))}}
function squad(g,id,d=.8){if(id==='goosey'){let x,y;for(let i=0;i<12;i++){x=rnd(60,g.W-60);y=rnd(70,g.H-60);if(hyp(x-g.me.x,y-g.me.y)>280)break}for(let i=0;i<4;i++)call(g,id,d+i*.08,0,x+rnd(-40,40),y+rnd(-40,40))}else call(g,id,d)}
function goal(g,dt){
 if(g.phase!=='fight')return;const d=g.R.depth,c=CH[g.w.ch].mobs,alive=g.foes.length+g.spawn.length;
 if(g.goal==='slay'){g.tr-=dt;if(g.wave<g.waves&&(alive<=2||g.tr<=0)&&g.t>.6){g.wave++;g.tr=13;const n=Math.round((5+d*.42+g.wave*.8)*g.cr);let pts=0;while(pts<n){const id=wpick(c);const v=id==='goosey'?2:Math.max(1,(M[id].g+1)/2.2);pts+=v;squad(g,id,.7+rnd(.9))}}else if(g.wave>=g.waves&&!alive)win(g)}
 if(g.goal==='light'){trickle(g,dt,2.6,13+d*.5);let ok=1;for(const i of g.init){if(i.v<1){const t=hyp(g.me.x-i.x,g.me.y-i.y)<i.r+g.rad*.4;i.on=t;if(t)i.v+=dt/4.6;if(i.v>=1){i.v=1;g.ev.push('lit');boom(g,i.x,i.y,150,'holyring');all(g,i.x,i.y,170,e=>hurt(g,e,12*g.hpM,{kb:300,x:i.x,y:i.y}))}else ok=0}}if(ok)win(g)}
 if(g.goal==='hunt'){trickle(g,dt,3.1,11+d*.4);if(g.t>2&&!g.foes.some(e=>e.el)&&!g.spawn.some(s=>s.el))win(g)}
 if(g.goal==='last'){trickle(g,dt,2.1,16+d*.6);g.clock-=dt;if(g.clock<=0)win(g)}
 if(g.goal==='boss'&&g.boss.gone)win(g);
}
function win(g){g.phase='clear';g.ct=g.goal==='boss'?2.2:1.3;g.eshots.length=0;g.warns.length=0;g.spawn.length=0;for(const e of g.foes)die(g,e,{end:1});g.ev.push('clear')}
/* turn the page: call once when g.phase==='done' */
function finish(g){const R=g.R;R.ill=g.ill;R.depth++;for(const p of R.parts){p.age++;delete p.quiet;delete p.lit;delete p.li;delete p.simmer}
 if(R.gl.regen)R.hp+=12*R.gl.regen*(R.pen>=3?.7:1);R.hp+=stats(R).hp*(g.goal==='boss'?.45:.07)*(R.pen>=3?.7:1);if(g.goal==='boss'&&g.w.ch===1&&!g.w.end)R.rad=Math.min(4,R.rad+1);R.hp=Math.min(stats(R).hp,R.hp);}
return{S,DIR,DEPTH,LM,AOE,px,py,dist,at,on,nb,lvl,has,newRun,mk,wake,stats,plan,rate,where,doors,rollPart,rollErr,rollGloss,addGloss,fixHp,cells,price,sell,place,page,step,finish,posOf,pick,rnd,cl,hyp,wpick,partM,TAU};
})();
if(typeof module!=='undefined')module.exports=SIM;
