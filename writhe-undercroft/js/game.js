'use strict';
/* =====================================================================
   GAME: state, loop, level-ups, cysts, screens
   ===================================================================== */
const G={state:'menu',t:0,strain:META.strain||'writhe',level:1,xp:0,kills:0,enemies:[],projs:[],eproj:[],clouds:[],puddles:[],larvae:[],bolts:[],rings:[],gems:[],pickups:[],parts:[],decals:[],texts:[],
  organs:{},traits:{},banished:new Set(),dmgBy:{},dmgTaken:0,spawnAcc:0,ev:{},lastElite:0,boss:null,bossKills:0,pendingLv:0,won:false,endless:false,nearest:null,hurt:0,rerolls:0,banishes:0,bonusDna:0,demo:true};

function resetWorld(strain,demo){
  Object.assign(G,{t:0,strain,level:1,xp:0,kills:0,enemies:[],projs:[],eproj:[],clouds:[],puddles:[],larvae:[],bolts:[],rings:[],gems:[],pickups:[],parts:[],decals:[],texts:[],
    organs:{},traits:{},banished:new Set(),dmgBy:{},dmgTaken:0,spawnAcc:0,ev:{},lastElite:0,boss:null,bossKills:0,pendingLv:0,won:false,endless:false,nearest:null,hurt:0,
    rerolls:2+(META.shop.gest||0),banishes:1+(META.shop.ban||0),bonusDna:0,demo:!!demo,
    pops:[],combo:0,comboT:0,hitstop:0,propDead:new Set(),propLive:new Set(),propT:0,nLatched:0,tutT:0,seenHurl:false});
  Object.assign(PL,{x:0,y:0,vx:0,vy:0,inv:1,anchors:[],strikes:[],dashCd:0,charge:0,dashT:0,searchT:0,load:0,revive:META.shop.revive?1:0,biteT:0,dragT:0,hold:null,hurlCd:0,tickMass:0,acc:0,pvx:0,pvy:0});
  nW=0;wRef.fill(null);
  G.organs[STRAINS[strain].organ]={lv:1,cd:.6,evo:false};
  recalc();PL.hp=S.maxHp;cam.x=0;cam.y=0;
  $('boss').classList.add('hide');
}
function startRun(){
  audioInit();resetWorld(G.strain,false);META.runs++;saveMeta();
  for(let i=0;i<(META.shop.start||0);i++){G.level++;G.pendingLv++}
  showScreen(null);$('hud').classList.remove('hide');G.state='play';buildHUD();
  inp.dashHeld=false;inp.dashRelease=false;
  if(G.pendingLv)openLevel();else toast('Crawl');
}

/* ---------- loop ---------- */
let last=performance.now(),acc=0;
function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.min(.1,(now-last)/1000);last=now;
  const live=()=>G.state==='play'||G.state==='menu';
  if(G.hitstop>0){G.hitstop-=dt;render();hud(dt);return}
  if(live()){acc+=dt;let n=0;while(acc>=1/60&&n<4&&live()){step(1/60);acc-=1/60;n++}if(n===4)acc=0}
  render();hud(dt);
}
function demoInput(){const t=G.t;inp.x=Math.cos(t*.35)*.8;inp.y=Math.sin(t*.47)*.8;if(G.enemies.length<26&&R()<.05)spawnOne(pick(['mite','mite','flea','slime','jelly']))}
function step(dt){
  G.t+=dt;readInput();if(G.state==='menu'){demoInput();inp.dashRelease=false;inp.dashHeld=false}
  playerStep(dt);wormsStep(dt);enemiesStep(dt);organsStep(dt);projStep(dt);pickupsStep(dt);fxStep(dt);
  if(G.state==='play'){director(dt);tutorialTick(dt)}
  cam.x+=(PL.x+PL.vx*.22-cam.x)*Math.min(1,dt*5);cam.y+=(PL.y+PL.vy*.22-cam.y)*Math.min(1,dt*5);cam.shake*=Math.exp(-9*dt);
  const[hw,hh]=viewHalf();let on=0;for(const e of G.enemies)if(Math.abs(e.x-cam.x)<hw&&Math.abs(e.y-cam.y)<hh)on++;
  musicTick(dt,G.state==='menu'?.1:Math.min(1,on/110+(G.boss?.45:0)));
  G.hurt=Math.max(0,G.hurt-dt*2.5);
  if(G.state==='menu'){G.xp=0;return}
  let req=XPREQ(G.level);while(G.xp>=req){G.xp-=req;G.level++;G.pendingLv++;req=XPREQ(G.level)}
  if(G.pendingLv>0&&G.state==='play'){recalc();openLevel()}
}

/* ---------- render ---------- */
function render(){
  screenXform();ctx.fillStyle='#070304';ctx.fillRect(0,0,VW,VH);
  worldXform();
  drawGround();drawUnder();drawRocks();drawPickups();drawEnemies();drawPlayer();drawWeaponsFx();drawPops();
  collectLights();
  // coloured bloom, additive, in world space
  ctx.globalCompositeOperation='lighter';
  if(META.settings.hi)for(let i=0;i<nL;i++){const L=LIGHTS[i];if(!L.col)continue;ctx.globalAlpha=L.a*.24;ctx.drawImage(tinted(L.col),L.x-L.r*.7,L.y-L.r*.7,L.r*1.4,L.r*1.4)}
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  drawParts();
  if(META.settings.forces&&G.state!=='menu')drawForces();
  // darkness with holes cut by every light source
  screenXform();
  const W=lightCv.width,H=lightCv.height;
  lctx.setTransform(1,0,0,1,0,0);lctx.globalCompositeOperation='source-over';lctx.globalAlpha=1;
  lctx.fillStyle=G.boss?`rgba(26,0,6,${.9+Math.sin(G.t*3)*.03})`:'rgba(4,0,3,.84)';lctx.fillRect(0,0,W,H);
  lctx.globalCompositeOperation='destination-out';
  const k=ZOOM*LS;
  for(let i=0;i<nL;i++){const L=LIGHTS[i],r=L.r*k,x=toSX(L.x)*LS,y=toSY(L.y)*LS;if(x<-r||y<-r||x>W+r||y>H+r)continue;lctx.globalAlpha=L.a;lctx.drawImage(lightSprite,x-r,y-r,r*2,r*2)}
  lctx.globalAlpha=1;lctx.globalCompositeOperation='source-over';
  ctx.drawImage(lightCv,0,0,VW,VH);
}
function collectLights(){
  nL=0;const[hw,hh]=viewHalf(),on=(x,y,m)=>Math.abs(x-cam.x)<hw+m&&Math.abs(y-cam.y)<hh+m;
  addLight(PL.x,PL.y,Math.max(440,hyp(hw,hh)*.95)+PL.r*4,null,1);addLight(PL.x,PL.y,PL.r*5,'#ff3050',.8);
  if(PL.dashT>0)addLight(PL.x,PL.y,200,'#d9f27a',.6);
  forChunks(cam.x-hw-150,cam.y-hh-150,cam.x+hw+150,cam.y+hh+150,c=>{for(const g of c.glow)addLight(g.x,g.y,150+18*Math.sin(G.t*1.3+g.ph),'#38e0c8',.75)});
  let n=0;for(const g of G.gems){if(n>90)break;if(!on(g.x,g.y,20))continue;n++;addLight(g.x,g.y,g.v>=20?60:g.v>=5?40:26,g.v>=20?'#ffd24a':g.v>=5?'#7ad8ff':null,.8)}
  for(const p of G.pickups)if(on(p.x,p.y,60))addLight(p.x,p.y,p.k==='cyst'?110:60,p.k==='cyst'?'#ffb040':'#d9f27a',1);
  for(const p of G.puddles)if(on(p.x,p.y,60))addLight(p.x,p.y,p.r*2.2,'#7cf06a',.45*Math.min(1,p.life/p.max*2));
  for(const c of G.clouds)if(on(c.x,c.y,80))addLight(c.x,c.y,c.r*2,'#d7e64e',.5*Math.min(1,c.life/c.max*2));
  for(const b of G.bolts)for(const p of b.pts)addLight(p[0],p[1],90,'#7ad8ff',b.t*5);
  for(const r of G.rings)addLight(r.x,r.y,r.r*1.3+40,`rgb(${r.col})`,.5*(1-r.t/.45));
  for(const p of G.pops)if(p.r>40)addLight(p.x,p.y,p.r*1.5,`rgb(${p.col})`,.8*(1-p.t/.3));
  for(const b of G.eproj)addLight(b.x,b.y,46,'#ffb040',.9);
  for(const e of G.enemies){if(!on(e.x,e.y,80))continue;
    if(e.type==='drone')addLight(e.x,e.y,e.aim?80:46,'#ff3a2a',.9);
    else if(e.type==='jelly')addLight(e.x,e.y,90,'#c98bff',.55+e.pulse*.4);
    else if(e.type==='leviathan')addLight(e.x,e.y,280,'#c98bff',.7+e.pulse*.3);
    else if(e.type==='pod')addLight(e.x,e.y,70,'#9ae05a',.55);
    else if(e.type==='burrower'&&e.st===1)addLight(e.x,e.y,110,'#ff6a3a',.9);
    else if(e.elite)addLight(e.x,e.y,90,'#ffd24a',.45);
    else if(e.boss)addLight(e.x,e.y,180,'#ff3a50',.5)}
}

/* ---------- HUD ---------- */
let lastClock='',hudBuildSig='';
function hud(dt){
  $('hurt').style.opacity=G.hurt*.9;
  if(G.state==='menu')return;
  $('xp').firstElementChild.style.width=(clamp(G.xp/XPREQ(G.level),0,1)*100)+'%';
  $('lvl').textContent='Lv '+G.level;
  const s=Math.floor(G.t),c=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
  if(c!==lastClock){lastClock=c;$('clock').firstElementChild.textContent=c;$('kills').textContent=G.kills+' kills'}
  if(G.boss)$('boss').querySelector('i').style.width=(clamp(G.boss.hp/G.boss.maxhp,0,1)*100)+'%';
  {const f=clamp(PL.hp/S.maxHp,0,1),el=$('hp');el.querySelector('i').style.width=(f*100)+'%';el.querySelector('u').style.width=(f*100)+'%';el.querySelector('span').textContent=Math.ceil(Math.max(0,PL.hp))+' / '+Math.round(S.maxHp);el.classList.toggle('low',f<.3)}
  dashBtn.classList.toggle('cool',PL.dashCd>0);hurlBtn.classList.toggle('cool',PL.hurlCd>0&&!PL.hold);hurlBtn.classList.toggle('hold',!!PL.hold);hurlBtn.textContent=PL.hold?'Throw':'Hurl';
  const cb=$('combo');if(G.combo>=10){cb.style.opacity=1;cb.textContent=`Frenzy ${G.combo} · +${Math.min(50,G.combo)}% XP`}else cb.style.opacity=0;
  if(hintT>0){hintT-=dt;if(hintT<=0)$('hint').style.opacity=0}
  const sig=JSON.stringify([G.organs,G.traits].map(o=>Object.entries(o).map(([k,v])=>k+(v.lv||v)+(v.evo?'e':''))));if(sig!==hudBuildSig){hudBuildSig=sig;buildHUD()}
  if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').style.opacity=0}
}
function buildHUD(){
  $('bo').innerHTML=Object.entries(G.organs).map(([id,o])=>`<div class="bi${o.evo?' evo':''}" title="${ORG[id].name}">${svgI(id,ORG[id].col)}<b>${o.evo?'★':o.lv}</b></div>`).join('');
  $('bt').innerHTML=Object.entries(G.traits).map(([id,l])=>`<div class="bi" title="${TRA[id].name}">${svgI(id,TRA[id].col)}<b>${l}</b></div>`).join('');
}
function hitstop(s){if(G.state==='play')G.hitstop=Math.min(.15,Math.max(G.hitstop||0,s))}
let hintT=0;function hint(s,d){$('hint').textContent=s;$('hint').style.opacity=1;hintT=d||5}
/* first-run tutorial and first-sight hints */
META.seen=META.seen||{};
const TUT=[[1,TOUCH?'Drag anywhere to crawl. Your worms grip the ground ahead and pull you along.':'WASD to crawl. Your worms grip the ground ahead and pull you along.'],
  [9,'Organs fire on their own. Collect glowing biomass crystals to mutate.'],
  [18,TOUCH?'Hold Lunge to coil, release to fling yourself. You ram straight through small prey.':'Hold Space to coil, release to fling yourself. You ram straight through small prey.'],
  [28,TOUCH?'Tap Hurl to seize prey on a sinew. Crawl to whirl it around, tap again to throw it.':'E or right-click seizes prey on a sinew. Crawl to whirl it around, press again to throw it.'],
  [40,'Rocks give your tendrils a stronger grip; slime pools a weak one.']];
function tutorialTick(dt){if(META.seen.tut)return;for(const[t,s]of TUT)if(G.t>=t&&G.tutT<t){G.tutT=t;hint(s,7);if(t===40){META.seen.tut=1;saveMeta()}}}
const FIRST={tick:'A tick is drinking you, and its weight slows your crawl. Lunge to fling it off, or whip back and forth while you are still light.',burrow:'The floor is cracking: something is about to erupt. Get clear!',pod:'Bile pods burst into acid and set each other off. Hurl prey into them.',cyst:'A gestation cyst: grab it for free mutations, or an evolution.'};
function tutorial(k){if(META.seen[k]||G.state!=='play')return;META.seen[k]=1;saveMeta();hint(FIRST[k],6)}
let toastT=0;function toast(s){$('toast').textContent=s;$('toast').style.opacity=1;toastT=2.2}

/* ---------- level up ---------- */
function upgradePool(){
  const pool=[],oc=Object.keys(G.organs).length,tc=Object.keys(G.traits).length;
  for(const id in ORG){if(G.banished.has(id))continue;const o=G.organs[id];if(o){if(!o.evo&&o.lv<5)pool.push({k:'organ',id,lv:o.lv+1,w:1.3})}else if(oc<6)pool.push({k:'organ',id,lv:1,w:.9})}
  for(const id in TRA){if(G.banished.has(id))continue;const l=G.traits[id]||0;if(l){if(l<5)pool.push({k:'trait',id,lv:l+1,w:1.1})}else if(tc<6)pool.push({k:'trait',id,lv:1,w:.85})}
  return pool;
}
function rollOptions(n){
  const pool=upgradePool(),out=[];
  while(out.length<n&&pool.length){let s=0;for(const p of pool)s+=p.w;let r=R()*s,i=0;for(;i<pool.length;i++){r-=pool[i].w;if(r<=0)break}out.push(pool.splice(Math.min(i,pool.length-1),1)[0])}
  if(!out.length)out.push({k:'feast'},{k:'dna'});
  return out;
}
function applyUp(u){
  if(u.k==='organ'){if(u.lv===1)G.organs[u.id]={lv:1,cd:.3,evo:false};else G.organs[u.id].lv=u.lv}
  else if(u.k==='trait')G.traits[u.id]=u.lv;
  else if(u.k==='feast')healPlayer(S.maxHp*.4);
  else if(u.k==='dna')G.bonusDna+=12;
  const hp=PL.hp;recalc();if(u.k==='trait'&&u.id==='hyper')PL.hp=Math.min(S.maxHp,hp+20);
}
function upCard(u,i){
  if(u.k==='feast')return`<button class="up" data-i="${i}" style="color:#ff9f7a"><div class="hd"><span class="icon">${svgI('heal','#ff9f7a')}</span><b>Gorge</b></div><p>Heal 40% of your health.</p></button>`;
  if(u.k==='dna')return`<button class="up" data-i="${i}" style="color:#d9f27a"><div class="hd"><span class="icon">${svgI('dna','#d9f27a')}</span><b>Hoard DNA</b></div><p>+12 DNA when this life ends.</p></button>`;
  const org=u.k==='organ',d=org?ORG[u.id]:TRA[u.id],col=d.col;
  const desc=org?d.desc[u.lv-1]:d.desc;
  let ev='';
  if(org){ev=`Evolves with ${TRA[d.evo.need].name}`+(G.traits[d.evo.need]?' (owned)':'')}
  else{const o=Object.keys(ORG).find(k=>ORG[k].evo.need===u.id);if(o)ev=`Evolves ${ORG[o].name}`+(G.organs[o]?' (owned)':'')}
  const tag=(u.lv===1?(org?'New organ':'New trait'):(org?'Organ':'Trait')+' level '+u.lv);
  return`<button class="up${G.banMode?' banish':''}" data-i="${i}" style="color:${col}"><div class="hd"><span class="icon">${svgI(u.id,col)}</span><div><b style="color:var(--ink)">${d.name}</b><div class="tag">${tag}</div></div></div><p>${desc}</p><div class="ev">${ev}</div><div class="pips">${[1,2,3,4,5].map(n=>`<i class="${n<=u.lv?'on':''}"></i>`).join('')}</div></button>`;
}
function openLevel(){
  G.state='levelup';G.banMode=false;sfx('level');
  if(!G.lvOpts)G.lvOpts=rollOptions(3);
  drawLevel();showScreen('sLevel');
}
function drawLevel(){
  $('cards').innerHTML=G.lvOpts.map(upCard).join('');
  $('lvSub').textContent=G.banMode?'Choose a mutation to remove from this life for good.':`Level ${G.level-G.pendingLv+1}. Your biomass reorganises. Choose a mutation.`+(G.pendingLv>1?` (${G.pendingLv} waiting)`:'');
  $('bReroll').textContent=`Reroll (${G.rerolls})`;$('bReroll').disabled=G.rerolls<=0;
  $('bBanish').textContent=G.banMode?'Cancel banish':`Banish (${G.banishes})`;$('bBanish').disabled=G.banishes<=0&&!G.banMode;
}
function chooseCard(i){
  const u=G.lvOpts[i];if(!u)return;
  if(G.banMode){if(u.id){G.banished.add(u.id);G.banishes--;G.banMode=false;G.lvOpts.splice(i,1);const extra=rollOptions(3).filter(o=>!G.lvOpts.some(q=>q.id===o.id&&q.k===o.k));while(G.lvOpts.length<3&&extra.length)G.lvOpts.push(extra.shift());drawLevel()}return}
  applyUp(u);closeLevel();
}
function closeLevel(){
  G.lvOpts=null;G.pendingLv--;
  if(G.pendingLv>0){openLevel();return}
  showScreen(null);G.state='play';inp.dashHeld=false;inp.dashRelease=false;last=performance.now();
  shockwave(PL.x,PL.y,230,0,520,0,'level');G.rings[G.rings.length-1].col='217,242,122';
}
$('cards').addEventListener('click',e=>{const b=e.target.closest('.up');if(b)chooseCard(+b.dataset.i)});
$('bReroll').onclick=()=>{if(G.rerolls>0){G.rerolls--;G.lvOpts=rollOptions(3);drawLevel()}};
$('bBanish').onclick=()=>{if(G.banMode){G.banMode=false}else if(G.banishes>0)G.banMode=true;drawLevel()};
$('bSkip').onclick=()=>{healPlayer(S.maxHp*.15);closeLevel()};

/* ---------- gestation cysts ---------- */
function openCyst(opt){
  if(G.state!=='play')return;G.state='cyst';sfx('cyst');
  const rew=[];
  const evo=Object.keys(G.organs).find(id=>{const o=G.organs[id];return o.lv>=5&&!o.evo&&G.traits[ORG[id].evo.need]});
  if(evo){G.organs[evo].evo=true;rew.push({gold:true,id:evo,name:ORG[evo].evo.name,desc:ORG[evo].evo.desc,col:'#ffd24a'})}
  const n=(opt.boss?3:1)-(evo?1:0);
  for(let i=0;i<n;i++){const u=rollOptions(1)[0];if(!u)break;applyUp(u);
    if(u.k==='organ'||u.k==='trait'){const d=u.k==='organ'?ORG[u.id]:TRA[u.id];rew.push({id:u.id,name:d.name+(u.lv>1?' → level '+u.lv:''),desc:u.k==='organ'?d.desc[u.lv-1]:d.desc,col:d.col})}
    else rew.push({id:u.k==='feast'?'heal':'dna',name:u.k==='feast'?'Gorge':'Hoard DNA',desc:u.k==='feast'?'Healed 40%':'+12 DNA',col:'#d9f27a'})}
  recalc();
  $('cyT').textContent=evo?'Evolution':'Gestation cyst';
  $('cyR').innerHTML=rew.map((r,i)=>`<div class="reward${r.gold?' gold':''}" style="animation-delay:${.5+i*.15}s"><span class="icon" style="color:${r.col}">${svgI(r.id,r.col)}</span><div><b>${r.name}</b><br><span style="color:var(--dim);font-size:13px">${r.desc}</span></div></div>`).join('');
  showScreen('sCyst');if(evo){sfx('evolve');shake(10)}
}
$('bAbsorb').onclick=()=>{showScreen(null);G.state='play';last=performance.now();inp.dashHeld=false;if(G.pendingLv>0)openLevel()};

/* ---------- pause ---------- */
function pause(){if(G.state!=='play')return;G.state='paused';renderPause();showScreen('sPause')}
function resume(){showScreen(null);G.state='play';last=performance.now();inp.dashHeld=false;inp.dashRelease=false}
function renderPause(){
  const org=Object.entries(G.organs).map(([id,o])=>{const d=ORG[id],need=TRA[d.evo.need].name,have=G.traits[d.evo.need];
    return`<div class="li"><span class="icon" style="color:${d.col}">${svgI(id,d.col)}</span><div><b>${o.evo?d.evo.name:d.name} ${o.evo?'★':'· level '+o.lv}</b><span>${o.evo?d.evo.desc:`Evolves at level 5 with ${need}${have?' (owned)':''}, inside a cyst`}</span></div></div>`}).join('');
  const tr=Object.entries(G.traits).map(([id,l])=>`<div class="li"><span class="icon" style="color:${TRA[id].col}">${svgI(id,TRA[id].col)}</span><div><b>${TRA[id].name} · level ${l}</b><span>${TRA[id].desc}</span></div></div>`).join('');
  $('pBuild').innerHTML=`<div class="stats">${[['Health',Math.ceil(PL.hp)+' / '+Math.round(S.maxHp)],['Mass',S.mass.toFixed(2)],['Grip per tendril',Math.round(S.grip)],['Tendrils',S.anchors],['Worms',nW],['Armour',S.armor],['Crawl speed',Math.round(S.speed)],['Time',lastClock]].map(([a,b])=>`<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>
   <h3>Organs</h3><div class="list">${org}</div>${tr?`<h3>Traits</h3><div class="list">${tr}</div>`:''}`;
}
$('pauseBtn').onclick=pause;$('bResume').onclick=resume;
$('bQuit').onclick=()=>endRun(false,true);

/* ---------- end of a life ---------- */
function endRun(win,quit){
  if(G.state==='over')return;G.state='over';
  const dna=Math.floor((G.kills/7+G.t/5+G.bossKills*45+G.level*3+G.bonusDna)*(1+.12*(META.shop.greed||0))*(win?1.5:1));
  META.dna+=dna;const b=META.best;b.time=Math.max(b.time,G.t);b.kills=Math.max(b.kills,G.kills);b.level=Math.max(b.level,G.level);saveMeta();
  $('oT').textContent=win?'Surfaced':quit?'Abandoned':'Dissipated';
  $('oSub').textContent=win?'Ten minutes. You burst up through the floor of the world above, and you are hungry.':quit?'You let the body go slack and sink back into the Undercroft.':'The Undercroft took you apart and gave the pieces to everything else.';
  $('oStats').innerHTML=[['Survived',lastClock],['Level',G.level],['Kills',G.kills],['Bosses',G.bossKills],['DNA earned','+'+dna]].map(([a,v])=>`<div><span>${a}</span><b>${v}</b></div>`).join('');
  const ent=Object.entries(G.dmgBy).sort((a,b)=>b[1]-a[1]),mx=ent.length?ent[0][1]:1;
  const nm=k=>ORG[k]?(G.organs[k]&&G.organs[k].evo?ORG[k].evo.name:ORG[k].name):({lunge:'Lunge (ram)',rupture:'Rupture',hurl:'Hurl (thrown prey)',bile:'Bile pods'})[k]||k;
  $('oDmg').innerHTML=ent.map(([k,v])=>`<tr><td>${nm(k)}</td><td style="width:45%"><div class="dbar" style="width:${v/mx*100}%;background:${ORG[k]?ORG[k].col:'#d9f27a'}"></div></td><td class="n">${Math.round(v).toLocaleString()}</td></tr>`).join('')||'<tr><td>Nothing yet</td></tr>';
  $('bEndless').classList.toggle('hide',!win);
  showScreen('sOver');$('hud').classList.add('hide');
}
$('bAgain').onclick=startRun;
$('bEndless').onclick=()=>{G.endless=true;G.state='play';showScreen(null);$('hud').classList.remove('hide');last=performance.now();toast('Endless hunger')};
$('bMenu').onclick=()=>toMenu();

/* ---------- menu, shop, codex, settings ---------- */
let backTo='sMenu';
function showScreen(id){for(const s of document.querySelectorAll('.screen'))s.classList.toggle('hide',s.id!==id)}
function toMenu(){resetWorld(G.strain,true);G.state='menu';$('hud').classList.add('hide');renderMenu();showScreen('sMenu')}
function onCloudStatus(){const el=$('saveSt');if(!el)return;el.textContent=CLOUD.status==='cloud'?'Progress is saved to your Claude account.':CLOUD.status==='error'?'Could not reach your saved progress just now; it will retry.':'Progress is saved on this device only.'}
function onCloudLoad(){if(META.unlocked[META.strain])G.strain=META.strain;if(G.state==='menu'){resetWorld(G.strain,true);renderMenu()}onCloudStatus()}
function renderMenu(){
  $('dnaM').textContent=META.dna;onCloudStatus();
  $('strains').innerHTML=Object.entries(STRAINS).map(([id,s])=>{const un=META.unlocked[id];
    return`<button class="strain${G.strain===id?' sel':''}" data-s="${id}"><b>${s.name}</b><span>${s.desc}</span><small>${s.hp} health · mass ${s.mass} · ${s.worms} worms</small>${un?'':`<span class="lock">Unlock for ${s.cost} DNA</span>`}</button>`}).join('');
  const b=META.best;$('best').textContent=b.time?`Longest life ${Math.floor(b.time/60)}:${String(Math.floor(b.time%60)).padStart(2,'0')} · most kills ${b.kills} · highest level ${b.level}`:'';
  $('bPlay').disabled=!META.unlocked[G.strain];
}
$('strains').addEventListener('click',e=>{const b=e.target.closest('.strain');if(!b)return;const id=b.dataset.s,s=STRAINS[id];
  if(!META.unlocked[id]){if(META.dna>=s.cost){META.dna-=s.cost;META.unlocked[id]=true;saveMeta();sfx('evolve')}else{b.animate([{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'none'}],{duration:200});return}}
  G.strain=id;META.strain=id;saveMeta();resetWorld(id,true);renderMenu()});
$('bPlay').onclick=startRun;
$('bShop').onclick=()=>{renderShop();backTo='sMenu';showScreen('sShop')};
$('bCodex').onclick=()=>{renderCodex();showScreen('sCodex')};
$('bSet').onclick=()=>{backTo='sMenu';openSettings()};
$('bPSet').onclick=()=>{backTo='sPause';openSettings()};
for(const b of document.querySelectorAll('[data-back]'))b.onclick=()=>{if(backTo==='sMenu')renderMenu();showScreen(backTo)};
function renderShop(){
  $('dnaS').textContent=META.dna;
  $('shopL').innerHTML=SHOP.map(s=>{const l=META.shop[s.id]||0,max=l>=s.max,c=s.cost(l);
    return`<div class="li"><div><b>${s.name} ${'●'.repeat(l)}${'○'.repeat(s.max-l)}</b><span>${s.desc}</span></div><button data-buy="${s.id}" ${max||META.dna<c?'disabled':''}>${max?'Maxed':c+' DNA'}</button></div>`}).join('');
}
$('shopL').addEventListener('click',e=>{const b=e.target.closest('[data-buy]');if(!b)return;const s=SHOP.find(x=>x.id===b.dataset.buy),l=META.shop[s.id]||0,c=s.cost(l);if(l<s.max&&META.dna>=c){META.dna-=c;META.shop[s.id]=l+1;saveMeta();sfx('level');renderShop()}});
function renderCodex(){
  const L=(id,col,name,desc)=>`<div class="li"><span class="icon" style="color:${col}">${svgI(id,col)}</span><div><b>${name}</b><span>${desc}</span></div></div>`;
  $('codex').innerHTML=`<h2>Codex</h2><p class="sub">Take an organ to level 5, own its partner trait, then open a gestation cyst (dropped by elites and bosses) to evolve it.</p>
  <h3>Organs and their evolutions</h3><div class="list">${Object.entries(ORG).map(([id,o])=>L(id,o.col,o.name+' → '+o.evo.name,o.desc[0]+'. Needs '+TRA[o.evo.need].name+'.')).join('')}</div>
  <h3>Traits</h3><div class="list">${Object.entries(TRA).map(([id,t])=>L(id,t.col,t.name,t.desc)).join('')}</div>
  <h3>Fauna</h3><div class="list">${Object.entries(ET).map(([k,e])=>`<div class="li"><div><b>${e.name}</b><span>${e.desc}</span></div></div>`).join('')}${Object.values(BOSSES).map(b=>`<div class="li"><div><b>${b.name}</b><span>${b.desc}</span></div></div>`).join('')}</div>
  <h3>How you move</h3><p class="sub" style="margin:0">You have no legs. Tendrils plant on the ground ahead and pull, and they can only pull toward where they're planted. Rock gives a stronger grip (gold dots), slime pools a weak one (green). More mass needs more grip. Hold lunge to coil, release to fling yourself; you ram through anything light enough while lunging. Turn on "Show tendril forces" in settings to see it.</p>
  <div class="btns"><button class="main" id="cxBack">Back</button></div>`;
  $('cxBack').onclick=()=>{renderMenu();showScreen('sMenu')};
}
function openSettings(){const s=META.settings;$('oVol').value=s.vol;$('oShake').checked=s.shake;$('oNums').checked=s.nums;$('oForces').checked=s.forces;$('oHi').checked=s.hi;showScreen('sSet')}
$('oVol').oninput=e=>{META.settings.vol=+e.target.value;setVol(META.settings.vol);saveMeta()};
$('oShake').onchange=e=>{META.settings.shake=e.target.checked;saveMeta()};
$('oNums').onchange=e=>{META.settings.nums=e.target.checked;saveMeta()};
$('oForces').onchange=e=>{META.settings.forces=e.target.checked;saveMeta()};
$('oHi').onchange=e=>{META.settings.hi=e.target.checked;saveMeta();resize()};
$('bWipe').onclick=e=>{if(e.target.dataset.sure){const s=META.settings;Object.assign(META,{dna:0,shop:{},unlocked:{writhe:true},best:{time:0,kills:0,level:0},runs:0,strain:'writhe',settings:s});G.strain='writhe';saveMeta();e.target.textContent='Erased';delete e.target.dataset.sure}else{e.target.dataset.sure=1;e.target.textContent='Tap again to erase'}};

function onKey(code){
  if((code==='KeyE'||code==='KeyQ')&&G.state==='play'){hurlPress();return}
  if(code==='Escape'||code==='KeyP'){if(G.state==='play')pause();else if(G.state==='paused')resume();return}
  if(G.state==='levelup'){const n={Digit1:0,Digit2:1,Digit3:2,Digit4:3}[code];if(n!=null)chooseCard(n);if(code==='KeyR')$('bReroll').click()}
  if(G.state==='cyst'&&(code==='Enter'||code==='Space'))$('bAbsorb').click();
  if(G.state==='menu'&&code==='Enter')startRun();
}
addEventListener('visibilitychange',()=>{if(document.hidden)pause()});

resetWorld(G.strain,true);if(!META.unlocked[G.strain]){G.strain='writhe';resetWorld('writhe',true)}renderMenu();
requestAnimationFrame(frame);
