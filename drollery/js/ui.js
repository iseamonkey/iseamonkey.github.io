/* Drollery: screens, body surgery, saves, input, the main loop. */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],scr=$('#scr'),hud=$('#hud'),cv=$('#cv'),g2=cv.getContext('2d',{alpha:false});
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),{rnd,pick}=SIM,ROM=['','I','II','III','IV','V'];
/* ---------- saves ---------- */
const KEY='drollery1';
const fresh=()=>({v:1,stamp:0,prog:0,pig:0,up:{},quire:0,seen:{},pairs:[],feats:{},foes:{},kills:0,runs:0,wins:0,best:0,hw:{},pmax:0,tip:0,tut:0,set:{snd:1,mus:1,shake:1}});
let ME=fresh(),RUN=null,cloud=null,cdoc=null,cOK=false,cT=0;
const load=o=>{if(!o||!o.me)return;ME={...fresh(),...o.me,set:{...fresh().set,...(o.me.set||{})}};RUN=o.run||null};
try{load(JSON.parse(localStorage.getItem(KEY)))}catch(e){}
function save(){ME.stamp=Date.now();const d={me:ME,run:RUN};try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}if(cOK&&cdoc){clearTimeout(cT);cT=setTimeout(push,1500)}}
let pushing=false,again=false;
async function push(){if(pushing){again=true;return}pushing=true;try{await cdoc.set({s:JSON.stringify({me:ME,run:RUN}),prog:ME.prog,at:ME.stamp})}catch(e){}pushing=false;if(again){again=false;push()}}
(async()=>{try{if(!window.claude||!claude.use)return;const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;cdoc=db.doc('data/users/'+id+'/drollery');const s=await cdoc.get();
 if(s.exists){const d=s.data(),o=JSON.parse(d.s);if(d.prog>ME.prog||(d.prog===ME.prog&&d.at>ME.stamp)){cloud=o;if(mode==='title')useCloud()}}else if(s.metadata&&s.metadata.fromCache)return;cOK=true;if(!cloud&&ME.prog)push()}catch(e){}})();
function useCloud(){if(!cloud)return;if((cloud.me.prog||0)>=ME.prog){load(cloud);cloud=null;try{localStorage.setItem(KEY,JSON.stringify({me:ME,run:RUN}))}catch(e){}if(mode==='title')title()}else cloud=null}

/* ---------- screen plumbing ---------- */
let mode='title',G=null,V=null,W=0,H=0,dpr=1,paused=false,sg=null,tt=null;
const ch=n=>document.documentElement.dataset.ch=n;
function show(html,cls='full'){scr.className='on '+cls;scr.innerHTML=html;scr.scrollTop=0;hud.classList.toggle('on',cls==='veil'&&!!G);$$('#scr [data-i]').forEach(e=>{const[s,i,z]=e.dataset.i.split(':');e.replaceWith(ART.icon(i,+z||56,s))})}
const ic=(s,i,z=56)=>`<i data-i="${s}:${i}:${z}"></i>`;
const hide=()=>{scr.className='';scr.innerHTML=''};
const on=(s,f)=>$$('#scr '+s).forEach(e=>e.onclick=x=>{SND.init();SND.fx('tap');f(e,x)});
function toast(b,x,ms=2800){const d=document.createElement('div');d.innerHTML=`<b>${esc(b)}</b>${x?esc(x):''}`;$('#toast').className=mode==='menu'?'low':'';$('#toast').append(d);while($('#toast').children.length>3)$('#toast').firstChild.remove();setTimeout(()=>d.remove(),ms)}
function feat(k){if(ME.feats[k]||!FEAT[k])return;ME.feats[k]=1;ME.pig+=FEAT[k].p;toast(FEAT[k].n,FEAT[k].x+' +'+FEAT[k].p+' pigment',3600);const h=Object.keys(HERO).find(h=>HERO[h].feat===k);if(h)setTimeout(()=>toast(HERO[h].n+' joins the margins','A new creature to begin as.',3600),900);save()}
const open=h=>!HERO[h].feat||ME.feats[HERO[h].feat];
const errx=p=>p.err?ERR[p.err]:null;
const nm=p=>(p.err?ERR[p.err].n+' ':'')+(p.err?PARTS[p.id].n.replace(/^(?!Hare|Ape|Sun|Reaper|Fortune|Saint|Mermaid|Cat|Pig)(.)/,(m,a)=>a.toLowerCase()):PARTS[p.id].n);
function nameOf(R){const w=SIM.on(R).filter(p=>PARTS[p.id].k==='w').sort((a,b)=>b.lv-a.lv||PARTS[b.id].q-PARTS[a.id].q)[0];const h=HERO[R.hero].n;if(!w)return h+' the Harmless';const n=PARTS[w.id].n.replace(/(^|\s)\w/g,m=>m.toUpperCase()),k=['','','Two ','Three ','Four ','Five '][w.lv]||'';return h+' of the '+k+(w.lv>1?(n==='Fish'?n:n.endsWith('y')?n.slice(0,-1)+'ies':n==='Goose'?'Geese':n==='Boar'?'Boars':n==='Sun With A Face'?'Suns':n+'s'):n)}

/* ---------- title ---------- */
function zoo(){const R=SIM.newRun(pick(Object.keys(HERO)));R.parts=[];const ids=Object.keys(PARTS),n=6+Math.random()*8|0;for(let i=0;i<n;i++){const sp=SIM.cells(R).filter(([q,r])=>!SIM.at(R,q,r)&&(SIM.dist(q,r)===1||SIM.DIR.some(d=>SIM.at(R,q+d[0],r+d[1]))));const[q,r]=pick(sp);R.parts.push(SIM.mk(pick(ids),q,r))}return R}
function title(){
 mode='title';G=null;ch(0);hud.classList.remove('on');if(cloud)return useCloud();
 const any=ME.runs>0;
 show(`<div id="ti"><div><h1>Drollery</h1><p>You are a doodle in the margin. Kill the other doodles. Wear what's left.</p></div><nav>${RUN?`<button class="go" id="ct">Continue, page ${RUN.depth+1}</button>`:''}<button class="go ${RUN?'b':''}" id="nw">New book</button>${any?`<div class="two"><button class="go b" id="be">Pigments</button><button class="go b" id="ix">Index</button></div>`:''}</nav></div>`,'none');
 on('#ct',resume);on('#nw',()=>ME.runs?heroes():begin('gry',0));on('#be',between);on('#ix',()=>index());tt={R:zoo(),t:0,b:0,n:0,q:[]};
}
function heroes(){
 mode='menu';let pen=0;const draw=()=>{show(`<div class="w"><div class="hd"><div><h2>Who are you?</h2></div><button class="go b" id="bk">Back</button></div><div class="g2">${Object.keys(HERO).map(h=>{const d=HERO[h],o=open(h);return`<button class="card ic" data-h="${h}" ${o?'':'disabled'}>${ic('HE',h,78)}<h3>${o?d.full:'Not drawn yet'}</h3><p>${o?d.x:'Feat: '+FEAT[d.feat].n+'. '+FEAT[d.feat].x}</p>${o?`<small>${d.rule}</small>`:''}</button>`}).join('')}</div>${ME.wins?`<div class="card"><h3>Penances: ${pen}</h3><p>${pen?PEN.slice(0,pen).join(' '):'Make the book harder. Each one adds to the last, and to your pigment.'}</p><div class="row" style="margin-top:8px"><button class="go b" id="pm" ${pen?'':'disabled'}>Fewer</button><button class="go b" id="pp" ${pen<Math.min(10,ME.pmax+1)?'':'disabled'}>More</button></div></div>`:''}${RUN?'<p style="color:var(--pa)">Starting a new book throws away the one you have open.</p>':''}</div>`);
  on('#bk',title);on('[data-h]',e=>begin(e.dataset.h,pen));on('#pm',()=>{pen--;draw()});on('#pp',()=>{pen++;draw()})};draw();
}
function begin(hero,pen){
 SND.init();RUN=SIM.newRun(hero,{up:ME.up,quire:ME.quire,pen});RUN.todo=[];RUN.seenPairs=[];ME.runs++;for(const p of RUN.parts)ME.seen[p.id]=1;
 if(ME.up.start)RUN.todo.push('gloss');if(ME.up.pick)RUN.todo.push('part');
 if(ME.runs===1){RUN.door={k:'fight',goal:'slay',prize:'part',tw:'none'};save();return fight(RUN.door)}
 save();next();
}
function resume(){SND.init();if(RUN.door)fight(RUN.door);else next()}
/* what happens after a page, in order */
function next(){
 const R=RUN;R.door=null;const k=R.todo[0];save();
 if(!k)return doors();
 if(k==='part'||k==='fine'||k==='great')return surgery(k);
 if(k==='gloss')return glossPick();if(k==='err')return errPick();
 if(k==='gold'){const n=22+R.depth*2;R.gold+=n;toast('+'+n+' gold');return did()}
 if(k==='mend'){R.hp=Math.min(SIM.stats(R).hp,R.hp+SIM.stats(R).hp*.4);toast('Mended','You are at '+Math.ceil(R.hp)+' health.');return did()}
 did();
}
const did=()=>{RUN.todo.shift();RUN.offer=null;next()};
const rich=()=>`<div class="rich"><span><b>${Math.ceil(RUN.hp)}</b> of ${SIM.stats(RUN).hp} health</span><span><b>${RUN.gold}</b> gold</span></div>`;

/* ---------- which page next ---------- */
const GI={slay:['PA','axe'],light:['PA','psalt'],hunt:['PA','hand'],last:['PA','candle'],market:['PA','purse'],odd:['PA','jest'],desk:['PA','inkh']};
function doors(){
 mode='doors';const R=RUN,w=SIM.where(R.depth);ch(w.ch);if(!R.doors||R.dd!==R.depth){R.doors=SIM.doors(R);R.dd=R.depth;save()}
 const c=CH[w.ch],n=w.of;const tip=ME.tip<TIPS.length?TIPS[ME.tip++]:'';
 show(`<div class="w"><div class="hd"><div><p>${w.end?'Apocrypha, page '+w.end:'Chapter '+['one','two','three','four'][w.ch]}</p><h2>${c.n}</h2></div></div><div id="path">${Array.from({length:n},(_,i)=>`<i class="${i<w.pg?'d':i===w.pg?'n':''} ${i===n-1?'x':''}"></i>`).join('')}</div>${rich()}
 <div id="doors">${R.doors.map((d,i)=>{if(d.k==='boss'){const b=BOSS[d.boss];return`<button class="card" data-d="${i}">${ic('BO',d.boss,130)}<h3 style="font-size:34px">${b.n}</h3><p>${b.t}.</p><p><b>Win two parts and a gloss. It also mends you.</b></p></button>`}
  if(d.k!=='fight')return`<button class="card" data-d="${i}">${ic(...GI[d.k],70)}<h3>${STOP[d.k].n}</h3><p>${STOP[d.k].x}</p></button>`;
  return`<button class="card" data-d="${i}">${ic(...GI[d.goal],70)}<h3>${GOAL[d.goal].n}</h3><p>${GOAL[d.goal].x}</p><p><b>Win a part${d.prize==='part'?', and a finer one':' and '+PRIZE[d.prize].n.toLowerCase()}</b></p>${d.tw!=='none'?`<p style="color:var(--red)"><b>${TWIST[d.tw].n}.</b> ${TWIST[d.tw].x}</p>`:''}</button>`}).join('')}</div>
 <div class="row"><button class="go b" id="bd">Rearrange your body</button><button class="go b" id="gl">Your glosses</button><button class="go b" id="qt">Menu</button></div>${tip?`<p style="color:var(--pa);text-align:center">${tip}</p>`:''}</div>`);
 save();
 on('[data-d]',e=>{const d=R.doors[+e.dataset.d];SND.fx('page');if(d.k==='market')return market();if(d.k==='odd')return odd();if(d.k==='desk')return desk();R.door=d;save();fight(d)});
 on('#bd',()=>surgery(''));on('#gl',()=>glosses(doors));on('#qt',title);
}
function glosses(back){const R=RUN,l=Object.keys(R.gl);show(`<div class="w"><div class="hd"><h2>Your glosses</h2><button class="go b" id="bk">Back</button></div><div class="g2">${l.map(i=>`<div class="card"><h3>${GLOSS[i].n}${R.gl[i]>1?' ×'+R.gl[i]:''}</h3><p>${GLOSS[i].x}</p></div>`).join('')||'<div class="card"><p>None yet. Glosses are rules that last the whole book.</p></div>'}${R.pairs.map(n=>{const x=PAIR.find(p=>p[2]===n);return`<div class="card ic">${ic('PA',x[0],44)}<h3>${n}</h3><p>${x[3]}</p></div>`}).join('')}</div></div>`);on('#bk',back)}
const skipStop=()=>{RUN.depth++;RUN.todo=RUN.todo||[];ME.prog++;next()};

/* ---------- surgery: the body screen ---------- */
function surgery(kind){
 const R=RUN;mode='sg';ch(SIM.where(R.depth).ch%4);
 if(kind&&!R.offer){const n=3+(ME.up.four||0),o=[];R.redraw=R.redraw??(1+(ME.up.re||0)+2*(R.gl.reroll||0));while(o.length<n)o.push(SIM.rollPart(R,{q:kind==='fine'&&!o.length?2:kind==='part'?undefined:1,luck:kind==='great'?3:0,not:o.map(p=>p.id)}));if(R.drop&&kind!=='great'){if(!o.some(p=>p.id===R.drop)&&PARTS[R.drop].u<=R.quire)o[0]=SIM.mk(R.drop);R.drop=null}R.offer=o;save()}
 const of=kind?R.offer:[];for(const p of of)ME.seen[p.id]=1;for(const p of R.parts)ME.seen[p.id]=1;
 sg={kind,of,sel:null,t:0,done:!kind,hov:null,gain:null,flash:null,r0:SIM.rate(R)};
 show(`<div id="sg"><div class="hd"><div><h2>${kind?(kind==='fine'?'A finer part':kind==='great'?'A trophy':'Sew something on'):'Your body'}</h2></div><div style="text-align:right;color:var(--pa);white-space:nowrap" id="pw"></div></div><div id="sgc"><canvas></canvas></div><div id="nfo"></div><div id="off"></div><div id="ft"></div></div>`);
 sgUI();
}
function info(p,extra=''){const d=PARTS[p.id],e=errx(p);return`<h3>${esc(nm(p))}${p.lv>1?' '+ROM[p.lv]:''}</h3><p>${d.x}${e?` <b style="color:#d6a8ff">${e.n}:</b> ${e.x}`:''}</p>${extra}`}
function sgUI(){
 const R=RUN,s=sg,bench=R.parts.filter(p=>p.q===99),r=SIM.rate(R),st=SIM.stats(R);
 $('#pw').innerHTML=`<b style="font:700 30px/1 var(--t);color:#ffd75a">${ART.fmt(r)}</b> punch<br>${Math.ceil(R.hp)} of ${st.hp} health`;
 $('#off').className=s.of.length>3?'n4':'';
 $('#off').innerHTML=s.done?'':s.of.map((p,i)=>{const d=PARTS[p.id],e=errx(p),own=R.parts.find(x=>x.id===p.id&&x.lv<5);return`<button class="pc ${s.sel===p?'on':''}" data-o="${i}" style="--c:${RC[d.q]}">${own?`<span class="up">Level ${Math.min(5,own.lv+p.lv)}</span>`:''}${ic('PA',p.id,54)}<h3>${esc(d.n)}${p.lv>1?' '+ROM[p.lv]:''}</h3><p>${d.x}${e?` <span class="er">${e.n}: ${e.x}</span>`:''}</p></button>`}).join('');
 const sel=s.sel;let h='';
 if(sel){const inR=R.parts.includes(sel);let ex='';if(inR&&sel.q!==99){const pl=SIM.plan(R,0,0,R.hero==='snail'?2:1,{kills:20}).find(x=>x.p===sel);ex=`<p style="color:#ffd75a">${pl?'Gets a pulse of '+pl.pow.toFixed(1)+(pl.ink.length?', '+pl.ink.map(i=>INK[i].w).join(', '):''):'No pulse reaches it here'}${'. '+PARTS[sel.id].f}</p>`}else ex=`<p style="color:#ffd75a">${inR?'In your sack. ':''}Tap a space to sew it on.</p>`;h=info(sel,ex)+(inR?`<button id="sl">Sell<br>${SIM.sell(sel)} gold</button>`:'')}
 else h=s.done?'<h3>All yours</h3><p>Drag parts around, or tap one to see what it does. The number is how strong the pulse is when it gets there.</p>':'<h3>Choose one</h3><p>Tap or drag it onto your body. Green spaces are where it helps most.</p>';
 $('#nfo').innerHTML=h;
 $('#ft').innerHTML=`<div id="sack">${[0,1,2].map(i=>`<button data-b="${i}" class="${bench[i]&&bench[i]===sel?'on':''}" aria-label="Sack space">${bench[i]?ic('PA',bench[i].id,44):''}</button>`).join('')}</div>${s.done?`<button class="go" id="ok">Done</button>`:`<button class="go b" id="rr" ${R.redraw>0?'':'disabled'}>Redraw (${R.redraw})</button><button class="go b" id="sk">Skip, +8 gold</button>`}`;
 $$('#scr [data-i]').forEach(e=>{const[a,b,z]=e.dataset.i.split(':');e.replaceWith(ART.icon(b,+z,a))});
 on('#ok',()=>{sg=null;if(s.kind)did();else doors()});on('#rr',()=>{R.redraw--;R.offer=null;surgery(s.kind)});on('#sk',()=>{R.gold+=8;sg=null;did()});
 on('#sl',()=>{R.gold+=SIM.sell(sel);const was=SIM.stats(R).hp;R.parts=R.parts.filter(p=>p!==sel);SIM.wake(R);SIM.fixHp(R,was);s.sel=null;SND.fx('coin');sgUI();save()});
 $$('#off .pc').forEach(e=>e.onpointerdown=x=>grab(x,s.of[+e.dataset.o]));$$('#sack button').forEach(e=>{e.onpointerdown=x=>{const p=bench[+e.dataset.b];if(p)grab(x,p);else if(s.sel)toSack(s.sel)}});
 s.gain=null;if(sel&&R.parts.filter(p=>p.q!==99).length<40){/* how much would each space help? */
  const isNew=!R.parts.includes(sel),base=r||1,m=new Map();const cl=()=>R.parts.map(p=>({...p}));
  for(const[q,rr]of SIM.cells(R)){const t=SIM.at(R,q,rr);if(t===sel)continue;if(!t&&!(SIM.dist(q,rr)===1||SIM.DIR.some(d=>{const n=SIM.at(R,q+d[0],rr+d[1]);return n&&n!==sel})))continue;
   const ps=cl(),c={...R,parts:ps};const me=isNew?{...sel}:ps[R.parts.indexOf(sel)];SIM.place(c,me,q,rr);m.set(q+','+rr,{d:SIM.rate(c)-r,up:t&&t.id===sel.id&&t.lv<5&&t!==sel,sw:t&&!(t.id===sel.id&&t.lv<5)})}
  let mx=0;for(const v of m.values())mx=Math.max(mx,v.d);s.gain=m;s.mx=mx;s.base=base}
}
function toSack(p){const R=RUN,s=sg;if(R.parts.filter(x=>x.q===99).length>=3)return toast('Your sack is full','Sell something first.');if(!R.parts.includes(p)){if(s.done)return;R.parts.push(p);took()}const was=SIM.stats(R).hp;p.q=p.r=99;SIM.wake(R);SIM.fixHp(R,was);s.sel=null;SND.fx('sew');sgUI();save()}
function took(){const s=sg;s.done=true;s.of=[];RUN.offer=null;RUN.todo[0]='seen';}
function drop(p,q,r){
 const R=RUN,s=sg;if(SIM.dist(q,r)>R.rad||(!q&&!r))return;const isNew=!R.parts.includes(p),t=SIM.at(R,q,r);if(isNew&&s.done)return;
 if(t===p)return;if(t&&(isNew||p.q===99)&&!(t.id===p.id&&t.lv<5)&&isNew&&R.parts.filter(x=>x.q===99).length>=3)return toast('Your sack is full','Sell something first, or choose an empty space.');
 const x=SIM.place(R,p,q,r);if(!x)return;if(isNew)took();s.sel=null;s.flash={q,r,t:0,up:x.up};SND.fx(x.up?'up':'sew');
 if(x.up){toast(PARTS[p.id].n+' '+ROM[x.up.lv],'Level '+x.up.lv);if(x.up.lv>=3)feat('lv3')}
 for(const n of x.nw)found(n);if(SIM.on(R).length>=14)feat('parts14');
 sgUI();save();
}
function found(n){const x=PAIR.find(p=>p[2]===n),nw=!ME.pairs.includes(n);if(!RUN.seenPairs.includes(n)){RUN.seenPairs.push(n);if(RUN.seenPairs.length>=3)feat('pairs')}if(nw){ME.pairs.push(n);if(ME.pairs.length>=10)feat('pairs10')}SND.fx('pair');toast((nw?'Discovered: ':'')+n,x[3],4200)}
/* pointer: tap to pick, tap to place, or drag */
let dr=null;
function cellAt(x,y){const c=$('#sgc canvas');if(!c||!sg.z)return null;const b=c.getBoundingClientRect(),X=(x-b.left-sg.cx)/sg.z,Y=(y-b.top-sg.cy)/sg.z,r=Math.round(Y/(SIM.S*.87)),q=Math.round(X/SIM.S-r/2);let best=null,v=30;for(let a=-1;a<2;a++)for(let d=-1;d<2;d++){const dd=Math.hypot(SIM.px(q+a,r+d)-X,SIM.py(r+d)-Y);if(dd<v){v=dd;best=[q+a,r+d]}}return best&&SIM.dist(...best)<=RUN.rad?best:null}
function grab(e,p){if(dr)return;SND.init();dr={p,x:e.clientX,y:e.clientY,id:e.pointerId,mv:false,was:sg.sel};}
scr.addEventListener('pointerdown',e=>{if(mode!=='sg'||!sg||dr||!e.target.closest('#sgc'))return;const c=cellAt(e.clientX,e.clientY);if(!c){if(sg.sel){sg.sel=null;sgUI()}return}
 const t=SIM.at(RUN,...c);if(sg.sel&&sg.sel!==t){const s=sg.sel;drop(s,...c);return}if(t)grab(e,t);else if(sg.sel){sg.sel=null;sgUI()}});
addEventListener('pointermove',e=>{if(!dr||e.pointerId!==dr.id||!sg)return;if(!dr.mv&&Math.hypot(e.clientX-dr.x,e.clientY-dr.y)>9){dr.mv=true;if(sg.sel!==dr.p){sg.sel=dr.p;sgUI()}const d=$('#drag');d.innerHTML='';d.append(ART.icon(dr.p.id,72));d.style.display='block'}if(dr.mv){const d=$('#drag');d.style.left=e.clientX+'px';d.style.top=(e.clientY-(e.pointerType==='touch'?34:0))+'px';sg.hov=cellAt(e.clientX,e.clientY-(e.pointerType==='touch'?34:0))}});
const endDrag=e=>{if(!dr||e.pointerId!==dr.id)return;const d=dr;dr=null;$('#drag').style.display='none';if(!sg)return;sg.hov=null;if(d.mv&&e.type==='pointerup'){const y=e.clientY-(e.pointerType==='touch'?34:0),c=cellAt(e.clientX,y),sk=document.elementFromPoint(e.clientX,e.clientY);if(c)drop(d.p,...c);else if(sk&&sk.closest('#sack')&&d.p.q!==99)toSack(d.p);else if(sk&&sk.closest('#sack')&&!RUN.parts.includes(d.p))toSack(d.p)}else if(!d.mv){SND.fx('tap');sg.sel=d.was===d.p?null:d.p;sgUI()}};
addEventListener('pointerup',endDrag);addEventListener('pointercancel',endDrag);
function sgDraw(dt){
 const c=$('#sgc canvas');if(!c)return;const b=c.parentNode.getBoundingClientRect(),D=Math.min(2,devicePixelRatio||1);if(c.width!==(b.width*D|0)||c.height!==(b.height*D|0)){c.width=b.width*D|0;c.height=b.height*D|0}
 const g=c.getContext('2d'),R=RUN,s=sg;s.t+=dt;const n=R.rad,z=Math.min(b.width/((2*n+1)*SIM.S+26),b.height/((2*n+1)*SIM.S*.87+50),1.900);s.z=z;s.cx=b.width/2;s.cy=b.height/2-8*z;
 g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,b.width,b.height);g.translate(s.cx,s.cy);g.scale(z,z);
 const hex=(x,y,r)=>{g.beginPath();for(let i=0;i<6;i++){const a=i*1.0472+.5236;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.closePath()};
 for(const[q,r]of SIM.cells(R)){const x=SIM.px(q,r),y=SIM.py(r),gn=s.gain&&s.gain.get(q+','+r),hv=s.hov&&s.hov[0]===q&&s.hov[1]===r,t=SIM.at(R,q,r);hex(x,y,22);g.fillStyle=hv?'rgba(255,255,255,.5)':gn&&!t&&s.mx>0&&gn.d>0?`rgba(120,225,120,${.12+.5*Math.pow(gn.d/s.mx,1.500)})`:'rgba(10,4,24,.26)';g.fill();g.strokeStyle='rgba(251,243,221,.5)';g.lineWidth=1.300;g.stroke()}
 /* a slow pulse, so you can read the order */
 const bt=s.t%1.900;if(bt<s.lb||s.lb===undefined){for(const p of R.parts)p.sgl=-1;s.pl=SIM.plan(R,0,0,R.hero==='snail'?2:1,{kills:20});s.beat=1}s.lb=bt;s.beat=Math.max(0,s.beat-dt*3);
 for(const p of R.parts)p.lit=Math.max(0,(p.lit||0)-dt*3);for(const x of s.pl)if(bt>.1+x.l*.16&&x.p.sgl!==1&&R.parts.includes(x.p)){x.p.sgl=1;x.p.lit=1;x.p.li=x.ink}
 ART.body(g,R,{x:0,y:0,fx:1,t:s.t,walk:0,mv:0,z:Math.min(3,Math.ceil(z*D*2)/2),thump:s.beat});
 const live=SIM.plan(R,0,0,R.hero==='snail'?2:1,{kills:20});g.textAlign='center';g.textBaseline='middle';
 for(const p of SIM.on(R)){const x=SIM.px(p.q,p.r),y=SIM.py(p.r),l=live.find(a=>a.p===p),gn=s.gain&&s.gain.get(p.q+','+p.r);
  if(p===s.sel){hex(x,y,24);g.strokeStyle='#fff';g.lineWidth=3;g.stroke()}
  if(gn&&gn.up){hex(x,y,24);g.strokeStyle='#ffd75a';g.lineWidth=4;g.stroke()}
  const tx=l?l.pow.toFixed(1):'0';g.font='700 11.500px Grenze,serif';g.fillStyle=ART.K;g.beginPath();g.roundRect(x-13,y+12,26,13,4);g.fill();g.fillStyle=l?(l.ink.length?INK[l.ink[l.ink.length-1]].c:'#fbf3dd'):'#a08a94';if(l&&l.ink.includes('chill')&&l.ink.length<2)g.fillStyle='#8cc0ff';if(l&&l.ink.length===1&&l.ink[0]==='burn')g.fillStyle='#ff8a6a';g.fillText(tx,x,y+19);
  if(p.lv>1){g.font='700 13px Grenze,serif';g.lineWidth=3.500;g.strokeStyle=ART.K;g.strokeText(ROM[p.lv],x-14,y-14);g.fillStyle='#ffd75a';g.fillText(ROM[p.lv],x-14,y-14)}}
 if(s.gain)for(const[k,v]of s.gain){const[q,r]=k.split(',').map(Number);if(SIM.at(R,q,r)&&!v.up)continue;const x=SIM.px(q,r),y=SIM.py(r),pc=Math.round(v.d/s.base*100);if(v.up||pc){g.font='700 14px Grenze,serif';g.lineWidth=4;g.strokeStyle=ART.K;const tx=(pc>0?'+':'')+pc+'%';g.strokeText(tx,x,y-(v.up?16:0));g.fillStyle=pc>0?'#c9ffb8':'#ffb0a0';g.fillText(tx,x,y-(v.up?16:0))}}
 g.fillStyle='rgba(251,243,221,.8)';g.font='500 13px Grenze,serif';const fx=SIM.S*(n+.5)+2;if(b.width/z/2>fx+16){g.save();g.translate(fx+6,0);g.rotate(1.571);g.fillText('front',0,0);g.restore()}
 if(s.flash){const f=s.flash;f.t+=dt*2.200;if(f.t<1){g.globalAlpha=1-f.t;g.strokeStyle=f.up?'#ffd75a':'#fff';g.lineWidth=7*(1-f.t);g.beginPath();g.arc(SIM.px(f.q,f.r),SIM.py(f.r),20+f.t*46,0,7);g.stroke();g.globalAlpha=1}else s.flash=null}
}

/* ---------- other choices ---------- */
function cards(t,sub,items,o={}){show(`<div class="w c"><div class="hd"><div><h2>${t}</h2>${sub?`<p>${sub}</p>`:''}</div></div><div class="g2">${items.map((x,i)=>`<button class="card ${x.ic?'ic':''}" data-n="${i}" ${x.off?'disabled':''}>${x.ic||''}<h3>${x.n}</h3><p>${x.x}</p>${x.s?`<small>${x.s}</small>`:''}</button>`).join('')}</div><div class="row">${o.foot||''}</div></div>`);on('[data-n]',e=>items[+e.dataset.n].f())}
function glossPick(){mode='menu';const R=RUN;R.redraw=R.redraw??1;if(!R.offer){const o=[];while(o.length<3)o.push(SIM.rollGloss(R,o));R.offer=o;save()}
 cards('A note in the margin','Choose one. It lasts the whole book.',R.offer.map(i=>({n:GLOSS[i].n+(R.gl[i]?' ×'+(R.gl[i]+1):''),x:GLOSS[i].x,f(){SIM.addGloss(R,i);SND.fx('up');did()}})),{foot:`<button class="go b" id="rr" ${R.redraw>0?'':'disabled'}>Redraw (${R.redraw})</button><button class="go b" id="by">Look at your body</button>`});on('#rr',()=>{R.redraw--;R.offer=null;glossPick()});on('#by',()=>peek(glossPick))}
function peek(back){const R=RUN;show(`<div class="w"><div class="hd"><h2>Your body</h2><button class="go b" id="bk">Back</button></div><div class="g2">${SIM.on(R).map(p=>`<div class="card ic">${ic('PA',p.id,50)}${info(p)}</div>`).join('')}</div></div>`);on('#bk',back)}
function errPick(){mode='menu';const R=RUN;if(!R.offer){const l=SIM.on(R).sort(()=>Math.random()-.5).slice(0,3);R.offer=l.map(p=>({q:p.q,r:p.r,e:SIM.rollErr(p.id)}));save()}
 cards('The scribe\'s hand slips','Choose a mistake to keep.',R.offer.map(o=>{const p=SIM.at(R,o.q,o.r);if(!p)return null;return{ic:ic('PA',p.id,60),n:ERR[o.e].n+' '+PARTS[p.id].n.toLowerCase(),x:ERR[o.e].x,s:p.err?'Replaces: '+ERR[p.err].n:'',f(){const w=SIM.stats(R).hp;p.err=o.e;SIM.fixHp(R,w);SND.fx('up');did()}}}).filter(Boolean),{foot:'<button class="go b" id="no">Leave it be</button>'});on('#no',did)}
function choose(t,sub,l,f,back){cards(t,sub,l.map(p=>({ic:ic('PA',p.id,56),n:nm(p)+' '+(ROM[p.lv]||''),x:PARTS[p.id].x,f:()=>f(p)})),{foot:back?'<button class="go b" id="bk">Back</button>':''});on('#bk',back||title)}
function desk(){mode='menu';const R=RUN,l=R.parts.filter(p=>p.lv<5);choose('The Writing Desk','Raise one part a level.',l,p=>{p.lv++;SND.fx('up');toast(PARTS[p.id].n+' '+ROM[p.lv],'Level '+p.lv);if(p.lv>=3)feat('lv3');skipStop()},doors)}
function market(){mode='menu';const R=RUN;if(!R.shop||R.shop.d!==R.depth){R.shop={d:R.depth,p:[0,1,2,3].map(i=>SIM.rollPart(R,{luck:.6,q:i===3?2:undefined})),g:[SIM.rollGloss(R)],sold:{}};R.shop.g.push(SIM.rollGloss(R,R.shop.g));save()}
 const s=R.shop,m=(R.gl.shop?.7:1)*(R.pen>=6?1.4:1),gp=i=>Math.round((26+GLOSS[i].q*12)*m),hp=Math.round(16*m);
 const buy=(k,c,f)=>()=>{if(R.gold<c||s.sold[k])return toast('Not enough gold','You have '+R.gold+'.');f();R.gold-=c;s.sold[k]=1;SND.fx('coin');save();market()};
 const it=s.p.map((p,i)=>({ic:ic('PA',p.id,56),n:nm(p)+' '+(p.lv>1?ROM[p.lv]:''),x:PARTS[p.id].x+(p.err?' '+ERR[p.err].x:''),s:s.sold['p'+i]?'Sold':SIM.price(R,p)+' gold'+(R.parts.some(x=>x.id===p.id)?', and you have one':''),off:s.sold['p'+i],f:buy('p'+i,SIM.price(R,p),()=>{const own=R.parts.find(x=>x.id===p.id&&x.lv<5);ME.seen[p.id]=1;if(own){SIM.place(R,p,own.q,own.r);if(own.q===99){own.lv=Math.min(5,own.lv+p.lv);R.parts=R.parts.filter(x=>x!==p)}toast(PARTS[p.id].n+' '+ROM[own.lv],'Added to the one you have.')}else{R.parts.push(p);toast('In your sack','Sew it on when you leave.')}})}))
  .concat(s.g.map((i,k)=>({n:GLOSS[i].n,x:GLOSS[i].x,s:s.sold['g'+k]?'Sold':'Gloss, '+gp(i)+' gold',off:s.sold['g'+k],f:buy('g'+k,gp(i),()=>SIM.addGloss(R,i))})),[{ic:ic('PA','belly',56),n:'Mending',x:'Heal 45 health.',s:s.sold.h?'Sold':hp+' gold',off:s.sold.h,f:buy('h',hp,()=>{R.hp=Math.min(SIM.stats(R).hp,R.hp+45)})}]);
 cards('The Binder\'s Stall','You have '+R.gold+' gold. '+Math.ceil(R.hp)+' of '+SIM.stats(R).hp+' health.',it,{foot:'<button class="go" id="lv">Turn the page</button>'});on('#lv',()=>{if(R.parts.some(p=>p.q===99)){R.depth++;ME.prog++;R.todo=[];save();surgery('')}else skipStop()})}
function odd(){mode='menu';const R=RUN;if(!R.odd||R.odd.d!==R.depth){const l=ODD.filter(o=>!(R.oddSeen||[]).includes(o.id));const o=pick(l.length?l:ODD);R.odd={d:R.depth,id:o.id};R.oddSeen=[...(R.oddSeen||[]),o.id];save()}
 const o=ODD.find(x=>x.id===R.odd.id);cards(o.n,o.x,o.o.map(([n,x,a])=>({n,x,off:a==='g25part'&&R.gold<25||/feed/.test(a)&&!SIM.on(R).length,f:()=>act(a)})))}
function act(a){const R=RUN,st=()=>SIM.stats(R),heal=n=>{R.hp=Math.min(st().hp,R.hp+n)},lose=n=>{R.hp=Math.max(1,R.hp-n)},give=(id,e)=>{const p=typeof id==='string'?SIM.mk(id,99,99,e):id;ME.seen[p.id]=1;const own=R.parts.find(x=>x.id===p.id&&x.lv<5);if(own){own.lv=Math.min(5,own.lv+p.lv);own.err=own.err||p.err;toast(nm(own)+' '+ROM[own.lv],'Added to the one you have.')}else{R.parts.push(p);toast(nm(p),'In your sack.')}};
 const end=()=>{SND.fx('page');const b=R.parts.filter(p=>p.q===99).length;R.depth++;ME.prog++;save();if(b&&!R.todo.length)surgery('');else next()};
 const up=n=>{for(let i=0;i<n;i++){const l=R.parts.filter(p=>p.lv<5);if(l.length){const p=pick(l);p.lv++;toast(PARTS[p.id].n+' '+ROM[p.lv],'Raised a level.')}}};
 switch(a){
 case'feed':return choose('Feed it which part?','You won\'t see it again.',R.parts,p=>{R.parts=R.parts.filter(x=>x!==p);SIM.wake(R);const n=SIM.rollPart(R,{q:2,err:.35});n.lv=Math.max(n.lv,Math.min(3,p.lv));give(n);end()},odd);
 case'feed2':return choose('Throw in which part?','Two glosses come back.',R.parts,p=>{R.parts=R.parts.filter(x=>x!==p);SIM.wake(R);R.todo.push('gloss','gloss');end()},odd);
 case'copy':return choose('Copy which part?','',R.parts,p=>{const n={...p,q:99,r:99};R.parts.push(n);end()},odd);
 case'g25part':R.gold-=25;give(SIM.rollPart(R,{q:1,err:.5}));break;case'part':give(SIM.rollPart(R,{q:1}));break;
 case'heal30':heal(30);break;case'heal20':heal(20);break;case'healfull':heal(999);break;
 case'tree':give('tree');R.bonus+=25;R.hp+=25;break;case'gloss20':lose(20);R.todo.push('gloss');break;case'gloss':R.todo.push('gloss');break;
 case'gold15':R.gold+=15;break;case'gold30':R.gold+=30;break;case'gold25':R.gold+=25;break;
 case'shellerr':give('shell',SIM.rollErr('shell'));break;case'shield':give('shield');break;case'cat':give('cat');break;case'leech':give('leech');break;case'moon':give('moon');break;case'adder':R.gold+=20;give('adder');break;
 case'brawl':R.door={k:'fight',goal:'slay',prize:'gold',tw:'crowd'};save();return fight(R.door);
 case'errall':for(const p of R.parts)if(!p.err&&Math.random()<.4)p.err=SIM.rollErr(p.id);toast('Blots everywhere','Check your body.');break;
 case'reerr':for(const p of R.parts)if(p.err||Math.random()<.25)p.err=SIM.rollErr(p.id);toast('The sums come out differently');break;
 case'up1':up(1);break;case'bleed':lose(35);up(2);break;case'hp20':R.bonus+=20;R.hp+=20;break;
 case'hell':R.hp=Math.max(1,R.hp/2);give(SIM.rollPart(R,{q:3}));break;case'beat5':R.beatMul*=.95;break;
 case'skip':lose(15);if(!SIM.where(R.depth+1).boss)R.depth++;break;case'wide':R.bonus-=25;R.rad=Math.min(4,R.rad+1);R.hp=Math.min(st().hp,R.hp);toast('The page folds out','Your body can grow wider.');break}
 R.hp=Math.min(st().hp,R.hp);end()}

/* ---------- the fight ---------- */
let bgc={};
function fight(d){
 const R=RUN,w=SIM.where(R.depth);ch(w.ch);const port=H>W,AW=d.k==='boss'?(port?800:1180):(port?860:1280),AH=d.k==='boss'?(port?1060:800):(port?1180:840);
 for(const p of R.parts)for(const k of['lit','li','sgl','quiet'])delete p[k];
 G=SIM.page(R,d,AW,AH);V=ART.view(G);V.noShake=!ME.set.shake;const k=CH[w.ch].bg+AW+'x'+AH;if(!bgc[k]){bgc={};bgc[k]=ART.bg(AW,AH,CH[w.ch].bg,Math.min(1.500,port?1.500:1.250),w.ch+3)}V.bg=bgc[k];
 mode='fight';paused=false;hide();hud.classList.add('on');joy=null;acc=0;stop=0;$('#bossb').hidden=d.k!=='boss';$('#goal').hidden=d.k==='boss';if(d.k==='boss'){$('#bossb h2').textContent=BOSS[d.boss].n;SND.fx('boss')}else SND.fx('page');SND.drone(w.ch);$('#toast').innerHTML='';
 if(d.tw&&d.tw!=='none')toast(TWIST[d.tw].n,TWIST[d.tw].x);G.h0=R.hp;hudT=0;
}
let joy=null,keys={},leap=false,ill=false,acc=0,stop=0,hudT=0,ft=16,slowN=0;
function inp(){let x=0,y=0;if(joy){const l=Math.hypot(joy.dx,joy.dy);if(l>7){const m=Math.min(1,l/46);x=joy.dx/l*m;y=joy.dy/l*m}}
 if(keys.KeyA||keys.ArrowLeft)x=-1;if(keys.KeyD||keys.ArrowRight)x=1;if(keys.KeyW||keys.ArrowUp)y=-1;if(keys.KeyS||keys.ArrowDown)y=1;
 try{const p=[...(navigator.getGamepads?navigator.getGamepads():[])].find(Boolean);if(p){if(Math.hypot(p.axes[0],p.axes[1])>.2){x=p.axes[0];y=p.axes[1]}const a=p.buttons[0].pressed,b=p.buttons[2].pressed||p.buttons[3].pressed;if(a&&!keys.ga)leap=true;if(b&&!keys.gb)ill=true;keys.ga=a;keys.gb=b}}catch(e){}
 const r={x,y,leap,ill};leap=ill=false;return r}
cv.addEventListener('pointerdown',e=>{SND.init();if(mode!=='fight'||paused)return;e.preventDefault();if(joy){leap=true;return}joy={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,t:performance.now(),far:0};try{cv.setPointerCapture(e.pointerId)}catch(x){}const j=$('#joy');if(e.pointerType!=='mouse'){j.style.display='block';j.style.left=e.clientX+'px';j.style.top=e.clientY+'px'}});
cv.addEventListener('pointermove',e=>{if(!joy||e.pointerId!==joy.id)return;joy.dx=e.clientX-joy.x;joy.dy=e.clientY-joy.y;const l=Math.hypot(joy.dx,joy.dy);joy.far=Math.max(joy.far,l);if(l>62){const k=(l-62)/l;joy.x+=joy.dx*k;joy.y+=joy.dy*k;const j=$('#joy');j.style.left=joy.x+'px';j.style.top=joy.y+'px'}const m=Math.min(1,40/Math.max(l,1));$('#joy i').style.transform=`translate(${joy.dx*m}px,${joy.dy*m}px)`});
const jup=e=>{if(!joy||e.pointerId!==joy.id)return;if(performance.now()-joy.t<210&&joy.far<13)leap=true;joy=null;$('#joy').style.display='none';$('#joy i').style.transform=''};
cv.addEventListener('pointerup',jup);cv.addEventListener('pointercancel',jup);
$('#lp').onpointerdown=e=>{e.preventDefault();leap=true};$('#il').onpointerdown=e=>{e.preventDefault();ill=true};$('#pz').onclick=()=>pause();
addEventListener('keydown',e=>{SND.init();if(e.repeat)return;keys[e.code]=1;if(e.code==='Space'&&mode==='fight'){leap=true;e.preventDefault()}if(e.code==='KeyE')ill=true;if(e.code==='Escape'||e.code==='KeyP'){if(paused)unpause();else if(mode==='fight')pause()}if(mode==='fight'&&e.code.startsWith('Arrow'))e.preventDefault()});
addEventListener('keyup',e=>{keys[e.code]=0});addEventListener('blur',()=>{keys={};if(mode==='fight'&&!paused)pause()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='fight'&&!paused)pause()});
document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('gesturestart',e=>e.preventDefault());
function pause(){if(mode!=='fight'||!G||G.phase==='dead')return;paused=true;joy=null;$('#joy').style.display='none';
 const s=ME.set,tg=(k,n)=>`<button class="tg" data-s="${k}">${n}<b>${s[k]?'On':'Off'}</b></button>`;
 show(`<div class="w c" style="max-width:460px"><div class="card" style="gap:6px;padding:20px"><h2 style="font-size:40px">Paused</h2>${tg('snd','Sound effects')}${tg('mus','Your body\'s music')}${tg('shake','Screen shake')}<p style="margin:6px 0"><small>Drag anywhere to walk. Tap, or touch with a second finger, to leap. Keyboard: WASD or arrows, Space, E to illuminate.</small></p><button class="go" id="re">Keep going</button><button class="go b" id="qu">Save and leave</button><button class="go b" id="gu">Give up this book</button></div></div>`,'veil');
 on('[data-s]',e=>{const k=e.dataset.s;s[k]=s[k]?0:1;SND.set(!!s.snd,!!s.mus);V.noShake=!s.shake;e.querySelector('b').textContent=s[k]?'On':'Off';save()});on('#re',unpause);on('#qu',()=>{SND.hush();paused=false;RUN.hp=Math.max(1,G.h0);RUN.gold-=G.gold;save();title()});let sure=0;on('#gu',e=>{if(!sure++){e.textContent='Tap again to give up';return}SND.hush();paused=false;over(0)})}
function unpause(){if(!paused)return;paused=false;hide();hud.classList.add('on');last=performance.now()}
const TUT=[
 ()=>['Drag anywhere to walk.',()=>G.me.walk>14],
 ()=>['Your heart beats by itself. Every beat sets off the parts you\'re made of.',()=>G.beats>8],
 ()=>['Tap to leap through danger.',()=>G.me.lch<1||G.t>26],
 ()=>['Parts only reach so far. Get close, then get away.',()=>G.kills>6]
];
function hudUp(){const R=RUN,st=G.st,m=G.me;$('#hpb i').style.width=Math.max(0,R.hp/st.hp*100)+'%';$('#hpb b').textContent=Math.max(0,Math.ceil(R.hp))+' / '+st.hp;$('#gold').textContent=R.gold+' gold';
 const g=$('#goal');if(!g.hidden)g.textContent=G.goal==='slay'?`Wave ${Math.max(1,G.wave)} of ${G.waves}`:G.goal==='light'?`Initials lit: ${G.init.filter(i=>i.v>=1).length} of 3`:G.goal==='hunt'?`Named left: ${G.foes.filter(e=>e.el).length+G.spawn.filter(s=>s.el).length}`:`Page turns in ${Math.max(0,Math.ceil(G.clock))}`;
 if(G.boss)$('#bossb i').style.width=Math.max(0,G.boss.hp/G.boss.mhp*100)+'%';
 const cd=1.700/st.leap;$('#lp s').style.height=(m.lch>0?100:100*(1-m.lcd/cd))+'%';$('#il s').style.height=(G.illT>0?G.illT/7*100:G.ill)+'%';$('#il').classList.toggle('rdy',G.ill>=100&&G.illT<=0);
 let h='';if(ME.tut<TUT.length){const[t,f]=TUT[ME.tut]();h=t;if(f())ME.tut++}else if(G.ill>=100&&G.illT<=0&&!ME.illd)h='The gold button is ready. Press it.';const hh=$('#hint');if(hh.textContent!==h)hh.textContent=h}
function evs(){
 const C={c0:['#f0b41c','#fff','#1d1320']};for(const e of G.ev){if(Array.isArray(e)){SND.part(e[1],e[2]);if(e[2]>=6)feat('pow');continue}
  if(e==='beat')SND.beat();else if(e==='ow'){SND.fx('ow');stop=Math.max(stop,.05)}else if(e==='bossdie'){SND.fx('bossdie');stop=.28;ART.scatter(V,G.boss.x,G.boss.y,90,['#f0b41c','#fbf3dd','#d8331f','#2c5fc9'],560)}
  else if(e==='clear'){SND.fx('clear');ART.scatter(V,G.me.x,G.me.y,44,['#f0b41c','#ffe9a0','#fbf3dd'],480);toast(G.goal==='boss'?BOSS[G.boss.boss].n+' is struck out':'Page cleared','',1500)}
  else if(e==='ill'){ME.illd=1;SND.fx('ill');toast('Illuminated','Your heart races.',1600)}else if(e==='saved')toast('Not today','Something brought you back.');else SND.fx(e)}
 G.ev.length=0}
function pageDone(){
 const R=RUN,d=G.door,b=G.goal==='boss'?G.boss.boss:'';const hits=G.hits;SIM.finish(G);ME.prog++;ME.best=Math.max(ME.best,R.depth);if(G.drop)R.drop=G.drop;R.redraw=1+(ME.up.re||0)+2*(R.gl.reroll||0);R.door=null;R.doors=null;tally();SND.hush();
 if(R.gold>=150)feat('rich');if(R.best>=500)feat('hit');
 if(b){const i={snail:'ch1',king:'ch2',worm:'ch3',hand:'win'}[b];if(!R.ended)feat(i);if(!hits)feat('nohit');if(b==='king'&&SIM.on(R).length<=6)feat('small');R.todo=['great','gloss','fine'];if(b==='king'&&!R.ended)toast('The page folds out','Your body can grow one ring wider.',4000)}
 else R.todo=['part',d.prize==='part'?'fine':d.prize];
 if(R.ended&&SIM.where(R.depth).end>5)feat('deep');
 if(b==='hand'&&!R.ended){R.ended=1;R.todo=['great','gloss','fine'];ME.wins++;ME.hw[R.hero]=1;ME.pmax=Math.max(ME.pmax,R.pen);if(R.pen>=5)feat('pen5');if(Object.keys(ME.hw).length>=3)feat('all6');save();G=null;return victory()}
 G=null;hud.classList.remove('on');save();next()}
function tally(){const R=RUN;for(const k in R.foes){ME.foes[k]=(ME.foes[k]||0)+R.foes[k];ME.kills+=R.foes[k]}R.foes={};if((ME.foes.snailk||0)>=25)feat('snail');if(ME.kills>=1000)feat('kill')}
const earn=R=>Math.round((R.depth*1.600+[5,11,17,22].filter(x=>R.depth>x).length*6)*(1+.15*R.pen));
function portrait(){const c=$('#fin canvas');if(!c)return;const R=RUN||fin;tt={R,t:0,b:0,n:1e9,q:[],c}}
let fin=null;
function stats4(R){return`<div class="st"><div><b>${R.depth}</b><span>pages</span></div><div><b>${R.kills}</b><span>struck out</span></div><div><b>${ART.fmt(R.best)}</b><span>hardest hit</span></div><div><b>${Math.floor(R.time/60)}:${String(Math.floor(R.time%60)).padStart(2,'0')}</b><span>fighting</span></div></div>`}
function victory(){mode='fin';ch(0);const R=RUN;hud.classList.remove('on');show(`<div class="w c"><div id="fin"><h2 style="font-size:clamp(64px,20vw,120px);color:#ffd75a">Finis</h2><p style="color:var(--pa);font-size:21px;max-width:24em">The Scribe puts down the quill. In the margin, something waves back. It is <b>${esc(nameOf(R))}</b>.</p><canvas></canvas>${stats4(R)}<div class="row" style="width:100%;max-width:460px"><button class="go" id="on">Keep going past the end</button><button class="go b" id="cl">Close the book</button></div><p style="color:var(--pa)">Past the end, it only gets worse.</p></div></div>`);portrait();on('#on',()=>{save();next()});on('#cl',()=>over(1))}
function over(won){
 const R=RUN;mode='fin';tally();const n=earn(R),had=ME.pig;ME.pig+=n;ME.prog++;fin=R;const by=G&&G.boss&&!won?BOSS[G.boss.boss].n:'';ch(SIM.where(R.depth).ch);G=null;RUN=null;SND.hush();hud.classList.remove('on');save();
 show(`<div class="w c"><div id="fin"><h2 style="font-size:clamp(46px,14vw,84px);color:var(--pa)">${won?'The end, for now':'Scraped off'}</h2><p style="color:var(--pa);font-size:20px"><b>${esc(nameOf(R))}</b>${won?'':by?', undone by '+by:', last seen on page '+(R.depth+1)}</p><canvas></canvas>${stats4(R)}<p style="color:#ffd75a;font-size:22px;font-weight:700">+${n} pigment (${ME.pig})</p><div class="row" style="width:100%;max-width:460px"><button class="go" id="ag">Again</button><button class="go b" id="be">Spend pigment</button><button class="go b" id="hm">Title</button></div></div></div>`);portrait();
 on('#ag',()=>begin(R.hero,R.pen));on('#be',between);on('#hm',title)}
/* ---------- between books ---------- */
function between(){mode='menu';ch(0);const b=(k,n,x,c,lv,mx,f)=>`<button class="card" data-u="${k}" ${c===undefined||ME.pig<c?'disabled':''}><h3>${n}${mx>1?` ${lv} of ${mx}`:''}</h3><p>${x}</p><small>${c===undefined?'Finished':c+' pigment'}</small></button>`;
 const q=ME.quire+1;show(`<div class="w"><div class="hd"><div><h2>Pigments</h2><p>You have <b style="color:#ffd75a">${ME.pig}</b>. What you grind here stays ground.</p></div><button class="go b" id="bk">Back</button></div><div class="g2">${QUIRE[q]?b('quire',QUIRE[q].n,QUIRE[q].x,QUIRE[q].c):''}${Object.keys(UP).map(k=>{const u=UP[k],l=ME.up[k]||0;return b(k,u.n,u.x,u.c[l],l,u.max)}).join('')}</div><h2 style="color:var(--pa);font-size:34px;margin-top:8px">Feats</h2><div class="g2">${Object.keys(FEAT).map(k=>{const f=FEAT[k],h=Object.keys(HERO).find(h=>HERO[h].feat===k);return`<div class="card" style="${ME.feats[k]?'background:#ffe39a':''}"><h3>${f.n}</h3><p>${f.x}${k==='snail'&&!ME.feats[k]?' ('+(ME.foes.snailk||0)+')':k==='kill'&&!ME.feats[k]?' ('+ME.kills+')':''}</p><small>${ME.feats[k]?'Done':f.p+' pigment'}${h?', and '+HERO[h].n:''}</small></div>`}).join('')}</div></div>`);
 on('#bk',title);on('[data-u]',e=>{const k=e.dataset.u;if(k==='quire'){ME.pig-=QUIRE[q].c;ME.quire++}else{ME.pig-=UP[k].c[ME.up[k]||0];ME.up[k]=(ME.up[k]||0)+1}SND.fx('up');save();const y=scr.scrollTop;between();scr.scrollTop=y})}
function index(sel){mode='menu';ch(0);const ids=Object.keys(PARTS),n=ids.filter(i=>ME.seen[i]).length;show(`<div class="w"><div class="hd"><div><h2>Index</h2><p>${n} of ${ids.length} parts. ${ME.pairs.length} of ${PAIR.length} pairings.</p></div><button class="go b" id="bk">Back</button></div>${sel?`<div class="card ic">${ic('PA',sel,66)}<h3>${PARTS[sel].n}</h3><p>${PARTS[sel].x}</p><small>${RAR[PARTS[sel].q]}. ${PARTS[sel].f}</small></div>`:''}<div class="ix">${ids.map(i=>ME.seen[i]?`<button data-x="${i}" aria-label="${esc(PARTS[i].n)}">${ic('PA',i,56)}</button>`:'<button class="un" disabled>?</button>').join('')}</div><h2 style="color:var(--pa);font-size:34px">Pairings</h2><div class="g2">${PAIR.map(p=>ME.pairs.includes(p[2])?`<div class="card"><h3>${p[2]}</h3><p>${PARTS[p[0]].n} beside ${PARTS[p[1]].n.toLowerCase()}. ${p[3]}</p></div>`:`<div class="card" style="opacity:.6"><h3>Not found</h3><p>${ME.seen[p[0]]&&ME.seen[p[1]]?'You have held both halves of this one.':'Two things that belong together.'}</p></div>`).join('')}</div></div>`);on('#bk',title);on('[data-x]',e=>{const y=scr.scrollTop;index(e.dataset.x);scr.scrollTop=0})}

/* ---------- loop ---------- */
function size(){W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,2)*(size.q||1);cv.width=W*dpr|0;cv.height=H*dpr|0}
addEventListener('resize',size);size();
let last=performance.now();
function poster(dt){/* title and end screens: a creature plays itself */
 const o=tt,R=o.R;o.t+=dt;o.b-=dt;const end=!!o.c;if(o.b<=0){o.b=HERO[R.hero].beat&&HERO[R.hero].beat<1.600?HERO[R.hero].beat:1.100;o.th=1;o.n++;if(!end&&o.n>7){o.R=zoo();o.n=0;o.pop=1}SND.beat();for(const s of SIM.plan(o.R,0,0,1,{kills:20}))o.q.push({t:o.t+.05+s.l*.1,p:s.p,ink:s.ink,w:s.pow})}
 o.q=o.q.filter(x=>{if(x.t>o.t)return true;x.p.lit=1;x.p.li=x.ink;SND.part(x.p,x.w);return false});for(const p of o.R.parts)p.lit=Math.max(0,(p.lit||0)-dt*3);o.th=Math.max(0,(o.th||0)-dt*4);o.pop=Math.max(0,(o.pop||0)-dt*3);
 let g,w,h,D;if(end){const c=o.c;if(!c.isConnected){tt=null;return}D=2;w=c.clientWidth;h=c.clientHeight;if(c.width!==w*2){c.width=w*2;c.height=h*2}g=c.getContext('2d');g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,w,h)}
 else{g=g2;w=W;h=H;D=dpr;g.setTransform(D,0,0,D,0,0);const M=90,bw=w,bh=h,k='t'+w+'x'+h;if(!bgc[k]){bgc={};bgc[k]=ART.bg(w-50,h-50,'lapis',Math.min(2,dpr),5)}g.drawImage(bgc[k].cv,25-M,25-M,w-50+M*2,h-50+M*2)}
 let rad=40;for(const p of SIM.on(o.R))rad=Math.max(rad,Math.hypot(SIM.px(p.q,p.r),SIM.py(p.r))+34);const port=h>w,z=Math.min((end?h*.42:port?Math.min(w*.44,h*.21):Math.min(w*.2,h*.27))/rad,2.600)*(1+.12*o.pop);
 const cx=end||port||w<760?w/2:w/2,cy=end?h*.46:h*(port?.5:.46);g.save();g.translate(cx,cy);g.scale(z,z);g.fillStyle='rgba(8,2,18,.34)';g.beginPath();g.ellipse(0,rad*.6+22,rad*.95,12,0,0,7);g.fill();ART.body(g,o.R,{x:0,y:Math.sin(o.t*2.700)*3,fx:1,t:o.t,walk:o.t*6,mv:60,vx:Math.sin(o.t*2)*60,z:Math.min(3.500,Math.ceil(z*D*2)/2),thump:o.th,plain:1});g.restore()}
function loop(now){
 requestAnimationFrame(loop);let dt=Math.min(.05,(now-last)/1000);last=now;
 if(mode==='fight'&&G){if(!paused){ft+=(dt*1000-ft)*.05;if(ft>24&&G.t>3&&(size.q||1)>.55){size.q=(size.q||1)*.8;ft=16;size()}
   if(stop>0)stop-=dt;else{acc+=dt;let n=0;while(acc>=1/60&&n++<3){SIM.step(G,1/60,inp());acc-=1/60;G.shake*=.88;if(G.shake<.3)G.shake=0;if(G.phase==='done'||G.phase==='dead')break}if(n>=3)acc=0}
   evs();if((hudT-=dt)<=0){hudT=.08;hudUp()}}
  ART.frame(g2,V,W,H,dpr);
  if(!paused&&G.phase==='done')pageDone();else if(!paused&&G.phase==='dead'){G.dT=(G.dT||0)+dt;if(G.dT<=dt*1.500){ART.scatter(V,G.me.x,G.me.y,60,['#1d1320','#d8331f',HERO[RUN.hero].col],420);hudUp()}SIM.step(G,dt*.3,{});if(G.dT>1.700)over(0)}}
 else if((mode==='title'||mode==='fin')&&tt)poster(dt);else if(mode==='sg'&&sg)sgDraw(dt);
}
$('#il').append(ART.icon('sun',48));$('#lp').append(ART.icon('wings',54));SND.set(!!ME.set.snd,!!ME.set.mus);
title();requestAnimationFrame(loop);
globalThis.__D={get RUN(){return RUN},set RUN(r){RUN=r},get ME(){return ME},get G(){return G},get mode(){return mode},get sg(){return sg},next,fight,title,surgery,drop,size,over,victory};
}
